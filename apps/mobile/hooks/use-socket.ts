// import * as React from 'react';
// import { io } from 'socket.io-client';
// import type { Socket } from 'socket.io-client';

// import { useTracking } from '@/hooks/use-tracking';

// type LocationPayload = {
//   latitude: number;
//   longitude: number;
//   accuracy?: number | null;
//   heading?: number | null;
//   speed?: number | null;
//   timestamp: string;
// };

// const SOCKET_URL = process.env.EXPO_PUBLIC_SOCKET_URL ?? 'http://localhost:8080';

// export function useSocket() {
//   const {
//     coords,
//     latitude,
//     longitude,
//     error: locationError,
//     isTracking,
//     startTracking,
//     stopTracking,
//   } = useTracking();
//   const socketRef = React.useRef<Socket | null>(null);
//   const [isConnected, setIsConnected] = React.useState(false);
//   const [lastPayload, setLastPayload] = React.useState<LocationPayload | null>(null);
//   const previousCoords = React.useRef<{ latitude: number; longitude: number } | null>(null);

//   React.useEffect(() => {
//     const socket = io(SOCKET_URL, {
//       transports: ['websocket'],
//       autoConnect: true,
//     });

//     socketRef.current = socket;

//     const handleConnect = () => {
//       setIsConnected(true);
//       console.log('Socket.IO connected');
//     };

//     const handleDisconnect = (reason: Socket.DisconnectReason) => {
//       setIsConnected(false);
//       console.log('Socket.IO disconnected:', reason);
//     };

//     socket.on('connect', handleConnect);
//     socket.on('disconnect', handleDisconnect);

//     return () => {
//       socket.off('connect', handleConnect);
//       socket.off('disconnect', handleDisconnect);
//       socket.disconnect();
//       socketRef.current = null;
//     };
//   }, []);

//   const emitLocationUpdate = React.useCallback(
//     (payload: LocationPayload) => {
//       if (!socketRef.current) {
//         return;
//       }
//       socketRef.current.emit('location:update', payload);
//       setLastPayload(payload);
//     },
//     []
//   );

//   React.useEffect(() => {
//     if (!socketRef.current) {
//       return;
//     }

//     if (latitude == null || longitude == null) {
//       return;
//     }

//     const hasChanged =
//       !previousCoords.current ||
//       previousCoords.current.latitude !== latitude ||
//       previousCoords.current.longitude !== longitude;

//     if (!hasChanged) {
//       return;
//     }

//     previousCoords.current = { latitude, longitude };

//     emitLocationUpdate({
//       latitude,
//       longitude,
//       accuracy: coords?.accuracy ?? null,
//       heading: coords?.heading ?? null,
//       speed: coords?.speed ?? null,
//       timestamp: new Date().toISOString(),
//     });
//   }, [coords, emitLocationUpdate, latitude, longitude]);

//   const emit = React.useCallback((event: string, payload?: unknown) => {
//     socketRef.current?.emit(event, payload);
//   }, []);

//   return {
//     socket: socketRef.current,
//     isConnected,
//     lastLocationPayload: lastPayload,
//     emit,
//     emitLocationUpdate,
//     locationError,
//     latitude,
//     longitude,
//     coords,
//     isTracking,
//     startTracking,
//     stopTracking,
//   };
// }
