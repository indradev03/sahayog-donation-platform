import mongoose, { Schema, Document } from "mongoose";

export type MessageSenderRole = "donor" | "ngo";

export interface IMessage extends Document {
  conversationId: mongoose.Types.ObjectId;
  senderId: mongoose.Types.ObjectId;
  senderRole: MessageSenderRole;
  message: string;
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
    message: {
      type: String,
      required: true,
      trim: true,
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
