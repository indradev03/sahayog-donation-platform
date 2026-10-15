import mongoose from "mongoose";
import Conversation, {
  IConversation,
  ConversationClosedReason,
  ConversationStatus,
} from "../models/conversation.model";
import Message, { IMessage, MessageSenderRole } from "../models/message.model";

const toObjectId = (id: string | mongoose.Types.ObjectId) =>
  typeof id === "string" ? new mongoose.Types.ObjectId(id) : id;

// Fields the inbox and chat header need from related documents
const DONATION_FIELDS = "title photos status category quantity unit";
const DONOR_FIELDS = "fullName profileImage";
const NGO_FIELDS = "organizationName profileImage isVerified";

export type ParticipantField = "donorId" | "ngoId";

// The user's conversations, minus any they have hidden from their list
const visibleTo = (field: ParticipantField, userId: string) => ({
  [field]: userId,
  hiddenFor: { $ne: toObjectId(userId) },
});

export const ConversationRepository = {
  // ── Find
  async findById(id: string): Promise<IConversation | null> {
    return await Conversation.findById(id);
  },

  async findByIdPopulated(id: string): Promise<IConversation | null> {
    return await Conversation.findById(id)
      .populate("donationId", DONATION_FIELDS)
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
      .populate("donationId", DONATION_FIELDS)
      .populate("donorId", DONOR_FIELDS)
      .populate("ngoId", NGO_FIELDS);
  },

  async countByParticipant(
    field: ParticipantField,
    userId: string,
  ): Promise<number> {
    return await Conversation.countDocuments(visibleTo(field, userId));
  },

  // Ids of the user's visible conversations (unread badge total)
  async findIdsByParticipant(
    field: ParticipantField,
    userId: string,
  ): Promise<mongoose.Types.ObjectId[]> {
    return await Conversation.find(visibleTo(field, userId)).distinct("_id");
  },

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

  // ── Claim → conversation
  // Idempotent: the (donation, ngo, claimedAt) key is unique, so repeated or
  // concurrent calls for the same claim all resolve to the same document.
  async upsertForClaim(data: {
    donationId: string;
    donorId: string;
    ngoId: string;
    claimedAt: Date | null;
    donationTitle: string;
    status: ConversationStatus;
  }): Promise<{ conversation: IConversation; created: boolean }> {
    const key = {
      donationId: toObjectId(data.donationId),
      ngoId: toObjectId(data.ngoId),
      claimedAt: data.claimedAt,
    };

    try {
      const result = await Conversation.findOneAndUpdate(
        key,
        {
          $setOnInsert: {
            ...key,
            donorId: toObjectId(data.donorId),
            donationTitle: data.donationTitle,
            status: data.status,
            lastActivityAt: new Date(),
          },
        },
        { upsert: true, new: true, includeResultMetadata: true },
      );
      return {
        conversation: result.value!,
        created: !result.lastErrorObject?.updatedExisting,
      };
    } catch (error: any) {
      // Lost an upsert race against an identical request — read the winner
      if (error?.code === 11000) {
        const existing = await Conversation.findOne(key);
        if (existing) return { conversation: existing, created: false };
      }
      throw error;
    }
  },

  // Close the donation's open conversations that belong to any other claim
  async closeOtherClaims(
    donationId: string,
    ngoId: string,
    claimedAt: Date | null,
    reason: ConversationClosedReason,
  ) {
    return await Conversation.updateMany(
      {
        donationId,
        status: { $ne: "closed" },
        $nor: [{ ngoId: toObjectId(ngoId), claimedAt }],
      },
      { $set: { status: "closed", closedReason: reason, closedAt: new Date() } },
    );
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

  async setStatus(
    id: string,
    status: ConversationStatus,
    closedReason?: ConversationClosedReason,
  ): Promise<IConversation | null> {
    const update: any =
      status === "closed"
        ? { $set: { status, closedReason, closedAt: new Date() } }
        : { $set: { status }, $unset: { closedReason: "", closedAt: "" } };

    return await Conversation.findByIdAndUpdate(id, update, { new: true });
  },

  // ── Per-user visibility
  async hideForUser(id: string, userId: string) {
    return await Conversation.updateOne(
      { _id: id },
      { $addToSet: { hiddenFor: toObjectId(userId) } },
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

  // Newest-first page strictly older than the cursor message
  async findPage(
    conversationId: string,
    limit: number,
    before?: { createdAt: Date; _id: mongoose.Types.ObjectId },
  ): Promise<IMessage[]> {
    const filter: any = { conversationId };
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

  async markConversationRead(conversationId: string, readerId: string) {
    const reader = toObjectId(readerId);
    return await Message.updateMany(
      { conversationId, senderId: { $ne: reader }, readBy: { $ne: reader } },
      { $addToSet: { readBy: reader } },
    );
  },

  async countUnread(
    conversationIds: mongoose.Types.ObjectId[],
    readerId: string,
  ): Promise<number> {
    if (conversationIds.length === 0) return 0;
    const reader = toObjectId(readerId);
    return await Message.countDocuments({
      conversationId: { $in: conversationIds },
      senderId: { $ne: reader },
      readBy: { $ne: reader },
    });
  },

  async countUnreadByConversation(
    conversationIds: mongoose.Types.ObjectId[],
    readerId: string,
  ): Promise<Map<string, number>> {
    const counts = new Map<string, number>();
    if (conversationIds.length === 0) return counts;

    const reader = toObjectId(readerId);
    const rows = await Message.aggregate<{ _id: mongoose.Types.ObjectId; count: number }>([
      {
        $match: {
          conversationId: { $in: conversationIds },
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
