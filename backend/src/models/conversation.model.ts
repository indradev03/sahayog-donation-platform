import mongoose, { Schema, Document } from "mongoose";

export type ConversationStatus = "active" | "completed" | "closed";

export type ConversationClosedReason =
  | "released"
  | "reassigned"
  | "donation_deleted"
  | "account_deleted";

/**
 * One conversation per claim: the donor of a donation and the NGO that
 * claimed it. A release closes it; a later claim (by any NGO) opens a new one,
 * so older history is never mixed with a new pairing.
 */
export interface IConversation extends Document {
  donationId: mongoose.Types.ObjectId;
  donorId: mongoose.Types.ObjectId;
  ngoId: mongoose.Types.ObjectId;
  // Donation.claimedAt of the claim this conversation belongs to
  claimedAt?: Date | null;
  // Kept so the conversation still has a name if the donation is deleted
  donationTitle: string;
  status: ConversationStatus;
  closedReason?: ConversationClosedReason;
  closedAt?: Date;
  lastMessage?: string;
  lastMessageAt?: Date;
  lastMessageSenderId?: mongoose.Types.ObjectId;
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

// One conversation per claim — repeated or concurrent claim handling
// upserts onto this key instead of creating duplicates
ConversationSchema.index(
  { donationId: 1, ngoId: 1, claimedAt: 1 },
  { unique: true },
);

// A donation never has more than one open (active) conversation
ConversationSchema.index(
  { donationId: 1 },
  { unique: true, partialFilterExpression: { status: "active" } },
);

// Inbox listing for each side
ConversationSchema.index({ donorId: 1, lastActivityAt: -1 });
ConversationSchema.index({ ngoId: 1, lastActivityAt: -1 });

export default mongoose.model<IConversation>("Conversation", ConversationSchema);
