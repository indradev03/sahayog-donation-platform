import type { ConversationStatus } from "../models/conversation.model";
import type { MessageSenderRole } from "../models/message.model";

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

export interface ConversationDonation {
  _id: string | null; // null when the donation has been deleted
  title: string;
  photo?: string;
  status?: "Available" | "Claimed" | "PickedUp" | "Completed";
  category?: string;
  quantity?: number;
  unit?: string;
}

export interface ConversationSummary {
  _id: string;
  status: ConversationStatus;
  canSend: boolean;
  donation: ConversationDonation;
  participant: ChatParticipant;
  lastMessage: string | null;
  lastMessageAt: string | null;
  lastMessageFromMe: boolean;
  unreadCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface ChatMessage {
  _id: string;
  conversationId: string;
  senderId: string;
  senderRole: ChatRole;
  message: string;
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
