import * as React from 'react';
import * as Location from 'expo-location';
import { io } from 'socket.io-client';
import type { Socket } from 'socket.io-client';

type Coordinates = {
  latitude: number;
  longitude: number;
  accuracy?: number | null;
  heading?: number | null;
  speed?: number | null;
};

type UseLocationReturn = {
  error: string | null;
  coords: Coordinates | null;
  latitude: number | null;
  longitude: number | null;
  isTracking: boolean;
  startTracking: () => Promise<void>;
  stopTracking: () => Promise<void>;
};

type LocationPayload = {
  latitude: number;
  longitude: number;
  accuracy?: number | null;
  heading?: number | null;
  speed?: number | null;
  timestamp: string;
};

const SOCKET_URL = process.env.EXPO_PUBLIC_SOCKET_URL ?? 'http://localhost:8080';

export function useTracking() {
  const [error, setError] = React.useState<string | null>(null);
  const [coords, setCoords] = React.useState<Coordinates | null>(null);
  const [isTracking, setIsTracking] = React.useState(false);
  const watchSubscription = React.useRef<Location.LocationSubscription | null>(null);
	const latitude = coords?.latitude ?? null;
	const longitude = coords?.longitude ?? null;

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
  }, [handleLocationUpdate, stopTracking]);

  React.useEffect(() => {
    startTracking();
    return () => {
      void stopTracking();
    };
  }, [startTracking, stopTracking]);

  const socketRef = React.useRef<Socket | null>(null);
  const [isConnected, setIsConnected] = React.useState(false);
  const [lastPayload, setLastPayload] = React.useState<LocationPayload | null>(null);
  const previousCoords = React.useRef<{ latitude: number; longitude: number } | null>(null);

  React.useEffect(() => {
    const socket = io(SOCKET_URL, {
      transports: ['websocket'],
      autoConnect: true,
    });

    socketRef.current = socket;

    const handleConnect = () => {
      setIsConnected(true);
      console.log('Socket.IO connected');
    };

    const handleDisconnect = (reason: Socket.DisconnectReason) => {
      setIsConnected(false);
      console.log('Socket.IO disconnected:', reason);
    };

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.disconnect();
      socketRef.current = null;
    };
  }, []);

  const emitLocationUpdate = React.useCallback(
    (payload: LocationPayload) => {
      if (!socketRef.current) {
        return;
      }
      socketRef.current.emit('location:update', payload);
      setLastPayload(payload);
    },
    []
  );

  React.useEffect(() => {
    if (!socketRef.current) {
      return;
    }

    if (latitude == null || longitude == null) {
      return;
    }

    const hasChanged =
      !previousCoords.current ||
      previousCoords.current.latitude !== latitude ||
      previousCoords.current.longitude !== longitude;

    if (!hasChanged) {
      return;
    }

    previousCoords.current = { latitude, longitude };

    emitLocationUpdate({
      latitude,
      longitude,
      accuracy: coords?.accuracy ?? null,
      heading: coords?.heading ?? null,
      speed: coords?.speed ?? null,
      timestamp: new Date().toISOString(),
    });
  }, [coords, emitLocationUpdate, latitude, longitude]);

  const emit = React.useCallback((event: string, payload?: unknown) => {
    socketRef.current?.emit(event, payload);
  }, []);

  return {
    socket: socketRef.current,
    isConnected,
    lastLocationPayload: lastPayload,
    emit,
    emitLocationUpdate,
    error,
    latitude,
    longitude,
    isTracking,
    startTracking,
    stopTracking,
  };
}
