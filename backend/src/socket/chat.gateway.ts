import type { Socket } from "socket.io";
import { z } from "zod";
import { chatService } from "../services/chat.service";
import { ConversationIdDTO, SocketSendMessageDTO } from "../dtos/chat.dto";
import { HttpException } from "../exceptions/http-exception";
import { SlidingWindowRateLimiter } from "../utils/rate-limiter";
import { conversationRoom, userRoom } from "./socket.emitter";
import type { ChatActor, SocketAck } from "../types/chat.type";

// Coarse per-socket guard against event floods (message sends have their
// own, stricter per-user limit inside ChatService)
const eventLimiter = new SlidingWindowRateLimiter(60, 10_000);

// setTimeout overflows above ~24.8 days
const MAX_TIMER_MS = 2 ** 31 - 1;

const parse = <T>(schema: z.ZodType<T>, payload: unknown): T => {
  const result = schema.safeParse(payload);
  if (!result.success) {
    throw new HttpException(
      400,
      result.error.issues.map((e) => e.message).join(", "),
    );
  }
  return result.data;
};

/**
 * Client → server events (all acknowledged with SocketAck):
 *   conversation:join   { conversationId }
 *   conversation:leave  { conversationId }
 *   conversation:hide   { conversationId }   ("Delete chat" for this user)
 *   message:send        { conversationId, message, clientMessageId? }
 *   message:read        { conversationId }
 *
 * Server → client events:
 *   message:new, message:read, conversation:updated, conversation:hidden,
 *   unread:count, chat:error
 */
export const registerChatHandlers = (socket: Socket) => {
  // Identity comes only from the verified handshake token
  const actor: ChatActor = socket.data.user;

  socket.join(userRoom(actor.id));

  // Drop the connection when the token expires; the client must reconnect
  // with a fresh token
  let expiryTimer: NodeJS.Timeout | undefined;
  const expiresAt: number | undefined = socket.data.expiresAt;
  if (expiresAt) {
    expiryTimer = setTimeout(
      () => {
        socket.emit("chat:error", {
          code: "TOKEN_EXPIRED",
          message: "Your session has expired. Please log in again.",
        });
        socket.disconnect(true);
      },
      Math.min(Math.max(expiresAt - Date.now(), 0), MAX_TIMER_MS),
    );
  }

  socket.on("disconnect", () => {
    if (expiryTimer) clearTimeout(expiryTimer);
    eventLimiter.reset(socket.id);
  });

  const handle = <T>(event: string, fn: (payload: unknown) => Promise<T>) => {
    socket.on(event, async (payload: unknown, ack?: unknown) => {
      const reply =
        typeof ack === "function"
          ? (ack as (response: SocketAck<T>) => void)
          : null;

      try {
        if (!eventLimiter.tryConsume(socket.id)) {
          throw new HttpException(429, "Too many requests. Please slow down.");
        }
        const data = await fn(payload);
        reply?.({ ok: true, data });
      } catch (error: any) {
        const status: number = error?.status || 500;
        const message =
          status >= 500 ? "Something went wrong" : error?.message || "Error";
        if (status >= 500) console.error(`Socket event ${event} failed:`, error);

        if (reply) reply({ ok: false, error: message, status });
        else socket.emit("chat:error", { code: String(status), message });
      }
    });
  };

  handle("conversation:join", async (payload) => {
    const { conversationId } = parse(ConversationIdDTO, payload);
    // Throws 404 unless this user is a participant
    await chatService.getConversationForActor(actor, conversationId);
    await socket.join(conversationRoom(conversationId));
    return { conversationId };
  });

  handle("conversation:leave", async (payload) => {
    const { conversationId } = parse(ConversationIdDTO, payload);
    await socket.leave(conversationRoom(conversationId));
    return { conversationId };
  });

  handle("message:send", async (payload) => {
    const { conversationId, ...input } = parse(SocketSendMessageDTO, payload);
    const { message } = await chatService.sendMessage(
      actor,
      conversationId,
      input,
    );
    return message;
  });

  handle("conversation:hide", async (payload) => {
    const { conversationId } = parse(ConversationIdDTO, payload);
    return chatService.hideConversation(actor, conversationId);
  });

  handle("message:read", async (payload) => {
    const { conversationId } = parse(ConversationIdDTO, payload);
    return chatService.markAsRead(actor, conversationId);
  });
};
