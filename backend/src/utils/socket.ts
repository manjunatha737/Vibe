import { Server as HttpServer } from 'http';
import { Server as SocketIOServer, Socket } from 'socket.io';
import { verifyAccessToken } from './jwt';

let io: SocketIOServer;

export const initSocket = (httpServer: HttpServer): SocketIOServer => {
  io = new SocketIOServer(httpServer, {
    cors: {
      origin: process.env.FRONTEND_URL || 'http://localhost:5173',
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  io.use((socket: Socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) {
        return next(new Error('Authentication error'));
      }
      const payload = verifyAccessToken(token);
      (socket as any).userId = payload.userId;
      next();
    } catch (err) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket: Socket) => {
    const userId = (socket as any).userId;
    console.log(`User ${userId} connected via socket`);

    // Join personal notification room
    socket.join(`user:${userId}`);

    // Join conversation rooms
    socket.on('join:conversation', (convId: string) => {
      socket.join(`conv:${convId}`);
    });

    socket.on('leave:conversation', (convId: string) => {
      socket.leave(`conv:${convId}`);
    });

    socket.on('typing:start', (convId: string) => {
      socket.to(`conv:${convId}`).emit('typing:start', { userId, convId });
    });

    socket.on('typing:stop', (convId: string) => {
      socket.to(`conv:${convId}`).emit('typing:stop', { userId, convId });
    });

    socket.on('disconnect', () => {
      console.log(`User ${userId} disconnected`);
    });
  });

  return io;
};

export const getIO = (): SocketIOServer => {
  if (!io) {
    throw new Error('Socket.io not initialized');
  }
  return io;
};

export const emitToUser = (userId: string, event: string, data: any) => {
  getIO().to(`user:${userId}`).emit(event, data);
};

export const emitToConversation = (convId: string, event: string, data: any) => {
  getIO().to(`conv:${convId}`).emit(event, data);
};
