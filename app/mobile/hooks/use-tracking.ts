import * as React from 'react';
import * as Location from 'expo-location';
import { supabase } from '@/lib/supabase';
import { Delivery, DeliveryLocation, UserRole } from '@/lib/interfaces';
import { useUser } from '@/hooks/use-user';
import {
  getDistanceMeters,
  isPermissionError,
  parseCapturedAt,
  toDecimalString,
  toNumberValue,
} from '@/lib/utils/formatters';

import {
  useCreateDeliveryLocationMutation,
  useGetDeliveryByIdQuery,
  useLazyGetDeliveryLocationsQuery,
} from '@/state/api';

// Socket.IO tracking removed in favor of Supabase Realtime (use-delivering).
// The previous socket client implementation is intentionally omitted to avoid server tracking.

export type TrackingTarget = {
  orderId?: string | null;
  deliveryId?: string | null;
};

type ParticipantLocation = DeliveryLocation & {
  sourceId: string;
  userId?: string;
  role?: UserRole;
  isSelf?: boolean;
  payloadSource?: 'broadcast' | 'db';
};

export interface TrackingState {
  participantLocations: ParticipantLocation[];
  lastLocationPayload: ParticipantLocation | null;
  isConnected: boolean;
  error: string | null;
  latitude: number | null;
  longitude: number | null;
  isTracking: boolean;
  startTracking: () => Promise<void>;
  stopTracking: () => Promise<void>;
  userId?: string;
  userRole?: UserRole;
}

export interface TrackingContextValue extends TrackingState {
  trackingId: string | null;
  orderId: string | null;
  deliveryId: string | null;
  setTrackingTarget: (target: TrackingTarget | null) => void;
  clearTrackingTarget: () => void;
}

export const TrackingContext = React.createContext<TrackingContextValue | null>(null);

interface Coordinates {
  latitude: number;
  longitude: number;
  accuracy?: number | null;
  heading?: number | null;
  speed?: number | null;
}

interface UseDeliveringState {
  participantLocations: ParticipantLocation[];
  lastLocationPayload: ParticipantLocation | null;
  isConnected: boolean;
  error: string | null;
  latitude: number | null;
  longitude: number | null;
  isTracking: boolean;
  startTracking: () => Promise<void>;
  stopTracking: () => Promise<void>;
  userId?: string;
  userRole?: UserRole;
  trackingId: string | null;
  orderId: string | null;
  deliveryId: string | null;
  setTrackingTarget: (target: TrackingTarget | null) => void;
  clearTrackingTarget: () => void;
}

const DB_SAVE_INTERVAL_MS = 16000;
const BROADCAST_EVENT = 'location:update';
const REALTIME_DISTANCE_THRESHOLD_METERS = 10;

