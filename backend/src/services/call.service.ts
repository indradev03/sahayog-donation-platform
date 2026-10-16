import crypto from "crypto";
import NGO from "../models/ngo.model";
import Donor from "../models/donor.model";
import { HttpException } from "../exceptions/http-exception";
import { SocketEmitter } from "../socket/socket.emitter";
import { canSendIn, chatService } from "./chat.service";
import {
  CALL_RING_TIMEOUT_MS,
  STUN_URLS,
  TURN_CREDENTIAL,
  TURN_CREDENTIAL_TTL_SECONDS,
  TURN_SECRET,
  TURN_URLS,
  TURN_USERNAME,
} from "../config/constant";
import type { ChatActor, ChatParticipant } from "../types/chat.type";
import type { CallOutcome } from "../models/message.model";
import type {
  CallAcceptAck,
  CallEndReason,
  CallMedia,
  CallSignal,
  CallStartAck,
  IceServer,
} from "../types/call.type";

interface CallParty {
  id: string;
  role: ChatActor["role"];
  // The connection taking part; for the callee, set once they answer
  socketId: string | null;
}

interface ActiveCall {
  id: string;
  conversationId: string;
  media: CallMedia;
  caller: CallParty;
  callee: CallParty;
  state: "ringing" | "accepted";
  acceptedAt?: number;
  // The caller as the callee sees them (re-sent if the callee reconnects)
  from: ChatParticipant;
  ringTimer?: NodeJS.Timeout;
}

/**
 * Builds the ICE server list for one user. STUN is public; TURN credentials
 * are either short-lived (coturn shared secret, preferred) or the configured
 * static pair. They are only ever sent to the two people in a call.
 */
const ICE_CONFIG = {
  stunUrls: STUN_URLS,
  turnUrls: TURN_URLS,
  turnSecret: TURN_SECRET,
  turnTtlSeconds: TURN_CREDENTIAL_TTL_SECONDS,
  turnUsername: TURN_USERNAME,
  turnCredential: TURN_CREDENTIAL,
};

export const buildIceServers = (
  userId: string,
  config: typeof ICE_CONFIG = ICE_CONFIG,
): IceServer[] => {
  const servers: IceServer[] = config.stunUrls.length
    ? [{ urls: config.stunUrls }]
    : [];
  if (!config.turnUrls.length) return servers;

  if (config.turnSecret) {
    // coturn "use-auth-secret": username = <expiry>:<user>, password = HMAC
    const expiry = Math.floor(Date.now() / 1000) + config.turnTtlSeconds;
    const username = `${expiry}:${userId}`;
    const credential = crypto
      .createHmac("sha1", config.turnSecret)
      .update(username)
      .digest("base64");
    servers.push({ urls: config.turnUrls, username, credential });
  } else if (config.turnUsername && config.turnCredential) {
    servers.push({
      urls: config.turnUrls,
      username: config.turnUsername,
      credential: config.turnCredential,
    });
  }
  return servers;
};

/**
 * One-to-one calls between the donor and the NGO of a conversation.
 *
 * Media flows peer-to-peer over WebRTC; this service only tracks who is in
 * which call and relays signalling between the two connections. Call state
 * lives in memory, so running several API instances would need a shared
 * store (e.g. the Socket.IO Redis adapter plus Redis for this registry).
 */
export class CallService {
  private calls = new Map<string, ActiveCall>();
  // A user is in at most one call (ringing or connected) at a time
  private userCalls = new Map<string, string>();
  // How long an unanswered call rings (tests shorten it)
  ringTimeoutMs = CALL_RING_TIMEOUT_MS;

  // ── Guards
  private getCallFor(actor: ChatActor, callId: string): ActiveCall {
    const call = this.calls.get(callId);
    if (!call || (call.caller.id !== actor.id && call.callee.id !== actor.id)) {
      throw new HttpException(404, "Call not found");
    }
    return call;
  }

  // Both sides must be real accounts: an existing donor and a verified NGO
  private async assertEligible(donorId: string, ngoId: string) {
    const [donor, ngo] = await Promise.all([
      Donor.findById(donorId).select("role").lean(),
      NGO.findById(ngoId).select("isVerified").lean(),
    ]);
    if (!donor || donor.role !== "donor") {
      throw new HttpException(403, "This donor account is no longer available");
    }
    if (!ngo || !ngo.isVerified) {
      throw new HttpException(403, "Calls are only available with verified NGOs");
    }
  }

