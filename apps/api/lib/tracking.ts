import { Server as SocketIOServer, Socket } from 'socket.io';
import pc from 'picocolors';
import { createDeliveryLocation } from '@/services/delivery';
import { DeliveryLocation, UserRole } from '@/constants/interfaces';

/* TRACKING */

export interface TrackingInfo {
  deliveryId: string;
  role: UserRole;
  socketId: string;
  lastLocation?: {
    latitude: number;
    longitude: number;
    accuracy?: number | null;
    heading?: number | null;
    speed?: number | null;
    timestamp: string;
  };
};

export function initializeTracking(io: SocketIOServer) {
  // Store user tracking info: socketId -> { deliveryId, role, socketId, lastLocation }
  const userTrackingMap = new Map<string, TrackingInfo>();

  io.on('connection', (socket: Socket) => {
    console.log(` ${pc.green(`✓`)} [Socket] User ${socket.id} connected`);
    console.log(` ${pc.blue(`✓`)} [Socket] Transport:`, socket.conn.transport.name);
    console.log(` ${pc.blue(`✓`)} [Socket] Remote address:`, socket.handshake.address);

    socket.on('message', (msg: any) => {
      socket.emit('message', `${socket.id}: ${msg}`);
      console.log(` ${pc.cyan(`✓`)} [Message]`, msg);
    });

    // Join tracking room for a delivery
    socket.on(
      'tracking:join',
      (data: { deliveryId: string; userId: string; role: UserRole }) => {
        console.log(` ${pc.magenta(`✓`)} [Tracking] Received join request:`, data);
        const { deliveryId, userId, role } = data;
        const roomName = `delivery:${deliveryId}`;

        socket.join(roomName);
        userTrackingMap.set(socket.id, { deliveryId, role, socketId: socket.id });

        console.log(` ${pc.green(`✓`)} [Tracking] User ${userId} (${role}) joined room: ${roomName}`);
        console.log(` ${pc.blue(`✓`)} [Tracking] Current room size:`, io.sockets.adapter.rooms.get(roomName)?.size || 0);

        // Notify other users in the room
        socket.to(roomName).emit('tracking:user-joined', {
          userId,
          role,
          socketId: socket.id,
          joinedAt: new Date().toISOString(),
        });
      }
    );

    // Handle location updates in the room
    socket.on(
      'location:update',
      async (data: DeliveryLocation) => {
        console.log(` ${pc.magenta(`✓`)} [Location] Received update from ${socket.id}`);
        console.log(` ${pc.cyan(`✓`)} [Location] Data:`, { 
          deliveryId: data.deliveryId, 
          lat: data.latitude, 
          lng: data.longitude 
        });
        
        const {
          deliveryId,
          latitude,
          longitude,
          accuracyMeters,
          headingDegrees,
          speedMetersPerSecond,
          capturedAt
        } = data;
        const roomName = `delivery:${deliveryId}`;

        // Convert capturedAt to Date if string
        const capturedDate = typeof capturedAt === 'string' ? new Date(capturedAt) : capturedAt;

        // Update tracking map
        const trackingInfo = userTrackingMap.get(socket.id);
        if (trackingInfo) {
          trackingInfo.lastLocation = {
            latitude: parseFloat(latitude),
            longitude: parseFloat(longitude),
            accuracy: accuracyMeters ? parseFloat(accuracyMeters) : null,
            heading: headingDegrees ? parseFloat(headingDegrees) : null,
            speed: speedMetersPerSecond ? parseFloat(speedMetersPerSecond) : null,
            timestamp: capturedDate.toISOString(),
          };
        }

        console.log(` ${pc.blue(`✓`)} [Location] Room: ${roomName}, Tracking info exists:`, !!trackingInfo);

        // Save location to database and update Delivery.trackingCode = socketId
        try {
          console.log(` ${pc.yellow(`✓`)} [Database] Saving location...`);
          await createDeliveryLocation({
            deliveryId: "9bc83065-3c9b-4cdd-9c06-5231b4284a81",
            latitude: parseFloat(latitude),
            longitude: parseFloat(longitude),
            accuracyMeters: accuracyMeters ? parseFloat(accuracyMeters) : undefined,
            headingDegrees: headingDegrees ? parseFloat(headingDegrees) : undefined,
            speedMetersPerSecond: speedMetersPerSecond ? parseFloat(speedMetersPerSecond) : undefined,
            capturedAt: capturedDate,
          }, socket.id); // Pass socketId to set as trackingCode
          console.log(` ${pc.green(`✓`)} [Database] Location saved successfully`);
        } catch (error) {
          console.error(` ${pc.red(`⨯`)} [Database] Error saving location for delivery ${deliveryId}:`, error);
        }

        // Broadcast to all users in the delivery's room
        console.log(` ${pc.magenta(`✓`)} [Broadcast] Emitting to room ${roomName}...`);
        const roomSize = io.sockets.adapter.rooms.get(roomName)?.size || 0;
        console.log(` ${pc.blue(`✓`)} [Broadcast] Room size: ${roomSize}`);
        io.to(roomName).emit('location:update', {
          deliveryId,
          latitude,
          longitude,
          accuracyMeters: accuracyMeters ?? null,
          headingDegrees: headingDegrees ?? null,
          speedMetersPerSecond: speedMetersPerSecond ?? null,
          capturedAt: capturedDate,
          socketId: socket.id,
          role: trackingInfo?.role,
        });
      }
    );

    // Leave tracking room
    socket.on('tracking:leave', (data: { deliveryId: string; userId: string }) => {
      console.log(` ${pc.magenta(`✓`)} [Tracking] Received leave request:`, data);
      const { deliveryId, userId } = data;
      const roomName = `delivery:${deliveryId}`;

      socket.leave(roomName);
      userTrackingMap.delete(socket.id);

      console.log(` ${pc.yellow(`◆`)} [Tracking] User ${userId} left room: ${roomName}`);
      console.log(` ${pc.blue(`✓`)} [Tracking] Current room size:`, io.sockets.adapter.rooms.get(roomName)?.size || 0);

      // Notify other users in the room
      socket.to(roomName).emit('tracking:user-left', {
        userId,
        socketId: socket.id,
        leftAt: new Date().toISOString(),
      });
    });

    // Get current room participants (delivery + customer locations)
    socket.on(
      'tracking:get-participants',
      (data: { deliveryId: string }, callback?: (participants: any) => void) => {
        console.log(` ${pc.magenta(`✓`)} [Participants] Request for delivery:`, data.deliveryId);
        const { deliveryId } = data;
        const roomName = `delivery:${deliveryId}`;
        const room = io.sockets.adapter.rooms.get(roomName);

        if (!room) {
          console.log(` ${pc.yellow(`⚠`)} [Participants] Room not found: ${roomName}`);
          callback?.(null);
          return;
        }

        const participants = Array.from(room).map((socketId) => {
          const trackingInfo = userTrackingMap.get(socketId);
          return {
            socketId,
            role: trackingInfo?.role,
            lastLocation: trackingInfo?.lastLocation,
          };
        });

        console.log(` ${pc.green(`✓`)} [Participants] Found ${participants.length} participants`);
        callback?.(participants);
      }
    );

    // Cleanup on disconnect
    socket.on('disconnect', (reason) => {
      console.log(` ${pc.red(`⨯`)} [Socket] User ${socket.id} disconnected`);
      console.log(` ${pc.yellow(`⚠`)} [Socket] Reason:`, reason);
      
      const trackingInfo = userTrackingMap.get(socket.id);
      if (trackingInfo) {
        console.log(` ${pc.blue(`⚠`)} [Tracking] User was in delivery: ${trackingInfo.deliveryId}`);
        const roomName = `delivery:${trackingInfo.deliveryId}`;
        io.to(roomName).emit('tracking:user-left', {
          socketId: socket.id,
          role: trackingInfo.role,
          leftAt: new Date().toISOString(),
        });
        console.log(` ${pc.magenta(`⚠`)} [Broadcast] Notified room ${roomName} of user departure`);
      } else {
        console.log(` ${pc.yellow(`⚠`)} [Tracking] User had no tracking info`);
      }

      userTrackingMap.delete(socket.id);
      console.log(` ${pc.green(`✓`)} [Cleanup] Removed user from tracking map`);
    });

    // Error handling
    socket.on('error', (error) => {
      console.error(` ${pc.red(`⨯`)} [Socket] Error on ${socket.id}:`, error);
    });
  });
}
