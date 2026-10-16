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

  // One specific connection (e.g. the tab that answered a call)
  toSocket(socketId: string, event: string, payload: unknown) {
    io?.to(socketId).emit(event, payload);
  },

  // Every connection of a user except one
  toUserExcept(userId: string, exceptSocketId: string, event: string, payload: unknown) {
    io?.to(userRoom(userId)).except(exceptSocketId).emit(event, payload);
  },

  // Number of open connections a user currently has
  userConnectionCount(userId: string): number {
    return io?.sockets.adapter.rooms.get(userRoom(userId))?.size ?? 0;
  },

  toConversation(conversationId: string, event: string, payload: unknown) {
    io?.to(conversationRoom(conversationId)).emit(event, payload);
  },
};
