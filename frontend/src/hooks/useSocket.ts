import { useEffect, useRef, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '../store/authStore';

let socketInstance: Socket | null = null;

export const useSocket = () => {
  const { accessToken, isAuthenticated } = useAuthStore();
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    if (!isAuthenticated || !accessToken) {
      if (socketInstance) {
        socketInstance.disconnect();
        socketInstance = null;
      }
      return;
    }

    if (!socketInstance) {
      socketInstance = io('/', {
        auth: { token: accessToken },
        transports: ['websocket', 'polling'],
      });
    }

    socketRef.current = socketInstance;

    return () => {
      // Don't disconnect on component unmount - keep singleton
    };
  }, [isAuthenticated, accessToken]);

  const joinConversation = useCallback((convId: string) => {
    socketRef.current?.emit('join:conversation', convId);
  }, []);

  const leaveConversation = useCallback((convId: string) => {
    socketRef.current?.emit('leave:conversation', convId);
  }, []);

  const startTyping = useCallback((convId: string) => {
    socketRef.current?.emit('typing:start', convId);
  }, []);

  const stopTyping = useCallback((convId: string) => {
    socketRef.current?.emit('typing:stop', convId);
  }, []);

  const onEvent = useCallback((event: string, handler: (...args: any[]) => void) => {
    socketRef.current?.on(event, handler);
    return () => {
      socketRef.current?.off(event, handler);
    };
  }, []);

  return {
    socket: socketRef.current,
    joinConversation,
    leaveConversation,
    startTyping,
    stopTyping,
    onEvent,
  };
};
