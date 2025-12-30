import * as React from 'react';
import * as Location from 'expo-location';
import { io } from 'socket.io-client';
import type { Socket } from 'socket.io-client';
import { useAuthContext } from '@/hooks/use-auth-context';
import { DeliveryLocation, UserRole } from '@/constants/interfaces';
import { normalizeUserFromSupabase } from '@/lib/utils/formatters';

interface Coordinates {
  latitude: number;
  longitude: number;
  accuracy?: number | null;
  heading?: number | null;
  speed?: number | null;
}

const SOCKET_URL = process.env.EXPO_PUBLIC_API_SOCKET_URL;

export type TrackingTarget = {
  orderId?: string | null;
  deliveryId?: string | null;
};

type ParticipantLocation = DeliveryLocation & { socketId: string; role?: UserRole };

interface TrackingControllerState {
  socket: Socket | null;
  isConnected: boolean;
  lastLocationPayload: ParticipantLocation | null;
  participantLocations: ParticipantLocation[];
  emit: (event: string, payload?: unknown) => void;
  emitLocationUpdate: (payload: Omit<DeliveryLocation, 'id'>) => void;
  getParticipants: (callback: (participants: ParticipantLocation[]) => void) => void;
  error: string | null;
  latitude: number | null;
  longitude: number | null;
  isTracking: boolean;
  startTracking: () => Promise<void>;
  stopTracking: () => Promise<void>;
  userId?: string;
  userRole?: UserRole;
}

export interface TrackingContextValue extends TrackingControllerState {
  trackingId: string | null;
  orderId: string | null;
  deliveryId: string | null;
  setTrackingTarget: (target: TrackingTarget | null) => void;
  clearTrackingTarget: () => void;
}

export const TrackingContext = React.createContext<TrackingContextValue | null>(null);

