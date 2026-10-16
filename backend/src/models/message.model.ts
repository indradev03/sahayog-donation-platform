import mongoose, { Schema, Document } from "mongoose";

export type MessageSenderRole = "donor" | "ngo";

export type MessageType = "text" | "call";
export type CallOutcome = "completed" | "missed" | "declined";

// A call shown in the chat history. The sender is whoever placed the call.
export interface CallLog {
  media: "audio" | "video";
  outcome: CallOutcome;
  durationSec: number; // 0 unless completed
}

export interface IMessage extends Document {
  conversationId: mongoose.Types.ObjectId;
  senderId: mongoose.Types.ObjectId;
  senderRole: MessageSenderRole;
  type: MessageType;
  // Plain-text summary for text-only views; call details are in `call`
  message: string;
  call?: CallLog;
  // Client-generated id used to make retries idempotent
  clientMessageId?: string;
  // Participants who have read the message (the sender is always included)
  readBy: mongoose.Types.ObjectId[];
  createdAt: Date;
}

const MessageSchema = new Schema<IMessage>(
  {
    conversationId: {
      type: Schema.Types.ObjectId,
      ref: "Conversation",
      required: true,
    },
    senderId: {
      type: Schema.Types.ObjectId,
      required: true,
    },
    senderRole: {
      type: String,
      enum: ["donor", "ngo"],
      required: true,
    },
    type: {
      type: String,
      enum: ["text", "call"],
      default: "text",
    },
    message: {
      type: String,
      required: true,
      trim: true,
    },
    call: {
      type: new Schema<CallLog>(
        {
          media: { type: String, enum: ["audio", "video"], required: true },
          outcome: {
            type: String,
            enum: ["completed", "missed", "declined"],
            required: true,
          },
          durationSec: { type: Number, default: 0, min: 0 },
        },
        { _id: false },
      ),
      default: undefined,
    },
    clientMessageId: {
      type: String,
    },
    readBy: [
      {
        type: Schema.Types.ObjectId,
      },
    ],
  },
  // Messages are immutable, so only the creation time is stored
  { timestamps: { createdAt: true, updatedAt: false } },
);

// History pagination (newest first, _id as tie-breaker)
MessageSchema.index({ conversationId: 1, createdAt: -1, _id: -1 });

// Unread counting
MessageSchema.index({ conversationId: 1, senderId: 1, readBy: 1 });

// A retried send with the same client id maps to the same message
MessageSchema.index(
  { senderId: 1, clientMessageId: 1 },
  {
    unique: true,
    partialFilterExpression: { clientMessageId: { $type: "string" } },
  },
);

export default mongoose.model<IMessage>("Message", MessageSchema);