  // ── START (caller)
  async startCall(
    actor: ChatActor,
    socketId: string,
    conversationId: string,
    media: CallMedia,
  ): Promise<CallStartAck> {
    // 404 unless the caller is a participant of this conversation
    const conversation = await chatService.getConversationForActor(
      actor,
      conversationId,
    );
    if (!canSendIn(conversation.status)) {
      throw new HttpException(
        403,
        "Calls are available while you have a donation in progress together",
      );
    }

    const donorId = conversation.donorId.toString();
    const ngoId = conversation.ngoId.toString();
    await this.assertEligible(donorId, ngoId);

    const callee: CallParty =
      actor.role === "donor"
        ? { id: ngoId, role: "ngo", socketId: null }
        : { id: donorId, role: "donor", socketId: null };

    if (this.userCalls.has(actor.id)) {
      throw new HttpException(409, "You are already in a call");
    }
    if (this.userCalls.has(callee.id)) {
      throw new HttpException(409, "They are on another call");
    }

    // The caller as the callee sees them in their chat list
    const summary = await chatService.getConversationSummary(
      callee,
      conversationId,
    );

    // Re-check after the awaits so two simultaneous calls can't both start
    if (this.userCalls.has(actor.id) || this.userCalls.has(callee.id)) {
      throw new HttpException(409, "They are on another call");
    }

    const call: ActiveCall = {
      id: crypto.randomUUID(),
      conversationId,
      media,
      caller: { id: actor.id, role: actor.role, socketId },
      callee,
      state: "ringing",
      from: summary.participant,
    };
    this.calls.set(call.id, call);
    this.userCalls.set(actor.id, call.id);
    this.userCalls.set(callee.id, call.id);

    call.ringTimer = setTimeout(() => this.missCall(call.id), this.ringTimeoutMs);

    // Rings every open tab/device of the callee
    SocketEmitter.toUser(callee.id, "call:incoming", this.incomingEvent(call));

    return {
      callId: call.id,
      calleeOnline: SocketEmitter.userConnectionCount(callee.id) > 0,
      iceServers: buildIceServers(actor.id),
    };
  }

  // ── ACCEPT (callee, from one specific tab)
  async acceptCall(
    actor: ChatActor,
    socketId: string,
    callId: string,
  ): Promise<CallAcceptAck> {
    const call = this.getCallFor(actor, callId);
    if (call.callee.id !== actor.id) {
      throw new HttpException(403, "Only the person being called can answer");
    }
    if (call.state !== "ringing") {
      throw new HttpException(409, "This call has already been answered");
    }

    // Eligibility may have changed while it rang (e.g. NGO unverified)
    const donorId = call.caller.role === "donor" ? call.caller.id : call.callee.id;
    const ngoId = call.caller.role === "ngo" ? call.caller.id : call.callee.id;
    try {
      await this.assertEligible(donorId, ngoId);
    } catch (error) {
      this.finish(call, "ended");
      throw error;
    }
    if (this.calls.get(callId) !== call || call.state !== "ringing") {
      throw new HttpException(409, "This call is no longer available");
    }

    call.state = "accepted";
    call.acceptedAt = Date.now();
    call.callee.socketId = socketId;
    this.clearRing(call);

    SocketEmitter.toSocket(call.caller.socketId!, "call:accepted", { callId });
    // Stop the ringing in the callee's other tabs/devices
    this.toOtherSockets(call.callee.id, socketId, "call:ended", {
      callId,
      reason: "answered_elsewhere",
    });

    return { callId, iceServers: buildIceServers(actor.id) };
  }

  // ── REJECT (callee)
  rejectCall(actor: ChatActor, socketId: string, callId: string) {
    const call = this.getCallFor(actor, callId);
    if (call.callee.id !== actor.id || call.state !== "ringing") {
      throw new HttpException(409, "This call can't be declined now");
    }

    this.release(call);
    this.log(call, "declined");
    SocketEmitter.toSocket(call.caller.socketId!, "call:rejected", { callId });
    this.toOtherSockets(call.callee.id, socketId, "call:ended", {
      callId,
      reason: "rejected_elsewhere",
    });
    return { callId };
  }

  // ── END (either side; the caller cancelling a ringing call included)
  endCall(actor: ChatActor, callId: string) {
    const call = this.getCallFor(actor, callId);
    this.finish(call, call.state === "ringing" ? "cancelled" : "ended", actor.id);
    return { callId };
  }

