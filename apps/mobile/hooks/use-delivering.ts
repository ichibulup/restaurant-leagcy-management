import * as React from 'react';
import * as Location from 'expo-location';
import { supabase } from '@/lib/supabase';
import { useUser } from '@/hooks/use-user';
import { DeliveryLocation, UserRole } from 'lib/interfaces';

interface Coordinates {
  latitude: number;
  longitude: number;
  accuracy?: number | null;
  heading?: number | null;
  speed?: number | null;
}

type ParticipantLocation = DeliveryLocation & {
  sourceId: string;
  userId?: string;
  role?: UserRole;
  isSelf?: boolean;
  payloadSource?: 'broadcast' | 'db';
};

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
}

const DB_SAVE_INTERVAL_MS = 16000;
const BROADCAST_EVENT = 'location:update';

const toDecimalString = (value?: number | null) => {
  if (value == null || Number.isNaN(value)) return null;
  return value.toString();
};

const parseCapturedAt = (value?: string | Date | null) => {
  if (!value) return new Date();
  return value instanceof Date ? value : new Date(value);
};

export function useDelivering(deliveryId?: string | null): UseDeliveringState {
  const { user } = useUser();
  const userId = user?.id;
  const userRole = user?.role ?? UserRole.customer;
  const isDelivery = userRole === UserRole.delivery;

  const [error, setError] = React.useState<string | null>(null);
  const [coords, setCoords] = React.useState<Coordinates | null>(null);
  const [isTracking, setIsTracking] = React.useState(false);
  const [participantLocations, setParticipantLocations] = React.useState<ParticipantLocation[]>([]);
  const [lastLocationPayload, setLastLocationPayload] = React.useState<ParticipantLocation | null>(null);
  const [isConnected, setIsConnected] = React.useState(false);

  const watchSubscription = React.useRef<Location.LocationSubscription | null>(null);
  const channelRef = React.useRef<ReturnType<typeof supabase.channel> | null>(null);
  const lastDbSaveRef = React.useRef(0);
  const previousCoords = React.useRef<{ latitude: number; longitude: number } | null>(null);
  const initialLocationSentRef = React.useRef(false);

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

  React.useEffect(() => {
    if (!deliveryId) {
      setIsConnected(false);
      setParticipantLocations([]);
      return;
    }

    setParticipantLocations([]);
    const channel = supabase.channel(`delivery:${deliveryId}`, {
      config: {
        broadcast: { self: true },
      },
    });

    channelRef.current = channel;
    initialLocationSentRef.current = false;

    channel.on('broadcast', { event: BROADCAST_EVENT }, (payload) => {
      const data = payload.payload as Partial<DeliveryLocation> & {
        userId?: string;
        role?: UserRole;
        capturedAt?: string | Date;
      };

      const capturedAt = parseCapturedAt(data.capturedAt);
      const sourceId = data.userId ?? `delivery:${data.deliveryId ?? deliveryId}`;
      const location: ParticipantLocation = {
        id: data.id ?? `${sourceId}:${capturedAt.toISOString()}`,
        deliveryId: data.deliveryId ?? deliveryId,
        latitude: String(data.latitude ?? '0'),
        longitude: String(data.longitude ?? '0'),
        accuracyMeters: data.accuracyMeters != null ? String(data.accuracyMeters) : null,
        headingDegrees: data.headingDegrees != null ? String(data.headingDegrees) : null,
        speedMetersPerSecond: data.speedMetersPerSecond != null ? String(data.speedMetersPerSecond) : null,
        capturedAt,
        userId: data.userId,
        role: data.role,
        sourceId,
        isSelf: !!data.userId && data.userId === userId,
        payloadSource: 'broadcast',
      };

      setLastLocationPayload(location);
      upsertParticipant(location);
    });

    channel.on('broadcast', { event: 'tracking:leave' }, (payload) => {
      const data = payload.payload as { userId?: string };
      if (data?.userId) {
        removeParticipant(data.userId);
      }
    });

    channel.on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'DeliveryLocation',
        filter: `deliveryId=eq.${deliveryId}`,
      },
      (payload) => {
        const data = payload.new as Partial<DeliveryLocation> & { capturedAt?: string };
        const capturedAt = parseCapturedAt(data.capturedAt);
        const sourceId = `delivery:${data.deliveryId ?? deliveryId}`;
        const location: ParticipantLocation = {
          id: data.id ?? `${sourceId}:${capturedAt.toISOString()}`,
          deliveryId: data.deliveryId ?? deliveryId,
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
      }
    );

    channel.subscribe((status) => {
      setIsConnected(status === 'SUBSCRIBED');
      if (status === 'SUBSCRIBED' && userId) {
        channel.send({
          type: 'broadcast',
          event: 'tracking:join',
          payload: {
            userId,
            role: userRole,
            joinedAt: new Date().toISOString(),
          },
        });
      }
    });

    return () => {
      if (userId) {
        channel.send({
          type: 'broadcast',
          event: 'tracking:leave',
          payload: {
            userId,
            role: userRole,
            leftAt: new Date().toISOString(),
          },
        });
      }
      supabase.removeChannel(channel);
      channelRef.current = null;
      setIsConnected(false);
    };
  }, [deliveryId, isDelivery, removeParticipant, upsertParticipant, userId, userRole]);

  React.useEffect(() => {
    if (!deliveryId || !userId) return;
    if (!channelRef.current || !isConnected) return;
    if (latitude == null || longitude == null) return;

    const hasChanged =
      !previousCoords.current ||
      previousCoords.current.latitude !== latitude ||
      previousCoords.current.longitude !== longitude;

    if (isDelivery && !hasChanged) return;
    if (!isDelivery && initialLocationSentRef.current) return;

    const capturedAt = new Date();
    const payload = {
      deliveryId,
      userId,
      role: userRole,
      latitude: latitude.toString(),
      longitude: longitude.toString(),
      accuracyMeters: toDecimalString(coords?.accuracy),
      headingDegrees: toDecimalString(coords?.heading),
      speedMetersPerSecond: toDecimalString(coords?.speed),
      capturedAt: capturedAt.toISOString(),
    };

    channelRef.current.send({
      type: 'broadcast',
      event: BROADCAST_EVENT,
      payload,
    });

    const location: ParticipantLocation = {
      id: `${userId}:${capturedAt.toISOString()}`,
      deliveryId,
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

    previousCoords.current = { latitude, longitude };

    if (isDelivery) {
      const now = Date.now();
      const lastSavedAt = lastDbSaveRef.current;
      if (now - lastSavedAt >= DB_SAVE_INTERVAL_MS) {
        lastDbSaveRef.current = now;
        supabase.from('DeliveryLocation').insert({
          deliveryId,
          latitude: payload.latitude,
          longitude: payload.longitude,
          accuracyMeters: payload.accuracyMeters,
          headingDegrees: payload.headingDegrees,
          speedMetersPerSecond: payload.speedMetersPerSecond,
          capturedAt: capturedAt.toISOString(),
        }).then(({ error }) => {
          if (error) {
            console.error('Failed to save delivery location:', error);
          }
        });
      }
    }

    if (!isDelivery) {
      initialLocationSentRef.current = true;
    }
  }, [coords, deliveryId, isConnected, isDelivery, latitude, longitude, upsertParticipant, userId, userRole]);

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
  };
}
