import type { Server as HttpServer } from "http";
import { Server } from "socket.io";
import { ALLOWED_ORIGINS } from "../config/constant";
import { authenticateToken } from "../middleware/auth.middleware";
import { setSocketServer } from "./socket.emitter";
import { registerChatHandlers } from "./chat.gateway";
import { registerCallHandlers } from "./call.gateway";

/**
 * Attaches Socket.IO to the same HTTP server Express listens on.
 * Clients authenticate with the existing JWT via the handshake:
 *   io(API_URL, { auth: { token } })
 */
export const createSocketServer = (httpServer: HttpServer) => {
  const io = new Server(httpServer, {
    cors: {
      origin: ALLOWED_ORIGINS,
      credentials: true,
      methods: ["GET", "POST"],
    },
    // Messages are capped at a few KB; reject oversized frames outright
    maxHttpBufferSize: 32 * 1024,
  });

  io.use(async (socket, next) => {
    try {
      const user = await authenticateToken(socket.handshake.auth?.token);

      if (user.role !== "donor" && user.role !== "ngo") {
        const error: any = new Error("Chat is only available to donors and NGOs");
        error.data = { status: 403 };
        return next(error);
      }

      socket.data.user = { id: user.id, role: user.role };
      socket.data.expiresAt = user.expiresAt;
      next();
    } catch (err: any) {
      const error: any = new Error(err?.message || "Unauthorized");
      error.data = { status: err?.status || 401 };
      next(error);
    }
  });

  io.on("connection", (socket) => {
    registerChatHandlers(socket);
    // Audio/video call signalling (WebRTC media itself is peer-to-peer)
    registerCallHandlers(socket);
  });

  setSocketServer(io);
  return io;
};
