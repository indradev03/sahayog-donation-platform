import type { Socket } from "socket.io";
import { z } from "zod";
import { callService } from "../services/call.service";
import { CallIdDTO, CallSignalDTO, StartCallDTO } from "../dtos/call.dto";
import { HttpException } from "../exceptions/http-exception";
import { SlidingWindowRateLimiter } from "../utils/rate-limiter";
import { CALL_START_RATE_LIMIT_MAX } from "../config/constant";
import type { ChatActor, SocketAck } from "../types/chat.type";

// ICE candidates arrive in bursts, so signalling gets a roomier budget than
// chat events; starting calls is limited separately to stop ring spam
const signalLimiter = new SlidingWindowRateLimiter(200, 10_000);
const callStartLimiter = new SlidingWindowRateLimiter(CALL_START_RATE_LIMIT_MAX, 60_000);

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
 *   call:start   { conversationId, media }  → { callId, calleeOnline, iceServers }
 *   call:accept  { callId }                 → { callId, iceServers }
 *   call:reject  { callId }
 *   call:end     { callId }                 (hang up, or cancel while ringing)
 *   call:signal  { callId, signal }         (offer / answer / candidate / state)
 *   call:sync    {}                         (sent once listeners are ready, on
 *                                            every (re)connect: re-rings a call
 *                                            that is ringing for this user)
 *
 * Server → client events:
 *   call:incoming, call:ringing, call:accepted, call:rejected, call:missed,
 *   call:ended, call:signal
 */
export const registerCallHandlers = (socket: Socket) => {
  // Identity comes only from the verified handshake token
  const actor: ChatActor = socket.data.user;

  socket.on("disconnect", () => {
    signalLimiter.reset(socket.id);
    callService.handleDisconnect(actor, socket.id);
  });

  const handle = <T>(
    event: string,
    limiter: SlidingWindowRateLimiter,
    limiterKey: string,
    fn: (payload: unknown) => Promise<T> | T,
  ) => {
    socket.on(event, async (payload: unknown, ack?: unknown) => {
      const reply =
        typeof ack === "function"
          ? (ack as (response: SocketAck<T>) => void)
          : null;

      try {
        if (!limiter.tryConsume(limiterKey)) {
          throw new HttpException(429, "Too many requests. Please slow down.");
        }
        // Run the handler first: `reply?.(…)` would skip evaluating its
        // arguments when the client sent no ack callback
        const data = await fn(payload);
        reply?.({ ok: true, data });
      } catch (error: any) {
        const status: number = error?.status || 500;
        const message =
          status >= 500 ? "Something went wrong" : error?.message || "Error";
        if (status >= 500) console.error(`Socket event ${event} failed:`, error);
        reply?.({ ok: false, error: message, status });
      }
    });
  };

  handle("call:start", callStartLimiter, actor.id, (payload) => {
    const { conversationId, media } = parse(StartCallDTO, payload);
    return callService.startCall(actor, socket.id, conversationId, media);
  });

  handle("call:accept", signalLimiter, socket.id, (payload) => {
    const { callId } = parse(CallIdDTO, payload);
    return callService.acceptCall(actor, socket.id, callId);
  });

  handle("call:reject", signalLimiter, socket.id, (payload) => {
    const { callId } = parse(CallIdDTO, payload);
    return callService.rejectCall(actor, socket.id, callId);
  });

  handle("call:end", signalLimiter, socket.id, (payload) => {
    const { callId } = parse(CallIdDTO, payload);
    return callService.endCall(actor, callId);
  });

  handle("call:sync", signalLimiter, socket.id, () => {
    callService.syncConnection(actor, socket.id);
    return {};
  });

  handle("call:signal", signalLimiter, socket.id, (payload) => {
    const { callId, signal } = parse(CallSignalDTO, payload);
    return callService.relaySignal(actor, socket.id, callId, signal);
  });
};

// Test helpers
export const resetCallLimiters = () => {
  signalLimiter.reset();
  callStartLimiter.reset();
};