export function useDelivering(deliveryId?: string | null): UseDeliveringState {
  const { user } = useUser();
  const userId = user?.id;
  const userRole = user?.role ?? UserRole.customer;
  const isDelivery = userRole === UserRole.delivery;
  const [trackingTarget, setTrackingTargetState] = React.useState<TrackingTarget | null>(null);
  const hasExternalDeliveryId = deliveryId !== undefined;
  const trackingId = hasExternalDeliveryId ? deliveryId ?? null : trackingTarget?.deliveryId ?? null;
  const orderId = hasExternalDeliveryId ? null : trackingTarget?.orderId ?? null;
  const [fetchDeliveryLocations] = useLazyGetDeliveryLocationsQuery();
  const [createDeliveryLocation] = useCreateDeliveryLocationMutation();
  const { data: deliveryData } = useGetDeliveryByIdQuery(trackingId ?? '', {
    skip: !trackingId,
  });
  const deliveryInfo = deliveryData as Partial<Delivery> | null;

  const [error, setError] = React.useState<string | null>(null);
  const [coords, setCoords] = React.useState<Coordinates | null>(null);
  const [isTracking, setIsTracking] = React.useState(false);
  const [participantLocations, setParticipantLocations] = React.useState<ParticipantLocation[]>([]);
  const [lastLocationPayload, setLastLocationPayload] = React.useState<ParticipantLocation | null>(null);
  const [isConnected, setIsConnected] = React.useState(false);

  const watchSubscription = React.useRef<Location.LocationSubscription | null>(null);
  const channelRef = React.useRef<ReturnType<typeof supabase.channel> | null>(null);
  const lastDbSaveRef = React.useRef(0);
  const lastBroadcastCoordsRef = React.useRef<{ latitude: number; longitude: number } | null>(null);
  const dbSaveDisabledRef = React.useRef(false);
  const dbSaveLoggedRef = React.useRef(false);

  const latitude = coords?.latitude ?? null;
  const longitude = coords?.longitude ?? null;

  const upsertParticipant = React.useCallback((location: ParticipantLocation) => {
    setParticipantLocations((prev) => {
      const map = new Map(prev.map((item) => [item.sourceId, item]));
      const existing = map.get(location.sourceId);
      if (existing) {
        const existingTime = existing.capturedAt ? new Date(existing.capturedAt).getTime() : 0;
        const incomingTime = location.capturedAt ? new Date(location.capturedAt).getTime() : 0;
        if (incomingTime < existingTime) {
          return prev;
        }
      }
      map.set(location.sourceId, location);
      return Array.from(map.values()).filter((item) => !item.isSelf);
    });
  }, []);

  const removeParticipant = React.useCallback((sourceId: string) => {
    setParticipantLocations((prev) => prev.filter((item) => item.sourceId !== sourceId));
  }, []);

  const setTrackingTarget = React.useCallback((target: TrackingTarget | null) => {
    setTrackingTargetState(target);
  }, []);

  const clearTrackingTarget = React.useCallback(() => {
    setTrackingTargetState(null);
  }, []);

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
  }, []);

  const startTracking = React.useCallback(async () => {
    if (!isDelivery) {
      setIsTracking(false);
      return;
    }

    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setError('Permission to access location was denied');
        await stopTracking();
        return;
      }

      setError(null);

      const currentPosition = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Highest,
      });
      handleLocationUpdate(currentPosition);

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
    if (!trackingId || !userId) {
      void stopTracking();
      return;
    }

    startTracking();
    return () => {
      void stopTracking();
    };
  }, [trackingId, startTracking, stopTracking, userId]);

  React.useEffect(() => {
    lastDbSaveRef.current = 0;
    dbSaveDisabledRef.current = false;
    dbSaveLoggedRef.current = false;
    lastBroadcastCoordsRef.current = null;
    setParticipantLocations([]);
    setLastLocationPayload(null);
  }, [trackingId, userId]);

  const fetchLatestDeliveryLocation = React.useCallback(async () => {
    if (!trackingId) {
      return;
    }

    try {
      const response = await fetchDeliveryLocations({
        deliveryId: trackingId,
        // limit: 1,
        // sortBy: 'capturedAt',
        // sortOrder: 'desc',
      }).unwrap();
      const rows = Array.isArray(response) ? response : [];
      const latest = rows[0];
      if (!latest) return;

      const capturedAt = parseCapturedAt(latest.capturedAt);
      const location: ParticipantLocation = {
        id: latest.id ?? `delivery:${trackingId}:${capturedAt.toISOString()}`,
        deliveryId: latest.deliveryId ?? trackingId,
        latitude: String(latest.latitude ?? '0'),
        longitude: String(latest.longitude ?? '0'),
        accuracyMeters: latest.accuracyMeters != null ? String(latest.accuracyMeters) : null,
        headingDegrees: latest.headingDegrees != null ? String(latest.headingDegrees) : null,
        speedMetersPerSecond: latest.speedMetersPerSecond != null ? String(latest.speedMetersPerSecond) : null,
        capturedAt,
        role: UserRole.delivery,
        sourceId: `delivery:${latest.deliveryId ?? trackingId}`,
        isSelf: isDelivery,
        payloadSource: 'db',
      };

      setLastLocationPayload(location);
      upsertParticipant(location);
    } catch (err) {
      console.error('Failed to fetch latest delivery location:', err);
    }
  }, [fetchDeliveryLocations, isDelivery, trackingId, upsertParticipant]);

  React.useEffect(() => {
    if (!trackingId) return;
    void (async () => {
      await fetchLatestDeliveryLocation();
    })();
  }, [fetchLatestDeliveryLocation, trackingId]);

  React.useEffect(() => {
    if (!trackingId || !deliveryInfo) return;

    const destinationLat = toNumberValue(deliveryInfo.destinationLatitude);
    const destinationLng = toNumberValue(deliveryInfo.destinationLongitude);
    if (destinationLat != null && destinationLng != null) {
      const capturedAt = parseCapturedAt(
        (deliveryInfo.updatedAt as Date | string | null) ?? new Date()
      );
      const customerLocation: ParticipantLocation = {
        id: `customer:${trackingId}`,
        deliveryId: trackingId,
        latitude: destinationLat.toString(),
        longitude: destinationLng.toString(),
        accuracyMeters: null,
        headingDegrees: null,
        speedMetersPerSecond: null,
        capturedAt,
        role: UserRole.customer,
        sourceId: `customer:${trackingId}`,
        isSelf: userRole === UserRole.customer,
        payloadSource: 'db',
      };
      upsertParticipant(customerLocation);
      if (!isDelivery) {
        setCoords((prev) => {
          if (prev && Number.isFinite(prev.latitude) && Number.isFinite(prev.longitude)) {
            return prev;
          }
          return { latitude: destinationLat, longitude: destinationLng };
        });
      }
    } else {
      removeParticipant(`customer:${trackingId}`);
    }

    const currentLat = toNumberValue(deliveryInfo.currentLatitude);
    const currentLng = toNumberValue(deliveryInfo.currentLongitude);
    if (currentLat != null && currentLng != null) {
      const capturedAt = parseCapturedAt(
        (deliveryInfo.lastLocationAt as Date | string | null) ?? new Date()
      );
      const deliveryLocation: ParticipantLocation = {
        id: `delivery:${trackingId}:${capturedAt.toISOString()}`,
        deliveryId: trackingId,
        latitude: currentLat.toString(),
        longitude: currentLng.toString(),
        accuracyMeters: null,
        headingDegrees: null,
        speedMetersPerSecond: null,
        capturedAt,
        role: UserRole.delivery,
        sourceId: `delivery:${trackingId}`,
        isSelf: userRole === UserRole.delivery,
        payloadSource: 'db',
      };
      upsertParticipant(deliveryLocation);
    }
  }, [deliveryInfo, isDelivery, removeParticipant, trackingId, upsertParticipant, userRole]);

  React.useEffect(() => {
    if (!trackingId) {
      setIsConnected(false);
      setParticipantLocations([]);
      return;
    }

    const channel = supabase.channel(`delivery:${trackingId}`, {
      config: {
        broadcast: { self: true },
      },
    });

    channelRef.current = channel;
    lastBroadcastCoordsRef.current = null;

    channel.on('broadcast', { event: BROADCAST_EVENT }, (payload) => {
      try {
        const data = payload.payload as Partial<DeliveryLocation> & {
          userId?: string;
          role?: UserRole;
          capturedAt?: string | Date;
        };

        const capturedAt = parseCapturedAt(data.capturedAt);
        const resolvedRole = data.role ?? UserRole.delivery;
        const sourceId =
          resolvedRole === UserRole.delivery
            ? `delivery:${data.deliveryId ?? trackingId}`
            : data.userId ?? `customer:${data.deliveryId ?? trackingId}`;
        const location: ParticipantLocation = {
          id: data.id ?? `${sourceId}:${capturedAt.toISOString()}`,
          deliveryId: data.deliveryId ?? trackingId,
          latitude: String(data.latitude ?? '0'),
          longitude: String(data.longitude ?? '0'),
          accuracyMeters: data.accuracyMeters != null ? String(data.accuracyMeters) : null,
          headingDegrees: data.headingDegrees != null ? String(data.headingDegrees) : null,
          speedMetersPerSecond: data.speedMetersPerSecond != null ? String(data.speedMetersPerSecond) : null,
          capturedAt,
          userId: data.userId,
          role: resolvedRole,
          sourceId,
          isSelf: !!data.userId && data.userId === userId,
          payloadSource: 'broadcast',
        };

        setLastLocationPayload(location);
        upsertParticipant(location);
      } catch (err) {
        console.error('Failed to handle broadcast location:', err);
      }
    });

    channel.on('broadcast', { event: 'tracking:leave' }, (payload) => {
      try {
        const data = payload.payload as { userId?: string };
        if (data?.userId) {
          removeParticipant(data.userId);
        }
      } catch (err) {
        console.error('Failed to handle tracking leave event:', err);
      }
    });

    channel.on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'DeliveryLocation',
        filter: `deliveryId=eq.${trackingId}`,
      },
      (payload) => {
        try {
          const data = payload.new as Partial<DeliveryLocation> & { capturedAt?: string };
          const capturedAt = parseCapturedAt(data.capturedAt);
          const sourceId = `delivery:${data.deliveryId ?? trackingId}`;
          const location: ParticipantLocation = {
            id: data.id ?? `${sourceId}:${capturedAt.toISOString()}`,
            deliveryId: data.deliveryId ?? trackingId,
            latitude: String(data.latitude ?? '0'),
            longitude: String(data.longitude ?? '0'),
            accuracyMeters: data.accuracyMeters != null ? String(data.accuracyMeters) : null,
            headingDegrees: data.headingDegrees != null ? String(data.headingDegrees) : null,
            speedMetersPerSecond: data.speedMetersPerSecond != null ? String(data.speedMetersPerSecond) : null,
            capturedAt,
            role: UserRole.delivery,
            sourceId,
            isSelf: isDelivery,
            payloadSource: 'db',
          };

          setLastLocationPayload(location);
          upsertParticipant(location);
        } catch (err) {
          console.error('Failed to handle DB tracking update:', err);
        }
      }
    );

    try {
      channel.subscribe((status) => {
        setIsConnected(status === 'SUBSCRIBED');
        if (status === 'SUBSCRIBED' && userId) {
          void (async () => {
            try {
              await channel.httpSend('tracking:join', {
                userId,
                role: userRole,
                joinedAt: new Date().toISOString(),
              });
            } catch (err) {
              console.error('Failed to broadcast join event:', err);
            }
          })();
        }
      });
    } catch (err) {
      console.error('Failed to subscribe tracking channel:', err);
      setIsConnected(false);
    }

    return () => {
      if (userId) {
        void (async () => {
          try {
            await channel.httpSend('tracking:leave', {
              userId,
              role: userRole,
              leftAt: new Date().toISOString(),
            });
          } catch (err) {
            console.error('Failed to broadcast leave event:', err);
          }
        })();
      }
      try {
        supabase.removeChannel(channel);
      } catch (err) {
        console.error('Failed to remove tracking channel:', err);
      }
      channelRef.current = null;
      setIsConnected(false);
    };
  }, [isDelivery, removeParticipant, trackingId, upsertParticipant, userId, userRole]);

  React.useEffect(() => {
    if (!trackingId || !userId) return;
    if (!channelRef.current || !isConnected) return;
    if (latitude == null || longitude == null) return;
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return;

    if (!isDelivery) {
      return;
    }

    if (isDelivery) {
      const previous = lastBroadcastCoordsRef.current;
      if (previous) {
        const distance = getDistanceMeters(previous, { latitude, longitude });
        if (distance < REALTIME_DISTANCE_THRESHOLD_METERS) {
          return;
        }
      }
    }

    const capturedAt = new Date();
    const payload = {
      deliveryId: trackingId,
      userId,
      role: userRole,
      latitude: latitude.toString(),
      longitude: longitude.toString(),
      accuracyMeters: toDecimalString(coords?.accuracy),
      headingDegrees: toDecimalString(coords?.heading),
      speedMetersPerSecond: toDecimalString(coords?.speed),
      capturedAt: capturedAt.toISOString(),
    };

    void (async () => {
      try {
        await channelRef.current?.httpSend(BROADCAST_EVENT, payload);
        if (isDelivery) {
          lastBroadcastCoordsRef.current = { latitude, longitude };
        }
      } catch (err) {
        console.error('Failed to broadcast location update:', err);
      }
    })();

    const location: ParticipantLocation = {
      id: `${userId}:${capturedAt.toISOString()}`,
      deliveryId: trackingId,
      latitude: payload.latitude,
      longitude: payload.longitude,
      accuracyMeters: payload.accuracyMeters ?? null,
      headingDegrees: payload.headingDegrees ?? null,
      speedMetersPerSecond: payload.speedMetersPerSecond ?? null,
      capturedAt,
      userId,
      role: userRole,
      sourceId: userId,
      isSelf: true,
      payloadSource: 'broadcast',
    };

    setLastLocationPayload(location);
    upsertParticipant(location);
  }, [coords, isConnected, isDelivery, latitude, longitude, trackingId, upsertParticipant, userId, userRole]);

  React.useEffect(() => {
    if (!trackingId || !userId || !isDelivery) return;
    if (latitude == null || longitude == null) return;
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return;
    if (dbSaveDisabledRef.current) return;

    const now = Date.now();
    const lastSavedAt = lastDbSaveRef.current;
    if (now - lastSavedAt < DB_SAVE_INTERVAL_MS) {
      return;
    }
    lastDbSaveRef.current = now;

    const payload: {
      deliveryId: string;
      latitude: number;
      longitude: number;
      accuracyMeters?: number;
      headingDegrees?: number;
      speedMetersPerSecond?: number;
    } = {
      deliveryId: trackingId,
      latitude,
      longitude,
    };

    if (typeof coords?.accuracy === 'number' && coords.accuracy > 0) {
      payload.accuracyMeters = coords.accuracy;
    }
    if (typeof coords?.heading === 'number' && coords.heading >= 0 && coords.heading <= 360) {
      payload.headingDegrees = coords.heading;
    }
    if (typeof coords?.speed === 'number' && coords.speed > 0) {
      payload.speedMetersPerSecond = coords.speed;
    }

    void (async () => {
      try {
        await createDeliveryLocation(payload).unwrap();
      } catch (err) {
        if (isPermissionError(err)) {
          dbSaveDisabledRef.current = true;
          if (!dbSaveLoggedRef.current) {
            dbSaveLoggedRef.current = true;
            console.warn('Delivery location persistence disabled due to permission error.');
          }
          return;
        }
        console.error('Failed to save delivery location:', err);
      }
    })();
  }, [coords, createDeliveryLocation, isDelivery, latitude, longitude, trackingId, userId]);

  return {
    participantLocations,
    lastLocationPayload,
    isConnected,
    error,
    latitude,
    longitude,
    isTracking,
    startTracking,
    stopTracking,
    userId,
    userRole,
    trackingId,
    orderId,
    deliveryId: trackingId,
    setTrackingTarget,
    clearTrackingTarget,
  };
}

