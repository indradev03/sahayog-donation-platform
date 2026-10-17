import mongoose from "mongoose";
import Conversation, {
  IConversation,
  ConversationClosedReason,
} from "../models/conversation.model";
import Message, {
  CallLog,
  MediaAttachment,
  IMessage,
  MessageSenderRole,
} from "../models/message.model";

const toObjectId = (id: string | mongoose.Types.ObjectId) =>
  typeof id === "string" ? new mongoose.Types.ObjectId(id) : id;

// Fields the inbox and chat header need from related documents
const DONOR_FIELDS = "fullName profileImage";
const NGO_FIELDS = "organizationName profileImage isVerified";

export type ParticipantField = "donorId" | "ngoId";

// Where each participant's "deleted chat" cutoff is stored
export const clearedAtField = (
  field: ParticipantField,
): "donorClearedAt" | "ngoClearedAt" =>
  field === "donorId" ? "donorClearedAt" : "ngoClearedAt";

// A conversation as one participant sees it: only messages after `after`
export interface MessageScope {
  conversationId: mongoose.Types.ObjectId;
  after?: Date | null;
}

// The user's conversations, minus any they have hidden from their list
const visibleTo = (field: ParticipantField, userId: string) => ({
  [field]: userId,
  hiddenFor: { $ne: toObjectId(userId) },
});

// Message filter covering each scope's conversation from its cutoff onwards
const scopeFilter = (scopes: MessageScope[]) => {
  const uncut = scopes.filter((s) => !s.after).map((s) => s.conversationId);
  const clauses: any[] = scopes
    .filter((s) => s.after)
    .map((s) => ({ conversationId: s.conversationId, createdAt: { $gt: s.after } }));
  if (uncut.length) clauses.push({ conversationId: { $in: uncut } });
  return clauses.length === 1 ? clauses[0] : { $or: clauses };
};

