import { Server } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import logger from './logger.js';

let io: SocketIOServer | null = null;

export function initWebSocket(httpServer: Server) {
  io = new SocketIOServer(httpServer, {
    cors: {
      origin: (process.env.CORS_ORIGIN || 'http://localhost:5173').split(','),
      credentials: true,
    },
    pingInterval: 25000,
    pingTimeout: 60000,
  });

  io.on('connection', (socket) => {
    logger.info(`WebSocket client connected: ${socket.id}`);

    socket.on('subscribe:room', (roomId: string) => {
      socket.join(`room:${roomId}`);
    });

    socket.on('unsubscribe:room', (roomId: string) => {
      socket.leave(`room:${roomId}`);
    });

    socket.on('subscribe:elderly', (elderlyId: string) => {
      socket.join(`elderly:${elderlyId}`);
    });

    socket.on('unsubscribe:elderly', (elderlyId: string) => {
      socket.leave(`elderly:${elderlyId}`);
    });

    socket.on('subscribe:alerts', () => {
      socket.join('alerts');
    });

    socket.on('disconnect', () => {
      logger.info(`WebSocket client disconnected: ${socket.id}`);
    });
  });

  return io;
}

export function getIO(): SocketIOServer | null {
  return io;
}

export function broadcastAlert(alert: Record<string, unknown>) {
  if (io) {
    io.to('alerts').emit('alert:new', alert);
    if (alert.roomId) {
      io.to(`room:${alert.roomId}`).emit('alert:new', alert);
    }
    if (alert.elderlyId) {
      io.to(`elderly:${alert.elderlyId}`).emit('alert:new', alert);
    }
  }
}

export function broadcastVitalUpdate(elderlyId: string, data: Record<string, unknown>) {
  if (io) {
    io.to(`elderly:${elderlyId}`).emit('vital:update', data);
  }
}

export function broadcastTaskUpdate(task: Record<string, unknown>) {
  if (io) {
    io.emit('task:update', task);
  }
}

export function broadcastNotification(notification: Record<string, unknown>) {
  if (io) {
    io.emit('notification:new', notification);
  }
}
