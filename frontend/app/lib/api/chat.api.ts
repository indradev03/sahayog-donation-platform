import axiosInstance from "./axios-instance";
import { API } from "./endpoints";

// ── Types (mirror backend/src/types/chat.type.ts)

export type ChatRole = "donor" | "ngo";

export type ConversationStatus = "active" | "completed" | "closed";

export type ChatParticipant = {
  _id: string | null; // null when the account was deleted
  role: ChatRole;
  name: string;
  profileImage?: string;
  isVerified?: boolean;
};

// The other participant as shown in the profile panel. Contact details are
// only sent while the two share at least one donation.
export type ParticipantProfile = ChatParticipant & {
  email?: string;
  phoneNumber?: string; // donors only
  address?: string;
  contactPerson?: string; // NGOs only
  impactDescription?: string; // NGOs only
  yearEstablished?: string; // NGOs only
  memberSince?: string;
};

export type SharedDonationStatus = "Claimed" | "PickedUp" | "Completed";

// A donation shared by exactly this donor and this NGO
export type SharedDonation = {
  _id: string;
  title: string;
  photo?: string;
  category: string;
  quantity: number;
  unit: string;
  status: SharedDonationStatus;
  pickupAddress: string;
  claimedAt: string | null;
  updatedAt: string;
};

export type ConversationProfile = {
  participant: ParticipantProfile;
  donations: SharedDonation[]; // newest claim first
  counts: { claimed: number; pickedUp: number; completed: number };
};

// A call shown in the chat history; the sender is whoever placed it
export type CallLog = {
  media: "audio" | "video";
  outcome: "completed" | "missed" | "declined";
  durationSec: number;
};

// Media attachment for image/video messages
export type MediaAttachment = {
  url: string;
  fileType: "image" | "video";
  mimeType: string;
  sizeBytes: number;
  width?: number;
  height?: number;
  durationSec?: number;
  publicId?: string;
};

export type Conversation = {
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
};

export type ChatMessage = {
  _id: string;
  conversationId: string;
  senderId: string;
  senderRole: ChatRole;
  type?: "text" | "call" | "image" | "video";
  message: string;
  call?: CallLog; // set when type is "call"
  attachment?: MediaAttachment; // set when type is "image" or "video"
  clientMessageId?: string;
  readBy: string[];
  createdAt: string;
};

export type MessagePage = {
  messages: ChatMessage[]; // oldest first
  hasMore: boolean;
  nextCursor: string | null;
};

// ── Socket.IO payloads
export type MessageNewEvent = { conversationId: string; message: ChatMessage };
export type MessageReadEvent = {
  conversationId: string;
  readerId: string;
  readAt: string;
  // The reader deleted the chat at this time; earlier messages stay unread
  since: string | null;
};
export type UnreadCountEvent = { total: number };
export type ConversationHiddenEvent = { conversationId: string };
export type ChatErrorEvent = { code: string; message: string };
export type SocketAck<T> =
  | { ok: true; data: T }
  | { ok: false; error: string; status: number };

type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
  meta?: {
    page: number;
    limit: number;
    total: number;
    totalPages?: number;
    hasNextPage?: boolean;
  };
};

// Longest message the backend accepts (CHAT_MESSAGE_MAX_LENGTH)
export const CHAT_MESSAGE_MAX_LENGTH = 2000;

// ── GET CONVERSATIONS
export const getConversationsApi = async (
  page = 1,
  limit = 50,
): Promise<ApiResponse<Conversation[]>> => {
  const res = await axiosInstance.get(API.CHAT.CONVERSATIONS, {
    params: { page, limit },
  });
  return res.data;
};

// ── GET CONVERSATION
export const getConversationApi = async (
  id: string,
): Promise<ApiResponse<Conversation>> => {
  const res = await axiosInstance.get(API.CHAT.CONVERSATION(id));
  return res.data;
};

// ── GET CONVERSATION FOR A CLAIMED DONATION
export const getConversationForDonationApi = async (
  donationId: string,
): Promise<ApiResponse<Conversation>> => {
  const res = await axiosInstance.get(API.CHAT.FOR_DONATION(donationId));
  return res.data;
};

// ── GET MESSAGES (pass the previous page's nextCursor as `before`)
export const getMessagesApi = async (
  id: string,
  before?: string,
  limit = 30,
): Promise<ApiResponse<MessagePage>> => {
  const res = await axiosInstance.get(API.CHAT.MESSAGES(id), {
    params: { limit, ...(before ? { before } : {}) },
  });
  return res.data;
};

// ── SEND MESSAGE (REST fallback when the socket is offline)
export const sendMessageApi = async (
  id: string,
  message: string,
  clientMessageId: string,
): Promise<ApiResponse<ChatMessage>> => {
  const res = await axiosInstance.post(API.CHAT.MESSAGES(id), {
    message,
    clientMessageId,
  });
  return res.data;
};

// ── PARTICIPANT PROFILE (+ donations shared with them)
export const getConversationProfileApi = async (
  id: string,
): Promise<ApiResponse<ConversationProfile>> => {
  const res = await axiosInstance.get(API.CHAT.PROFILE(id));
  return res.data;
};

// ── MARK AS READ
export const markConversationReadApi = async (
  id: string,
): Promise<ApiResponse<{ markedCount: number; unreadTotal: number }>> => {
  const res = await axiosInstance.put(API.CHAT.MARK_READ(id));
  return res.data;
};

// ── DELETE CHAT (hides it from my list only; the other participant keeps it)
export const hideConversationApi = async (
  id: string,
): Promise<ApiResponse<{ conversationId: string; unreadTotal: number }>> => {
  const res = await axiosInstance.delete(API.CHAT.CONVERSATION(id));
  return res.data;
};

// ── UNREAD COUNT
export const getChatUnreadCountApi = async (): Promise<
  ApiResponse<{ count: number }>
> => {
  const res = await axiosInstance.get(API.CHAT.UNREAD_COUNT);
  return res.data;
};

// ── UPLOAD MEDIA (image or video for chat message)
export const uploadChatMediaApi = async (
  conversationId: string,
  file: File,
): Promise<ApiResponse<MediaAttachment>> => {
  const formData = new FormData();
  formData.append("media", file);

  const res = await axiosInstance.post(
    API.CHAT.CONVERSATION(conversationId) + "/media",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    },
  );
  return res.data;
};