export function useTrackingController(trackingId: string | null): TrackingControllerState {
  const [error, setError] = React.useState<string | null>(null);
  const [coords, setCoords] = React.useState<Coordinates | null>(null);
  const [isTracking, setIsTracking] = React.useState(false);
  const watchSubscription = React.useRef<Location.LocationSubscription | null>(null);
  const latitude = coords?.latitude ?? null;
  const longitude = coords?.longitude ?? null;

  // Get auth context
  const { user } = useAuthContext();
  const deliveryId = trackingId;
  const normalizedUser = React.useMemo(
    () => (user ? normalizeUserFromSupabase(user) : null),
    [user]
  );

  // Extract userId and role from supabase profile payload
  const userId = user?.id;
  const userRole = normalizedUser?.role ?? UserRole.customer;

  // Participants tracking - using DeliveryLocation + socketId + role
  const [participantLocations, setParticipantLocations] = React.useState<ParticipantLocation[]>([]);
  const [isConnected, setIsConnected] = React.useState(false);
  const [hasJoined, setHasJoined] = React.useState(false);
  const initialLocationSentRef = React.useRef(false);
  const hasInitialLocationRef = React.useRef(false);
  const isDelivery = userRole === UserRole.delivery;

  const stopTracking = React.useCallback(async () => {
    if (watchSubscription.current) {
      watchSubscription.current.remove();
      watchSubscription.current = null;
    }
    setIsTracking(false);
  }, []);

  const handleLocationUpdate = React.useCallback((location: Location.LocationObject) => {
    const { latitude, longitude, accuracy, heading, speed } = location.coords;
    setCoords({ latitude, longitude, accuracy, heading, speed });
    hasInitialLocationRef.current = true;
  }, []);

  const startTracking = React.useCallback(async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setError('Permission to access location was denied');
        await stopTracking();
        return;
      }

      setError(null);

      if (!isDelivery && hasInitialLocationRef.current) {
        setIsTracking(false);
        return;
      }

      const currentPosition = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Highest,
      });
      handleLocationUpdate(currentPosition);

      if (!isDelivery) {
        setIsTracking(false);
        return;
      }

      if (watchSubscription.current) {
        watchSubscription.current.remove();
      }

      watchSubscription.current = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.Highest,
          distanceInterval: 5,
          timeInterval: 5000,
        },
        handleLocationUpdate
      );

      setIsTracking(true);
    } catch (err) {
      console.error('Location tracking error:', err);
      setError('Không thể lấy vị trí hiện tại');
      await stopTracking();
    }
  }, [handleLocationUpdate, isDelivery, stopTracking]);

  React.useEffect(() => {
    if (!deliveryId || !userId) {
      void stopTracking();
      return;
    }

    startTracking();
    return () => {
      void stopTracking();
    };
  }, [deliveryId, startTracking, stopTracking, userId]);

  const socketRef = React.useRef<Socket | null>(null);
  const [lastPayload, setLastPayload] = React.useState<ParticipantLocation | null>(null);
  const previousCoords = React.useRef<{ latitude: number; longitude: number } | null>(null);

  React.useEffect(() => {
    initialLocationSentRef.current = false;
    previousCoords.current = null;
  }, [deliveryId, userId]);

  // Initialize Socket.IO connection
  React.useEffect(() => {
    if (!deliveryId || !userId) {
      setIsConnected(false);
      setHasJoined(false);
      setParticipantLocations([]);
      return;
    }

    console.log('[Socket] Initializing Socket.IO connection...');
    console.log('[Socket] SOCKET_URL:', SOCKET_URL);
    console.log('[Socket] deliveryId:', deliveryId);
    console.log('[Socket] userId:', userId);
    console.log('[Socket] userRole:', userRole);

    const socket = io(SOCKET_URL, {
      transports: ['websocket'],
      autoConnect: true,
    });

    socketRef.current = socket;
    setHasJoined(false);
    setParticipantLocations([]);

    const handleConnect = () => {
      setIsConnected(true);
      console.log('[Socket] Socket.IO connected successfully');
      console.log('[Socket] Socket ID:', socket.id);

      // Join tracking room if deliveryId and userId are available
      if (deliveryId && userId) {
        console.log('[Socket] Emitting tracking:join...');
        socket.emit('tracking:join', { deliveryId, userId, role: userRole });
        console.log(`[Socket] Joined tracking room for delivery ${deliveryId} as ${userRole}`);
        setHasJoined(true);
        previousCoords.current = null;
        initialLocationSentRef.current = false;

        socket.emit('tracking:get-participants', { deliveryId }, (participants: ParticipantLocation[] | null) => {
          if (!participants || !Array.isArray(participants)) return;
          setParticipantLocations(prev => {
            const merged = new Map(prev.map((participant) => [participant.socketId, participant]));
            participants.forEach((participant) => {
              merged.set(participant.socketId, participant);
            });
            return Array.from(merged.values());
          });
        });
      } else {
        console.warn('[Socket] Cannot join room - missing deliveryId or userId');
        console.warn('[Socket] deliveryId:', deliveryId, 'userId:', userId);
      }
    };

    const handleDisconnect = (reason: Socket.DisconnectReason) => {
      setIsConnected(false);
      setHasJoined(false);
      console.error('[Socket] Socket.IO disconnected!');
      console.error('[Socket] Disconnect reason:', reason);
      console.error('[Socket] Socket ID was:', socket.id);
    };

    const handleConnectError = (error: Error) => {
      console.error('[Socket] Connection error:', error);
      console.error('[Socket] Error message:', error.message);
    };

    const handleError = (error: Error) => {
      console.error('[Socket] Socket error:', error);
    };

    // Listen for other participants' location updates
    const handleLocationUpdate = (data: ParticipantLocation) => {
      console.log('[Socket] Received location update:', {
        socketId: data.socketId,
        role: data.role,
        latitude: data.latitude,
        longitude: data.longitude,
      });
      setParticipantLocations(prev => {
        const filtered = prev.filter(p => p.socketId !== data.socketId);
        return [...filtered, data];
      });
    };

    // Listen for user joining room
    const handleUserJoined = (data: { userId: string; role: 'delivery' | 'customer'; socketId: string }) => {
      console.log(`[Socket] User ${data.userId} (${data.role}) joined the tracking room`);
      console.log('[Socket] Socket ID:', data.socketId);
    };

    // Listen for user leaving room
    const handleUserLeft = (data: { userId?: string; socketId: string; role?: 'delivery' | 'customer' }) => {
      console.log(`[Socket] User ${data.socketId} left the tracking room`);
      setParticipantLocations(prev => prev.filter(p => p.socketId !== data.socketId));
    };

    console.log('[Socket] Registering event listeners...');
    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('connect_error', handleConnectError);
    socket.on('error', handleError);
    socket.on('location:update', handleLocationUpdate);
    socket.on('tracking:user-joined', handleUserJoined);
    socket.on('tracking:user-left', handleUserLeft);
    console.log('[Socket] Event listeners registered');

    return () => {
      console.log('[Socket] Cleanup: Disconnecting socket...');
      if (deliveryId && userId) {
        console.log('[Socket] Leaving tracking room:', deliveryId);
        socket.emit('tracking:leave', { deliveryId, userId });
      }
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('connect_error', handleConnectError);
      socket.off('error', handleError);
      socket.off('location:update', handleLocationUpdate);
      socket.off('tracking:user-joined', handleUserJoined);
      socket.off('tracking:user-left', handleUserLeft);
      socket.disconnect();
      socketRef.current = null;
      setIsConnected(false);
      setHasJoined(false);
      console.log('[Socket] ✅ Socket disconnected and cleaned up');
    };
  }, [deliveryId, userId, userRole]);

  const emitLocationUpdate = React.useCallback(
    (payload: Omit<DeliveryLocation, 'id'>) => {
      if (!socketRef.current) {
        console.warn('[Socket] Cannot emit location - socket not connected');
        return;
      }
      console.log('[Socket] Emitting location update:', {
        deliveryId: payload.deliveryId,
        latitude: payload.latitude,
        longitude: payload.longitude,
      });
      socketRef.current.emit('location:update', payload);
      setLastPayload({
        ...payload,
        id: '', // Will be assigned by server
        socketId: socketRef.current.id || '',
        role: userRole,
      });
    },
    [userRole]
  );

  // Broadcast location updates to the room
  React.useEffect(() => {
    if (!socketRef.current) {
      console.log('[Location] Skip emit - socket not ready');
      return;
    }

    if (!hasJoined) {
      console.log('[Location] Skip emit - not joined');
      return;
    }

    if (latitude == null || longitude == null || !deliveryId) {
      console.log('[Location] Skip emit - missing data:', { latitude, longitude, deliveryId });
      return;
    }

    const hasChanged =
      !previousCoords.current ||
      previousCoords.current.latitude !== latitude ||
      previousCoords.current.longitude !== longitude;

    if (!hasChanged && isDelivery) {
      console.log('[Location] Skip emit - location unchanged');
      return;
    }

    if (!isDelivery && initialLocationSentRef.current) {
      console.log('[Location] Skip emit - customer initial location already sent');
      return;
    }

    console.log('[Location] Location changed, emitting update...');
    previousCoords.current = { latitude, longitude };

    emitLocationUpdate({
      deliveryId,
      latitude: latitude.toString(),
      longitude: longitude.toString(),
      accuracyMeters: coords?.accuracy != null ? coords.accuracy.toString() : null,
      headingDegrees: coords?.heading != null ? coords.heading.toString() : null,
      speedMetersPerSecond: coords?.speed != null ? coords.speed.toString() : null,
      capturedAt: new Date(),
    });
    if (!isDelivery) {
      initialLocationSentRef.current = true;
    }
  }, [coords, emitLocationUpdate, hasJoined, isDelivery, latitude, longitude, deliveryId]);

  const emit = React.useCallback((event: string, payload?: unknown) => {
    socketRef.current?.emit(event, payload);
  }, []);

  const getParticipants = React.useCallback((callback: (participants: ParticipantLocation[]) => void) => {
    if (!socketRef.current || !deliveryId) return;
    socketRef.current.emit('tracking:get-participants', { deliveryId }, callback);
  }, [deliveryId]);

  return {
    socket: socketRef.current,
    isConnected,
    lastLocationPayload: lastPayload,
    participantLocations,
    emit,
    emitLocationUpdate,
    getParticipants,
    error,
    latitude,
    longitude,
    isTracking,
    startTracking,
    stopTracking,
    userId,
    userRole,
  };
}

export function useTracking() {
  const context = React.useContext(TrackingContext);
  if (!context) {
    throw new Error('useTracking must be used within a LocationProvider');
  }
  return context;
}
