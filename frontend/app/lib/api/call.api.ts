import type { ChatParticipant } from "./chat.api";

// ── Types (mirror backend/src/types/call.type.ts)
// Calls are signalled over the chat Socket.IO connection; there is no REST API.

export type CallMedia = "audio" | "video";

export type CallSignal =
  | { type: "offer" | "answer"; sdp: string }
  | { type: "candidate"; candidate: RTCIceCandidateInit }
  | { type: "state"; micOn: boolean; camOn: boolean };

export type CallEndReason =
  | "ended"
  | "cancelled"
  | "disconnected"
  | "answered_elsewhere"
  | "rejected_elsewhere";

export type CallStartAck = {
  callId: string;
  calleeOnline: boolean;
  iceServers: RTCIceServer[];
};

export type CallAcceptAck = {
  callId: string;
  iceServers: RTCIceServer[];
};

export type CallIncomingEvent = {
  callId: string;
  conversationId: string;
  media: CallMedia;
  from: ChatParticipant;
};

export type CallIdEvent = { callId: string };
export type CallEndedEvent = { callId: string; reason: CallEndReason };
export type CallSignalEvent = { callId: string; signal: CallSignal };
