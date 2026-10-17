import mongoose, { Schema, Document } from "mongoose";
import type { CallLog, MediaAttachment } from "./message.model";

export type ConversationStatus = "active" | "completed" | "closed";

export type ConversationClosedReason =
  | "released"
  | "reassigned"
  | "donation_deleted"
  | "account_deleted";

/**
 * One conversation per donor ↔ NGO pair, like a direct message thread. Every
 * donation the NGO claims from that donor is coordinated in the same thread;
 * donationId points at the donation it is currently about. The status follows
 * the pair's donations: active while any claim is in progress, completed when
 * only completed ones remain, closed when none are left (released/deleted).
 */
export interface IConversation extends Document {
  // The donation the conversation is currently about
  donationId: mongoose.Types.ObjectId;
  donorId: mongoose.Types.ObjectId;
  ngoId: mongoose.Types.ObjectId;
  // Donation.claimedAt of that donation's claim
  claimedAt?: Date | null;
  // Kept so the conversation still has a name if the donation is deleted
  donationTitle: string;
  status: ConversationStatus;
  closedReason?: ConversationClosedReason;
  closedAt?: Date;
  lastMessage?: string;
  lastMessageAt?: Date;
  lastMessageSenderId?: mongoose.Types.ObjectId;
  // Set when the latest message is a call log, so each side can describe it
  // from their own point of view ("Missed call" vs "No answer")
  lastMessageCall?: CallLog | null;
  // Set when the latest message is media (image/video)
  lastMessageAttachment?: MediaAttachment | null;
  // Sort key for the inbox: creation time, then the latest message time
  lastActivityAt: Date;
  // Participants who removed ("deleted") this chat from their own list.
  // Per user only — the other participant and all messages are unaffected.
  // Cleared when a new message is sent so the chat reappears for both.
  hiddenFor: mongoose.Types.ObjectId[];
  // When each participant last deleted the chat. That participant only sees
  // messages sent after this point; the other participant's view is unchanged.
  donorClearedAt?: Date | null;
  ngoClearedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const ConversationSchema = new Schema<IConversation>(
  {
    donationId: {
      type: Schema.Types.ObjectId,
      ref: "Donation",
      required: true,
    },
    donorId: {
      type: Schema.Types.ObjectId,
      ref: "Donor",
      required: true,
    },
    ngoId: {
      type: Schema.Types.ObjectId,
      ref: "NGO",
      required: true,
    },
    claimedAt: {
      type: Date,
      default: null,
    },
    donationTitle: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ["active", "completed", "closed"],
      default: "active",
    },
    closedReason: {
      type: String,
      enum: ["released", "reassigned", "donation_deleted", "account_deleted"],
    },
    closedAt: {
      type: Date,
    },
    lastMessage: {
      type: String,
    },
    lastMessageAt: {
      type: Date,
    },
    lastMessageSenderId: {
      type: Schema.Types.ObjectId,
    },
    lastMessageCall: {
      type: new Schema<CallLog>(
        {
          media: { type: String, enum: ["audio", "video"] },
          outcome: { type: String, enum: ["completed", "missed", "declined"] },
          durationSec: { type: Number, default: 0 },
        },
        { _id: false },
      ),
      default: null,
    },
    lastMessageAttachment: {
      type: new Schema<MediaAttachment>(
        {
          url: { type: String },
          fileType: { type: String, enum: ["image", "video"] },
          mimeType: { type: String },
          sizeBytes: { type: Number },
          width: { type: Number },
          height: { type: Number },
          durationSec: { type: Number },
          publicId: { type: String },
        },
        { _id: false },
      ),
      default: null,
    },
    lastActivityAt: {
      type: Date,
      default: Date.now,
    },
    hiddenFor: [
      {
        type: Schema.Types.ObjectId,
      },
    ],
    donorClearedAt: {
      type: Date,
      default: null,
    },
    ngoClearedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
);

// One conversation per donor ↔ NGO pair — repeated or concurrent setup
// upserts onto this key instead of creating duplicates
ConversationSchema.index({ donorId: 1, ngoId: 1 }, { unique: true });

// Conversations currently about a donation (workflow sync)
ConversationSchema.index({ donationId: 1 });

// Inbox listing for each side
ConversationSchema.index({ donorId: 1, lastActivityAt: -1 });
ConversationSchema.index({ ngoId: 1, lastActivityAt: -1 });

export default mongoose.model<IConversation>("Conversation", ConversationSchema);
