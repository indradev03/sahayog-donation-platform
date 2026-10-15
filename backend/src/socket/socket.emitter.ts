import type { Server } from "socket.io";

/**
 * Thin wrapper the services use to push real-time events.
 * When no Socket.IO server is attached (e.g. in tests that only use the
 * Express app) every emit is a no-op.
 */
let io: Server | null = null;

export const setSocketServer = (server: Server | null) => {
  io = server;
};

export const getSocketServer = () => io;

export const userRoom = (userId: string) => `user:${userId}`;
export const conversationRoom = (conversationId: string) =>
  `conversation:${conversationId}`;

export const SocketEmitter = {
  toUser(userId: string, event: string, payload: unknown) {
    io?.to(userRoom(userId)).emit(event, payload);
  },

  toConversation(conversationId: string, event: string, payload: unknown) {
    io?.to(conversationRoom(conversationId)).emit(event, payload);
  },
};
