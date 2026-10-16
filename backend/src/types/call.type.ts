import type { ChatParticipant } from "./chat.type";

// Shapes sent to clients over Socket.IO for audio/video calls.
// Mirrored on the frontend in app/lib/api/call.api.ts.

export type CallMedia = "audio" | "video";

// RTCIceServer as the browser expects it
export interface IceServer {
  urls: string | string[];
  username?: string;
  credential?: string;
}

// WebRTC signalling relayed between the two peers. The server only checks
// shape and size; it never inspects or stores the SDP.
export type CallSignal =
  | { type: "offer" | "answer"; sdp: string }
  | { type: "candidate"; candidate: Record<string, unknown> }
  | { type: "state"; micOn: boolean; camOn: boolean };

export type CallEndReason =
  | "ended" // a participant hung up
  | "cancelled" // the caller hung up before an answer
  | "disconnected" // a participant lost their connection
  | "answered_elsewhere" // the callee answered in another tab/device
  | "rejected_elsewhere"; // the callee declined in another tab/device

// ── Acknowledgements
export interface CallStartAck {
  callId: string;
  // false: the callee has no open connection, so it can only ring until timeout
  calleeOnline: boolean;
  iceServers: IceServer[];
}

export interface CallAcceptAck {
  callId: string;
  iceServers: IceServer[];
}

// ── Server → client events
export interface CallIncomingEvent {
  callId: string;
  conversationId: string;
  media: CallMedia;
  from: ChatParticipant; // the caller, as the callee sees them
}

// call:ringing, call:accepted, call:rejected, call:missed
export interface CallIdEvent {
  callId: string;
}

export interface CallEndedEvent {
  callId: string;
  reason: CallEndReason;
}

export interface CallSignalEvent {
  callId: string;
  signal: CallSignal;
}
