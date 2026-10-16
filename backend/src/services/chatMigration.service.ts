import mongoose from "mongoose";
import Conversation, { IConversation } from "../models/conversation.model";
import Message from "../models/message.model";
import { chatService } from "./chat.service";

const latest = (dates: (Date | null | undefined)[]): Date | null =>
  dates
    .filter((d): d is Date => !!d)
    .sort((a, b) => new Date(b).getTime() - new Date(a).getTime())[0] ?? null;

/**
 * Conversations used to be one per claim, so a donor and an NGO could have
 * several. They are now one per donor ↔ NGO pair: this merges each pair's
 * conversations into its most recent one (moving every message across) and
 * replaces the old per-claim indexes. Safe to run on every startup.
 */
export const migrateConversationsToPairs = async () => {
  const groups = await Conversation.aggregate<{
    _id: { donorId: mongoose.Types.ObjectId; ngoId: mongoose.Types.ObjectId };
    ids: mongoose.Types.ObjectId[];
  }>([
    {
      $group: {
        _id: { donorId: "$donorId", ngoId: "$ngoId" },
        ids: { $push: "$_id" },
        count: { $sum: 1 },
      },
    },
    { $match: { count: { $gt: 1 } } },
  ]);

  for (const group of groups) {
    const docs: IConversation[] = await Conversation.find({
      _id: { $in: group.ids },
    }).sort({ lastActivityAt: -1, _id: -1 });
    const [keep, ...rest] = docs;
    const restIds = rest.map((d) => d._id);

    await Message.updateMany(
      { conversationId: { $in: restIds } },
      { $set: { conversationId: keep._id } },
    );

    // Hidden only for users who had deleted every one of the merged chats
    const hiddenFor = keep.hiddenFor.filter((id) =>
      rest.every((d) => d.hiddenFor.some((h) => h.equals(id))),
    );
    const lastMessageDoc = docs
      .filter((d) => d.lastMessageAt)
      .sort(
        (a, b) =>
          new Date(b.lastMessageAt!).getTime() -
          new Date(a.lastMessageAt!).getTime(),
      )[0];

    await Conversation.deleteMany({ _id: { $in: restIds } });
    await Conversation.updateOne(
      { _id: keep._id },
      {
        $set: {
          hiddenFor,
          donorClearedAt: latest(docs.map((d) => d.donorClearedAt)),
          ngoClearedAt: latest(docs.map((d) => d.ngoClearedAt)),
          lastActivityAt: latest(docs.map((d) => d.lastActivityAt)),
          ...(lastMessageDoc && {
            lastMessage: lastMessageDoc.lastMessage,
            lastMessageAt: lastMessageDoc.lastMessageAt,
            lastMessageSenderId: lastMessageDoc.lastMessageSenderId,
          }),
        },
      },
    );
  }

  // Drops the old per-claim unique indexes and builds the pair index
  await Conversation.syncIndexes();

  // Point each merged conversation at the right donation and status
  for (const group of groups) {
    await chatService.refreshPair(
      group._id.donorId.toString(),
      group._id.ngoId.toString(),
    );
  }

  if (groups.length) {
    console.log(`Merged chat conversations for ${groups.length} donor/NGO pair(s)`);
  }
};