export function useTracking() {
  const context = React.useContext(TrackingContext);
  if (!context) {
    throw new Error('useTracking must be used within a LocationProvider');
  }
  return context;
}

// interface Coordinates {
//   latitude: number;
//   longitude: number;
//   accuracy?: number | null;
//   heading?: number | null;
//   speed?: number | null;
// }
//
// const SOCKET_URL = process.env.EXPO_PUBLIC_API_SOCKET_URL;
//
// export type TrackingTarget = {
//   orderId?: string | null;
//   deliveryId?: string | null;
// };
//
// type ParticipantLocation = DeliveryLocation & { socketId: string; role?: UserRole };
//
// interface TrackingControllerState {
//   socket: Socket | null;
//   isConnected: boolean;
//   lastLocationPayload: ParticipantLocation | null;
//   participantLocations: ParticipantLocation[];
//   emit: (event: string, payload?: unknown) => void;
//   emitLocationUpdate: (payload: Omit<DeliveryLocation, 'id'>) => void;
//   getParticipants: (callback: (participants: ParticipantLocation[]) => void) => void;
//   error: string | null;
//   latitude: number | null;
//   longitude: number | null;
//   isTracking: boolean;
//   startTracking: () => Promise<void>;
//   stopTracking: () => Promise<void>;
//   userId?: string;
//   userRole?: UserRole;
// }
//
// export interface TrackingContextValue extends TrackingControllerState {
//   trackingId: string | null;
//   orderId: string | null;
//   deliveryId: string | null;
//   setTrackingTarget: (target: TrackingTarget | null) => void;
//   clearTrackingTarget: () => void;
// }
//
// export const TrackingContext = React.createContext<TrackingContextValue | null>(null);
//
// export function useTrackingController(trackingId: string | null): TrackingControllerState {
//   const [error, setError] = React.useState<string | null>(null);
//   const [coords, setCoords] = React.useState<Coordinates | null>(null);
//   const [isTracking, setIsTracking] = React.useState(false);
//   const watchSubscription = React.useRef<Location.LocationSubscription | null>(null);
//   const latitude = coords?.latitude ?? null;
//   const longitude = coords?.longitude ?? null;
//
//   // Get auth context
//   const { user } = useUser();
//   const deliveryId = trackingId;
//   const normalizedUser = React.useMemo(() => user,
//     [user]
//   );
//
//   // Extract userId and role from supabase profile payload
//   const userId = user?.id;
//   const userRole = normalizedUser?.role ?? UserRole.customer;
//
//   // Participants tracking - using DeliveryLocation + socketId + role
//   const [participantLocations, setParticipantLocations] = React.useState<ParticipantLocation[]>([]);
//   const [isConnected, setIsConnected] = React.useState(false);
//   const [hasJoined, setHasJoined] = React.useState(false);
//   const initialLocationSentRef = React.useRef(false);
//   const hasInitialLocationRef = React.useRef(false);
//   const isDelivery = userRole === UserRole.delivery;
//
//   const stopTracking = React.useCallback(async () => {
//     if (watchSubscription.current) {
//       watchSubscription.current.remove();
//       watchSubscription.current = null;
//     }
//     setIsTracking(false);
//   }, []);
//
//   const handleLocationUpdate = React.useCallback((location: Location.LocationObject) => {
//     const { latitude, longitude, accuracy, heading, speed } = location.coords;
//     setCoords({ latitude, longitude, accuracy, heading, speed });
//     hasInitialLocationRef.current = true;
//   }, []);
//
//   const startTracking = React.useCallback(async () => {
//     try {
//       const { status } = await Location.requestForegroundPermissionsAsync();
//       if (status !== 'granted') {
//         setError('Permission to access location was denied');
//         await stopTracking();
//         return;
//       }
//
//       setError(null);
//
//       if (!isDelivery && hasInitialLocationRef.current) {
//         setIsTracking(false);
//         return;
//       }
//
//       const currentPosition = await Location.getCurrentPositionAsync({
//         accuracy: Location.Accuracy.Highest,
//       });
//       handleLocationUpdate(currentPosition);
//
//       if (!isDelivery) {
//         setIsTracking(false);
//         return;
//       }
//
//       if (watchSubscription.current) {
//         watchSubscription.current.remove();
//       }
//
//       watchSubscription.current = await Location.watchPositionAsync(
//         {
//           accuracy: Location.Accuracy.Highest,
//           distanceInterval: 5,
//           timeInterval: 5000,
//         },
//         handleLocationUpdate
//       );
//
//       setIsTracking(true);
//     } catch (err) {
//       console.error('Location tracking error:', err);
//       setError('Không thể lấy vị trí hiện tại');
//       await stopTracking();
//     }
//   }, [handleLocationUpdate, isDelivery, stopTracking]);
//
//   React.useEffect(() => {
//     if (!deliveryId || !userId) {
//       void stopTracking();
//       return;
//     }
//
//     startTracking();
//     return () => {
//       void stopTracking();
//     };
//   }, [deliveryId, startTracking, stopTracking, userId]);
//
//   const socketRef = React.useRef<Socket | null>(null);
//   const [lastPayload, setLastPayload] = React.useState<ParticipantLocation | null>(null);
//   const previousCoords = React.useRef<{ latitude: number; longitude: number } | null>(null);
//
//   React.useEffect(() => {
//     initialLocationSentRef.current = false;
//     previousCoords.current = null;
//   }, [deliveryId, userId]);
//
//   // Initialize Socket.IO connection
//   React.useEffect(() => {
//     if (!deliveryId || !userId) {
//       setIsConnected(false);
//       setHasJoined(false);
//       setParticipantLocations([]);
//       return;
//     }
//
//     console.log('[Socket] Initializing Socket.IO connection...');
//     console.log('[Socket] SOCKET_URL:', SOCKET_URL);
//     console.log('[Socket] deliveryId:', deliveryId);
//     console.log('[Socket] userId:', userId);
//     console.log('[Socket] userRole:', userRole);
//
//     const socket = io(SOCKET_URL, {
//       transports: ['websocket'],
//       autoConnect: true,
//     });
//
//     socketRef.current = socket;
//     setHasJoined(false);
//     setParticipantLocations([]);
//
//     const handleConnect = () => {
//       setIsConnected(true);
//       console.log('[Socket] Socket.IO connected successfully');
//       console.log('[Socket] Socket ID:', socket.id);
//
//       // Join tracking room if deliveryId and userId are available
//       if (deliveryId && userId) {
//         console.log('[Socket] Emitting tracking:join...');
//         socket.emit('tracking:join', { deliveryId, userId, role: userRole });
//         console.log(`[Socket] Joined tracking room for delivery ${deliveryId} as ${userRole}`);
//         setHasJoined(true);
//         previousCoords.current = null;
//         initialLocationSentRef.current = false;
//
//         socket.emit('tracking:get-participants', { deliveryId }, (participants: ParticipantLocation[] | null) => {
//           if (!participants || !Array.isArray(participants)) return;
//           setParticipantLocations(prev => {
//             const merged = new Map(prev.map((participant) => [participant.socketId, participant]));
//             participants.forEach((participant) => {
//               merged.set(participant.socketId, participant);
//             });
//             return Array.from(merged.values());
//           });
//         });
//       } else {
//         console.warn('[Socket] Cannot join room - missing deliveryId or userId');
//         console.warn('[Socket] deliveryId:', deliveryId, 'userId:', userId);
//       }
//     };
//
//     const handleDisconnect = (reason: Socket.DisconnectReason) => {
//       setIsConnected(false);
//       setHasJoined(false);
//       console.error('[Socket] Socket.IO disconnected!');
//       console.error('[Socket] Disconnect reason:', reason);
//       console.error('[Socket] Socket ID was:', socket.id);
//     };
//
//     const handleConnectError = (error: Error) => {
//       console.error('[Socket] Connection error:', error);
//       console.error('[Socket] Error message:', error.message);
//     };
//
//     const handleError = (error: Error) => {
//       console.error('[Socket] Socket error:', error);
//     };
//
//     // Listen for other participants' location updates
//     const handleLocationUpdate = (data: ParticipantLocation) => {
//       console.log('[Socket] Received location update:', {
//         socketId: data.socketId,
//         role: data.role,
//         latitude: data.latitude,
//         longitude: data.longitude,
//       });
//       setParticipantLocations(prev => {
//         const filtered = prev.filter(p => p.socketId !== data.socketId);
//         return [...filtered, data];
//       });
//     };
//
//     // Listen for user joining room
//     const handleUserJoined = (data: { userId: string; role: 'delivery' | 'customer'; socketId: string }) => {
//       console.log(`[Socket] User ${data.userId} (${data.role}) joined the tracking room`);
//       console.log('[Socket] Socket ID:', data.socketId);
//     };
//
//     // Listen for user leaving room
//     const handleUserLeft = (data: { userId?: string; socketId: string; role?: 'delivery' | 'customer' }) => {
//       console.log(`[Socket] User ${data.socketId} left the tracking room`);
//       setParticipantLocations(prev => prev.filter(p => p.socketId !== data.socketId));
//     };
//
//     console.log('[Socket] Registering event listeners...');
//     socket.on('connect', handleConnect);
//     socket.on('disconnect', handleDisconnect);
//     socket.on('connect_error', handleConnectError);
//     socket.on('error', handleError);
//     socket.on('location:update', handleLocationUpdate);
//     socket.on('tracking:user-joined', handleUserJoined);
//     socket.on('tracking:user-left', handleUserLeft);
//     console.log('[Socket] Event listeners registered');
//
//     return () => {
//       console.log('[Socket] Cleanup: Disconnecting socket...');
//       if (deliveryId && userId) {
//         console.log('[Socket] Leaving tracking room:', deliveryId);
//         socket.emit('tracking:leave', { deliveryId, userId });
//       }
//       socket.off('connect', handleConnect);
//       socket.off('disconnect', handleDisconnect);
//       socket.off('connect_error', handleConnectError);
//       socket.off('error', handleError);
//       socket.off('location:update', handleLocationUpdate);
//       socket.off('tracking:user-joined', handleUserJoined);
//       socket.off('tracking:user-left', handleUserLeft);
//       socket.disconnect();
//       socketRef.current = null;
//       setIsConnected(false);
//       setHasJoined(false);
//       console.log('[Socket] ✅ Socket disconnected and cleaned up');
//     };
//   }, [deliveryId, userId, userRole]);
//
//   const emitLocationUpdate = React.useCallback(
//     (payload: Omit<DeliveryLocation, 'id'>) => {
//       if (!socketRef.current) {
//         console.warn('[Socket] Cannot emit location - socket not connected');
//         return;
//       }
//       console.log('[Socket] Emitting location update:', {
//         deliveryId: payload.deliveryId,
//         latitude: payload.latitude,
//         longitude: payload.longitude,
//       });
//       socketRef.current.emit('location:update', payload);
//       setLastPayload({
//         ...payload,
//         id: '', // Will be assigned by server
//         socketId: socketRef.current.id || '',
//         role: userRole,
//       });
//     },
//     [userRole]
//   );
//
//   // Broadcast location updates to the room
//   React.useEffect(() => {
//     if (!socketRef.current) {
//       console.log('[Location] Skip emit - socket not ready');
//       return;
//     }
//
//     if (!hasJoined) {
//       console.log('[Location] Skip emit - not joined');
//       return;
//     }
//
//     if (latitude == null || longitude == null || !deliveryId) {
//       console.log('[Location] Skip emit - missing data:', { latitude, longitude, deliveryId });
//       return;
//     }
//
//     const hasChanged =
//       !previousCoords.current ||
//       previousCoords.current.latitude !== latitude ||
//       previousCoords.current.longitude !== longitude;
//
//     if (!hasChanged && isDelivery) {
//       console.log('[Location] Skip emit - location unchanged');
//       return;
//     }
//
//     if (!isDelivery && initialLocationSentRef.current) {
//       console.log('[Location] Skip emit - customer initial location already sent');
//       return;
//     }
//
//     console.log('[Location] Location changed, emitting update...');
//     previousCoords.current = { latitude, longitude };
//
//     emitLocationUpdate({
//       deliveryId,
//       latitude: latitude.toString(),
//       longitude: longitude.toString(),
//       accuracyMeters: coords?.accuracy != null ? coords.accuracy.toString() : null,
//       headingDegrees: coords?.heading != null ? coords.heading.toString() : null,
//       speedMetersPerSecond: coords?.speed != null ? coords.speed.toString() : null,
//       capturedAt: new Date(),
//     });
//     if (!isDelivery) {
//       initialLocationSentRef.current = true;
//     }
//   }, [coords, emitLocationUpdate, hasJoined, isDelivery, latitude, longitude, deliveryId]);
//
//   const emit = React.useCallback((event: string, payload?: unknown) => {
//     socketRef.current?.emit(event, payload);
//   }, []);
//
//   const getParticipants = React.useCallback((callback: (participants: ParticipantLocation[]) => void) => {
//     if (!socketRef.current || !deliveryId) return;
//     socketRef.current.emit('tracking:get-participants', { deliveryId }, callback);
//   }, [deliveryId]);
//
//   return {
//     socket: socketRef.current,
//     isConnected,
//     lastLocationPayload: lastPayload,
//     participantLocations,
//     emit,
//     emitLocationUpdate,
//     getParticipants,
//     error,
//     latitude,
//     longitude,
//     isTracking,
//     startTracking,
//     stopTracking,
//     userId,
//     userRole,
//   };
// }
