import type { ConversationStatus } from "../models/conversation.model";
import type { CallLog, MediaAttachment, MessageSenderRole, MessageType } from "../models/message.model";

export type { CallLog, MediaAttachment };

// Shapes sent to clients over REST and Socket.IO.
// Mirrored on the frontend in app/lib/api/chat.api.ts.

export type ChatRole = MessageSenderRole;

export interface ChatActor {
  id: string;
  role: ChatRole;
}

export interface ChatParticipant {
  _id: string | null; // null when the account has been deleted
  role: ChatRole;
  name: string;
  profileImage?: string;
  isVerified?: boolean; // NGOs only
}

// The other participant, as shown in the chat's profile panel. Contact
// details are only included while the two share at least one donation.
export interface ParticipantProfile extends ChatParticipant {
  email?: string;
  phoneNumber?: string; // donors only
  address?: string;
  contactPerson?: string; // NGOs only
  impactDescription?: string; // NGOs only
  yearEstablished?: string; // NGOs only
  memberSince?: string;
}

// A donation shared by exactly this donor and this NGO
export interface SharedDonation {
  _id: string;
  title: string;
  photo?: string;
  category: string;
  quantity: number;
  unit: string;
  status: "Claimed" | "PickedUp" | "Completed";
  pickupAddress: string;
  claimedAt: string | null;
  updatedAt: string;
}

export interface ConversationProfile {
  participant: ParticipantProfile;
  donations: SharedDonation[]; // newest claim first
  counts: { claimed: number; pickedUp: number; completed: number };
}

export interface ConversationSummary {
  _id: string;
  status: ConversationStatus;
  canSend: boolean;
  participant: ChatParticipant;
  lastMessage: string | null;
  lastMessageAt: string | null;
  lastMessageFromMe: boolean;
  lastMessageCall: CallLog | null; // the latest message is a call log
  lastMessageAttachment: MediaAttachment | null; // the latest message is media
  unreadCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface ChatMessage {
  _id: string;
  conversationId: string;
  senderId: string;
  senderRole: ChatRole;
  type: MessageType;
  message: string;
  call?: CallLog; // set when type is "call"
  attachment?: MediaAttachment; // set when type is "image" or "video"
  clientMessageId?: string;
  readBy: string[];
  createdAt: string;
}

export interface MessagePage {
  messages: ChatMessage[]; // chronological (oldest first)
  hasMore: boolean;
  nextCursor: string | null; // pass as ?before= to load older messages
}

// ── Socket.IO event payloads
export interface MessageNewEvent {
  conversationId: string;
  message: ChatMessage;
}

export interface MessageReadEvent {
  conversationId: string;
  readerId: string;
  readAt: string;
  // The reader deleted the chat at this time; earlier messages stay unread
  since: string | null;
}

export interface ConversationHiddenEvent {
  conversationId: string;
}

export interface UnreadCountEvent {
  total: number;
}

export interface ChatErrorEvent {
  code: string;
  message: string;
}

export type SocketAck<T> =
  | { ok: true; data: T }
  | { ok: false; error: string; status: number };