export const ConversationRepository = {
  // ── Find
  async findById(id: string): Promise<IConversation | null> {
    return await Conversation.findById(id);
  },

  async findByIdPopulated(id: string): Promise<IConversation | null> {
    return await Conversation.findById(id)
      .populate("donorId", DONOR_FIELDS)
      .populate("ngoId", NGO_FIELDS);
  },

  // Only returns the conversation when the user is one of its two participants
  async findForParticipant(
    id: string,
    field: ParticipantField,
    userId: string,
  ): Promise<IConversation | null> {
    return await Conversation.findOne({ _id: id, [field]: userId });
  },

  // Inbox listing: excludes conversations the user has hidden
  async findByParticipant(
    field: ParticipantField,
    userId: string,
    skip: number,
    limit: number,
  ): Promise<IConversation[]> {
    return await Conversation.find(visibleTo(field, userId))
      .sort({ lastActivityAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .populate("donorId", DONOR_FIELDS)
      .populate("ngoId", NGO_FIELDS);
  },

  async countByParticipant(
    field: ParticipantField,
    userId: string,
  ): Promise<number> {
    return await Conversation.countDocuments(visibleTo(field, userId));
  },

  // The user's visible conversations with their cutoffs (unread badge total)
  async findScopesByParticipant(
    field: ParticipantField,
    userId: string,
  ): Promise<MessageScope[]> {
    const cleared = clearedAtField(field);
    const rows = await Conversation.find(visibleTo(field, userId))
      .select(cleared)
      .lean();
    return rows.map((row: any) => ({
      conversationId: row._id,
      after: row[cleared] ?? null,
    }));
  },

  // Conversations currently about this donation
  async findByDonation(donationId: string): Promise<IConversation[]> {
    return await Conversation.find({ donationId });
  },

  async findLatestForDonationParticipant(
    donationId: string,
    field: ParticipantField,
    userId: string,
  ): Promise<IConversation | null> {
    return await Conversation.findOne({ donationId, [field]: userId }).sort({
      createdAt: -1,
    });
  },

  async findPair(
    donorId: string,
    ngoId: string,
  ): Promise<IConversation | null> {
    return await Conversation.findOne({
      donorId: toObjectId(donorId),
      ngoId: toObjectId(ngoId),
    });
  },

  // ── Donor ↔ NGO pair → conversation
  // Idempotent: (donorId, ngoId) is unique, so repeated or concurrent calls
  // for the same pair all resolve to the same document.
  async upsertPair(
    donorId: string,
    ngoId: string,
    set: Record<string, unknown>,
    unset: Record<string, ""> = {},
  ): Promise<IConversation> {
    const key = { donorId: toObjectId(donorId), ngoId: toObjectId(ngoId) };
    const update: any = {
      $set: set,
      $setOnInsert: { ...key, lastActivityAt: new Date() },
    };
    if (Object.keys(unset).length) update.$unset = unset;

    try {
      return (await Conversation.findOneAndUpdate(key, update, {
        upsert: true,
        new: true,
      }))!;
    } catch (error: any) {
      // Lost an upsert race against an identical request — apply to the winner
      if (error?.code === 11000) {
        delete update.$setOnInsert;
        const existing = await Conversation.findOneAndUpdate(key, update, {
          new: true,
        });
        if (existing) return existing;
      }
      throw error;
    }
  },

  async closeByNgo(ngoId: string, reason: ConversationClosedReason) {
    return await Conversation.updateMany(
      { ngoId, status: { $ne: "closed" } },
      { $set: { status: "closed", closedReason: reason, closedAt: new Date() } },
    );
  },

  async deleteByDonor(donorId: string) {
    const ids = await Conversation.find({ donorId }).distinct("_id");
    await Message.deleteMany({ conversationId: { $in: ids } });
    return await Conversation.deleteMany({ _id: { $in: ids } });
  },

  // ── Per-user visibility
  // "Delete chat": hides it from the user's list and clears their history up
  // to `at`. The other participant's fields are never touched.
  async clearForUser(
    id: string,
    field: ParticipantField,
    userId: string,
    at: Date,
  ) {
    return await Conversation.updateOne(
      { _id: id, [field]: userId },
      {
        $addToSet: { hiddenFor: toObjectId(userId) },
        $set: { [clearedAtField(field)]: at },
      },
    );
  },

  async unhideForUser(id: string, userId: string) {
    return await Conversation.updateOne(
      { _id: id },
      { $pull: { hiddenFor: toObjectId(userId) } },
    );
  },

  // A new message brings the chat back for both participants
  async unhideForAll(id: string) {
    return await Conversation.updateOne(
      { _id: id, "hiddenFor.0": { $exists: true } },
      { $set: { hiddenFor: [] } },
    );
  },

  // Only moves the preview forward, so out-of-order writes can't regress it
  async updateLastMessage(
    id: string,
    preview: string,
    at: Date,
    senderId: string,
    call: CallLog | null = null,
    attachment: MediaAttachment | null = null,
  ) {
    return await Conversation.updateOne(
      {
        _id: id,
        $or: [
          { lastMessageAt: { $exists: false } },
          { lastMessageAt: null },
          { lastMessageAt: { $lte: at } },
        ],
      },
      {
        $set: {
          lastMessage: preview,
          lastMessageAt: at,
          lastMessageSenderId: toObjectId(senderId),
          lastMessageCall: call,
          lastMessageAttachment: attachment,
          lastActivityAt: at,
        },
      },
    );
  },
};

export const MessageRepository = {
  async create(data: {
    conversationId: string;
    senderId: string;
    senderRole: MessageSenderRole;
    message: string;
    clientMessageId?: string;
  }): Promise<IMessage> {
    return await Message.create({
      ...data,
      type: "text",
      readBy: [toObjectId(data.senderId)],
    });
  },

  // A call log entry; readBy decides who still has it as unread
  async createCallLog(data: {
    conversationId: string;
    senderId: string;
    senderRole: MessageSenderRole;
    message: string;
    call: CallLog;
    readBy: string[];
  }): Promise<IMessage> {
    return await Message.create({
      ...data,
      type: "call",
      readBy: data.readBy.map(toObjectId),
    });
  },

  // A media message (image or video)
  async createMediaMessage(data: {
    conversationId: string;
    senderId: string;
    senderRole: MessageSenderRole;
    message: string;
    attachment: MediaAttachment;
    clientMessageId?: string;
  }): Promise<IMessage> {
    return await Message.create({
      conversationId: data.conversationId,
      senderId: data.senderId,
      senderRole: data.senderRole,
      type: data.attachment.fileType,
      message: data.message || "",
      attachment: data.attachment,
      clientMessageId: data.clientMessageId,
      readBy: [toObjectId(data.senderId)],
    });
  },

  async findByClientId(
    conversationId: string,
    senderId: string,
    clientMessageId: string,
  ): Promise<IMessage | null> {
    return await Message.findOne({ conversationId, senderId, clientMessageId });
  },

  // Newest-first page strictly older than the cursor message, limited to
  // messages after the reader's cutoff (if they deleted the chat)
  async findPage(
    conversationId: string,
    limit: number,
    before?: { createdAt: Date; _id: mongoose.Types.ObjectId },
    after?: Date | null,
  ): Promise<IMessage[]> {
    const filter: any = { conversationId };
    if (after) filter.createdAt = { $gt: after };
    if (before) {
      filter.$or = [
        { createdAt: { $lt: before.createdAt } },
        { createdAt: before.createdAt, _id: { $lt: before._id } },
      ];
    }

    return await Message.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .limit(limit);
  },

  async findInConversation(
    conversationId: string,
    messageId: string,
  ): Promise<IMessage | null> {
    return await Message.findOne({ _id: messageId, conversationId });
  },

  // Only messages after the reader's cutoff: anything they deleted stays
  // unread for the other participant instead of showing a false receipt
  async markConversationRead(
    conversationId: string,
    readerId: string,
    after?: Date | null,
  ) {
    const reader = toObjectId(readerId);
    const filter: any = {
      conversationId,
      senderId: { $ne: reader },
      readBy: { $ne: reader },
    };
    if (after) filter.createdAt = { $gt: after };
    return await Message.updateMany(filter, { $addToSet: { readBy: reader } });
  },

  async countUnread(scopes: MessageScope[], readerId: string): Promise<number> {
    if (scopes.length === 0) return 0;
    const reader = toObjectId(readerId);
    return await Message.countDocuments({
      ...scopeFilter(scopes),
      senderId: { $ne: reader },
      readBy: { $ne: reader },
    });
  },

  async countUnreadByConversation(
    scopes: MessageScope[],
    readerId: string,
  ): Promise<Map<string, number>> {
    const counts = new Map<string, number>();
    if (scopes.length === 0) return counts;

    const reader = toObjectId(readerId);
    const rows = await Message.aggregate<{ _id: mongoose.Types.ObjectId; count: number }>([
      {
        $match: {
          ...scopeFilter(scopes),
          senderId: { $ne: reader },
          readBy: { $ne: reader },
        },
      },
      { $group: { _id: "$conversationId", count: { $sum: 1 } } },
    ]);

    rows.forEach((row) => counts.set(row._id.toString(), row.count));
    return counts;
  },
};