  // ── SIGNAL relay between the two connections of an answered call
  relaySignal(actor: ChatActor, socketId: string, callId: string, signal: CallSignal) {
    const call = this.getCallFor(actor, callId);
    if (call.state !== "accepted") {
      throw new HttpException(409, "The call hasn't been answered yet");
    }

    const fromCaller = call.caller.id === actor.id;
    const self = fromCaller ? call.caller : call.callee;
    const peer = fromCaller ? call.callee : call.caller;
    // Only the tab that is actually in the call may signal
    if (self.socketId !== socketId) {
      throw new HttpException(403, "This call is active in another window");
    }

    SocketEmitter.toSocket(peer.socketId!, "call:signal", { callId, signal });
    return { callId };
  }

  // ── A connection closed: end any call it was part of
  handleDisconnect(actor: ChatActor, socketId: string) {
    const callId = this.userCalls.get(actor.id);
    const call = callId ? this.calls.get(callId) : undefined;
    if (!call) return;

    const isCaller = call.caller.id === actor.id;
    const party = isCaller ? call.caller : call.callee;

    // A ringing callee may still have other tabs open; only the caller's
    // connection, or the callee's answering connection, ends the call
    if (party.socketId !== socketId) return;
    this.finish(call, "disconnected", actor.id);
  }

  // ── A connection is ready: if this user is being called, ring it too.
  // Covers a callee whose page was still loading, or who reconnected,
  // when the call started.
  syncConnection(actor: ChatActor, socketId: string) {
    const callId = this.userCalls.get(actor.id);
    const call = callId ? this.calls.get(callId) : undefined;
    if (!call || call.state !== "ringing" || call.callee.id !== actor.id) return;

    SocketEmitter.toSocket(socketId, "call:incoming", this.incomingEvent(call));
    // The caller can now show "Ringing…" instead of "Calling…"
    SocketEmitter.toSocket(call.caller.socketId!, "call:ringing", { callId: call.id });
  }

  isInCall(userId: string) {
    return this.userCalls.has(userId);
  }

  // ── Internals
  private incomingEvent(call: ActiveCall) {
    return {
      callId: call.id,
      conversationId: call.conversationId,
      media: call.media,
      from: call.from,
    };
  }

  private missCall(callId: string) {
    const call = this.calls.get(callId);
    if (!call || call.state !== "ringing") return;

    this.release(call);
    this.log(call, "missed");
    SocketEmitter.toSocket(call.caller.socketId!, "call:missed", { callId });
    SocketEmitter.toUser(call.callee.id, "call:missed", { callId });
  }

  // Ends the call and tells whoever didn't cause it
  private finish(call: ActiveCall, reason: CallEndReason, byUserId?: string) {
    if (this.calls.get(call.id) !== call) return;
    this.release(call);
    // Hung up (or dropped) before an answer: a missed call for the callee
    this.log(call, call.state === "accepted" ? "completed" : "missed");

    const payload = { callId: call.id, reason };
    if (byUserId !== call.caller.id && call.caller.socketId) {
      SocketEmitter.toSocket(call.caller.socketId, "call:ended", payload);
    }
    if (byUserId !== call.callee.id) {
      // Not answered yet: stop it ringing everywhere
      if (call.callee.socketId) {
        SocketEmitter.toSocket(call.callee.socketId, "call:ended", payload);
      } else {
        SocketEmitter.toUser(call.callee.id, "call:ended", payload);
      }
    }
  }

  // Adds the call to the chat history. Best effort: a failure here never
  // affects the call itself.
  private log(call: ActiveCall, outcome: CallOutcome) {
    const durationSec =
      outcome === "completed" && call.acceptedAt
        ? Math.round((Date.now() - call.acceptedAt) / 1000)
        : 0;
    chatService
      .recordCall({
        conversationId: call.conversationId,
        caller: { id: call.caller.id, role: call.caller.role },
        calleeId: call.callee.id,
        call: { media: call.media, outcome, durationSec },
      })
      .catch((error) => console.error("Failed to record call in chat:", error));
  }

  private release(call: ActiveCall) {
    this.clearRing(call);
    this.calls.delete(call.id);
    if (this.userCalls.get(call.caller.id) === call.id) this.userCalls.delete(call.caller.id);
    if (this.userCalls.get(call.callee.id) === call.id) this.userCalls.delete(call.callee.id);
  }

  private clearRing(call: ActiveCall) {
    if (call.ringTimer) clearTimeout(call.ringTimer);
    call.ringTimer = undefined;
  }

  private toOtherSockets(userId: string, exceptSocketId: string, event: string, payload: unknown) {
    SocketEmitter.toUserExcept(userId, exceptSocketId, event, payload);
  }

  // Test helper: forget every call (and its timers)
  reset() {
    for (const call of this.calls.values()) this.clearRing(call);
    this.calls.clear();
    this.userCalls.clear();
  }
}

export const callService = new CallService();
