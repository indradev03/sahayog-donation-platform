import mongoose from "mongoose";
import Donation, { IDonation } from "../models/donation.model";
import Donor from "../models/donor.model";
import NGO from "../models/ngo.model";
import {
  IConversation,
  ConversationClosedReason,
  ConversationStatus,
} from "../models/conversation.model";
import { CallLog, MediaAttachment, IMessage } from "../models/message.model";
import {
  clearedAtField,
  ConversationRepository,
  MessageRepository,
  MessageScope,
  ParticipantField,
} from "../repositories/chat.repository";
import { HttpException } from "../exceptions/http-exception";
import { SendMessageDTO } from "../dtos/chat.dto";
import { SocketEmitter } from "../socket/socket.emitter";
import { SlidingWindowRateLimiter } from "../utils/rate-limiter";
import { PaginationMeta } from "../utils/api-response";
import {
  CHAT_ALLOW_MESSAGES_AFTER_COMPLETION,
  CHAT_RATE_LIMIT_MAX,
  CHAT_RATE_LIMIT_WINDOW_MS,
} from "../config/constant";
import {
  ChatActor,
  ChatMessage,
  ConversationProfile,
  ConversationSummary,
  MessagePage,
  SharedDonation,
} from "../types/chat.type";
import { isCloudinaryUrl, deleteFromCloudinary } from "../config/cloudinary";

// Shared by REST and Socket.IO sends, keyed by user id
export const messageRateLimiter = new SlidingWindowRateLimiter(
  CHAT_RATE_LIMIT_MAX,
  CHAT_RATE_LIMIT_WINDOW_MS,
);

const PREVIEW_LENGTH = 140;

// ── Helpers

const isObjectId = (id: unknown): id is string =>
  typeof id === "string" && mongoose.Types.ObjectId.isValid(id) && /^[a-f0-9]{24}$/i.test(id);

// Id of a ref field whether or not it has been populated
const refId = (value: any): string | null => {
  if (!value) return null;
  if (value instanceof mongoose.Types.ObjectId) return value.toString();
  if (value._id) return value._id.toString();
  return value.toString();
};

const participantField = (actor: ChatActor): ParticipantField =>
  actor.role === "donor" ? "donorId" : "ngoId";

// When this user last deleted the chat; they only see messages after it
const clearedAtFor = (
  conversation: IConversation,
  actor: ChatActor,
): Date | null => conversation[clearedAtField(participantField(actor))] ?? null;

const scopeFor = (
  conversation: IConversation,
  actor: ChatActor,
): MessageScope => ({
  conversationId: conversation._id as mongoose.Types.ObjectId,
  after: clearedAtFor(conversation, actor),
});

// Conversation status implied by the donation's workflow status
const statusForDonation = (
  status?: IDonation["status"],
): ConversationStatus | null => {
  if (status === "Claimed" || status === "PickedUp") return "active";
  if (status === "Completed") return "completed";
  return null;
};

export const canSendIn = (status: ConversationStatus) =>
  status === "active" ||
  (status === "completed" && CHAT_ALLOW_MESSAGES_AFTER_COMPLETION);

// Donations that tie a donor and an NGO together in chat
const LINKED_STATUSES: IDonation["status"][] = ["Claimed", "PickedUp", "Completed"];

const closedReasonFor = (
  donation: Pick<IDonation, "status"> | null,
): ConversationClosedReason =>
  !donation
    ? "donation_deleted"
    : donation.status === "Available"
      ? "released"
      : "reassigned";

export const toChatActor = (user?: { id: string; role: string }): ChatActor => {
  if (!user || (user.role !== "donor" && user.role !== "ngo")) {
    throw new HttpException(403, "Chat is only available to donors and NGOs");
  }
  return { id: user.id, role: user.role };
};

const formatDuration = (seconds: number) => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
};

// Plain-text call summary (clients localise it from `call` instead)
const callPreview = ({ media, outcome, durationSec }: CallLog) => {
  const kind = media === "video" ? "video call" : "voice call";
  if (outcome === "missed") return `Missed ${kind}`;
  if (outcome === "declined") return `Declined ${kind}`;
  return `${kind.charAt(0).toUpperCase()}${kind.slice(1)} · ${formatDuration(durationSec)}`;
};

export const toChatMessage = (doc: IMessage): ChatMessage => ({
  _id: doc._id.toString(),
  conversationId: doc.conversationId.toString(),
  senderId: doc.senderId.toString(),
  senderRole: doc.senderRole,
  type: doc.type || "text",
  message: doc.message,
  ...(doc.call && {
    call: {
      media: doc.call.media,
      outcome: doc.call.outcome,
      durationSec: doc.call.durationSec || 0,
    },
  }),
  ...(doc.attachment && {
    attachment: {
      url: doc.attachment.url,
      fileType: doc.attachment.fileType,
      mimeType: doc.attachment.mimeType,
      sizeBytes: doc.attachment.sizeBytes,
      width: doc.attachment.width,
      height: doc.attachment.height,
      durationSec: doc.attachment.durationSec,
      publicId: doc.attachment.publicId,
    },
  }),
  clientMessageId: doc.clientMessageId,
  readBy: (doc.readBy || []).map((id) => id.toString()),
  createdAt: new Date(doc.createdAt).toISOString(),
});

export class ChatService {
  // ── SUMMARY (one user's view of a populated conversation)
  buildSummary(
    conversation: IConversation,
    actor: ChatActor,
    unreadCount: number,
  ): ConversationSummary {
    const donor: any = conversation.donorId;
    const ngo: any = conversation.ngoId;

    const participant =
      actor.role === "donor"
        ? {
            _id: ngo?._id ? ngo._id.toString() : null,
            role: "ngo" as const,
            name: ngo?.organizationName || "Deleted organization",
            profileImage: ngo?.profileImage || undefined,
            isVerified: !!ngo?.isVerified,
          }
        : {
            _id: donor?._id ? donor._id.toString() : null,
            role: "donor" as const,
            name: donor?.fullName || "Deleted user",
            profileImage: donor?.profileImage || undefined,
          };

    // A preview from before this user deleted the chat is not theirs to see
    const clearedAt = clearedAtFor(conversation, actor);
    const hasVisibleLast =
      !!conversation.lastMessageAt &&
      (!clearedAt ||
        new Date(conversation.lastMessageAt).getTime() > clearedAt.getTime());

    return {
      _id: conversation._id.toString(),
      status: conversation.status,
      canSend: canSendIn(conversation.status),
      participant,
      lastMessage: hasVisibleLast ? (conversation.lastMessage ?? null) : null,
      lastMessageAt: hasVisibleLast
        ? new Date(conversation.lastMessageAt!).toISOString()
        : null,
      lastMessageFromMe:
        hasVisibleLast &&
        !!conversation.lastMessageSenderId &&
        conversation.lastMessageSenderId.toString() === actor.id,
      lastMessageCall:
        hasVisibleLast && conversation.lastMessageCall?.outcome
          ? {
              media: conversation.lastMessageCall.media,
              outcome: conversation.lastMessageCall.outcome,
              durationSec: conversation.lastMessageCall.durationSec || 0,
            }
          : null,
      lastMessageAttachment:
        hasVisibleLast && conversation.lastMessageAttachment?.url
          ? {
              url: conversation.lastMessageAttachment.url,
              fileType: conversation.lastMessageAttachment.fileType,
              mimeType: conversation.lastMessageAttachment.mimeType,
              sizeBytes: conversation.lastMessageAttachment.sizeBytes,
              width: conversation.lastMessageAttachment.width,
              height: conversation.lastMessageAttachment.height,
              durationSec: conversation.lastMessageAttachment.durationSec,
              publicId: conversation.lastMessageAttachment.publicId,
            }
          : null,
      unreadCount,
      createdAt: new Date(conversation.createdAt).toISOString(),
      updatedAt: new Date(conversation.updatedAt).toISOString(),
    };
  }

  // ── ACCESS CHECK — 404 for both "missing" and "not yours" so ids can't be probed
  async getConversationForActor(
    actor: ChatActor,
    conversationId: string,
  ): Promise<IConversation> {
    if (!isObjectId(conversationId)) {
      throw new HttpException(404, "Conversation not found");
    }

    const conversation = await ConversationRepository.findForParticipant(
      conversationId,
      participantField(actor),
      actor.id,
    );

    if (!conversation) {
      throw new HttpException(404, "Conversation not found");
    }

    return conversation;
  }

  // ── DONOR ↔ NGO PAIR → CONVERSATION
  // Re-derives the pair's single conversation from their donations: which
  // donation it is about (the latest in-progress claim, else the latest
  // completed one) and whether it accepts messages. Creates the conversation
  // when the pair has a donation to talk about and none exists yet.
  async refreshPair(
    donorId: string,
    ngoId: string,
    closedReason: ConversationClosedReason = "released",
  ): Promise<{ conversation: IConversation; changed: boolean } | null> {
    const [donations, existing] = await Promise.all([
      Donation.find({
        donorId,
        claimedByNgoId: ngoId,
        status: { $in: LINKED_STATUSES },
      })
        .select("title status claimedAt")
        .sort({ claimedAt: -1, _id: -1 }),
      ConversationRepository.findPair(donorId, ngoId),
    ]);

    const focus =
      donations.find((d) => statusForDonation(d.status) === "active") ||
      donations[0] ||
      null;
    const status: ConversationStatus = focus
      ? statusForDonation(focus.status)!
      : "closed";

    // Nothing to talk about and no history to keep
    if (!existing && !focus) return null;

    const sameFocus =
      !focus || existing?.donationId?.toString() === focus._id.toString();
    if (existing && existing.status === status && sameFocus) {
      return { conversation: existing, changed: false };
    }

    const set: Record<string, unknown> = { status };
    const unset: Record<string, ""> = {};
    if (focus) {
      set.donationId = focus._id;
      set.donationTitle = focus.title;
      set.claimedAt = focus.claimedAt ?? null;
    }
    if (status === "closed") {
      set.closedReason = closedReason;
      set.closedAt = new Date();
    } else {
      unset.closedReason = "";
      unset.closedAt = "";
    }

    const conversation = await ConversationRepository.upsertPair(
      donorId,
      ngoId,
      set,
      unset,
    );
    return { conversation, changed: true };
  }

  // ── CLAIM → CONVERSATION
  // Called once the claim is persisted. The NGO's existing conversation with
  // this donor (if any) is reused and moved onto the new donation. Safe to
  // call repeatedly: it always resolves to the same conversation.
  async openConversationForClaim(donation: IDonation) {
    const donorId = refId(donation.donorId);
    const ngoId = refId(donation.claimedByNgoId);

    if (!donorId || !ngoId || !statusForDonation(donation.status)) return null;

    const result = await this.refreshPair(donorId, ngoId);
    if (!result) return null;

    if (result.changed) {
      await this.notifyConversationChanged(result.conversation._id.toString());
    }

    // An earlier claimant's conversation may still point at this donation
    await this.syncDonationConversations(donation._id.toString(), {
      skipConversationId: result.conversation._id.toString(),
    });

    return result.conversation;
  }

  // ── DONATION WORKFLOW → CONVERSATION STATUS
  // Re-derives every conversation about this donation after a release,
  // pickup, completion or deletion. A pair with another claim in progress
  // stays open and moves onto that donation.
  async syncDonationConversations(
    donationId: string,
    options: { skipConversationId?: string } = {},
  ) {
    const [donation, conversations] = await Promise.all([
      Donation.findById(donationId).select("status donorId claimedByNgoId"),
      ConversationRepository.findByDonation(donationId),
    ]);

    const pairs = new Map<string, [string, string]>();
    for (const conversation of conversations) {
      if (conversation._id.toString() === options.skipConversationId) continue;
      const donorId = conversation.donorId.toString();
      const ngoId = conversation.ngoId.toString();
      pairs.set(`${donorId}:${ngoId}`, [donorId, ngoId]);
    }

    // The current claimant's pair, in case its conversation is elsewhere
    const claimantDonor = refId(donation?.donorId);
    const claimantNgo = refId(donation?.claimedByNgoId);
    if (
      !options.skipConversationId &&
      claimantDonor &&
      claimantNgo &&
      statusForDonation(donation!.status)
    ) {
      pairs.set(`${claimantDonor}:${claimantNgo}`, [claimantDonor, claimantNgo]);
    }

    for (const [donorId, ngoId] of pairs.values()) {
      const result = await this.refreshPair(
        donorId,
        ngoId,
        closedReasonFor(donation),
      );
      // Donation status shows in the chat header, so notify even if the
      // conversation itself did not change (e.g. Claimed → PickedUp)
      if (result) {
        await this.notifyConversationChanged(result.conversation._id.toString());
      }
    }
  }

  // ── PUSH conversation:updated + unread:count to both participants
  async notifyConversationChanged(conversationId: string) {
    try {
      const conversation =
        await ConversationRepository.findByIdPopulated(conversationId);
      if (!conversation) return;

      const actors: ChatActor[] = [];
      const donorId = refId(conversation.donorId);
      const ngoId = refId(conversation.ngoId);
      if (donorId) actors.push({ id: donorId, role: "donor" });
      if (ngoId) actors.push({ id: ngoId, role: "ngo" });

      const hiddenFor = new Set(
        (conversation.hiddenFor || []).map((id) => id.toString()),
      );

      for (const actor of actors) {
        // A user who hid this chat keeps it out of their inbox; only their
        // badge total is refreshed. A new message un-hides it before this runs.
        if (hiddenFor.has(actor.id)) {
          SocketEmitter.toUser(actor.id, "unread:count", {
            total: await this.getUnreadTotal(actor),
          });
          continue;
        }

        const [unreadMap, total] = await Promise.all([
          MessageRepository.countUnreadByConversation(
            [scopeFor(conversation, actor)],
            actor.id,
          ),
          this.getUnreadTotal(actor),
        ]);

        SocketEmitter.toUser(
          actor.id,
          "conversation:updated",
          this.buildSummary(
            conversation,
            actor,
            unreadMap.get(conversationId) || 0,
          ),
        );
        SocketEmitter.toUser(actor.id, "unread:count", { total });
      }
    } catch (error) {
      // Real-time push is best effort — persisted data is already correct
      console.error("Failed to push conversation update:", error);
    }
  }

  // ── SEND GUARD: checks the conversation against the live donation records
  private async assertCanSend(conversation: IConversation) {
    // Repairs a conversation that fell out of sync (e.g. a missed hook)
    const result = await this.refreshPair(
      conversation.donorId.toString(),
      conversation.ngoId.toString(),
    );
    if (result?.changed) {
      await this.notifyConversationChanged(result.conversation._id.toString());
    }

    const status = result?.conversation.status ?? conversation.status;
    if (!canSendIn(status)) {
      throw new HttpException(
        403,
        status === "completed"
          ? "This donation is completed and the conversation is now read-only"
          : "This conversation is closed and no longer accepts messages",
      );
    }
  }

  // ── SEND MESSAGE (single creation path for REST and Socket.IO)
  async sendMessage(
    actor: ChatActor,
    conversationId: string,
    input: unknown,
  ): Promise<{ message: ChatMessage; duplicate: boolean }> {
    const parsed = SendMessageDTO.safeParse(input);
    if (!parsed.success) {
      throw new HttpException(
        400,
        parsed.error.issues.map((e) => e.message).join(", "),
      );
    }
    const { message: text, clientMessageId, type, attachment } = parsed.data;

    const conversation = await this.getConversationForActor(
      actor,
      conversationId,
    );

    // A retry of an already-saved message returns the original
    if (clientMessageId) {
      const existing = await MessageRepository.findByClientId(
        conversationId,
        actor.id,
        clientMessageId,
      );
      if (existing) {
        return { message: toChatMessage(existing), duplicate: true };
      }
    }

    await this.assertCanSend(conversation);

    if (!messageRateLimiter.tryConsume(actor.id)) {
      throw new HttpException(
        429,
        "You are sending messages too quickly. Please wait a moment.",
      );
    }

    let saved: IMessage;
    try {
      if (type === "image" || type === "video") {
        if (!attachment) {
          throw new HttpException(400, "Attachment is required for media messages");
        }
        saved = await MessageRepository.createMediaMessage({
          conversationId,
          senderId: actor.id,
          senderRole: actor.role,
          message: text || "",
          attachment,
          clientMessageId,
        });
      } else {
        saved = await MessageRepository.create({
          conversationId,
          senderId: actor.id,
          senderRole: actor.role,
          message: text || "",
          clientMessageId,
        });
      }
    } catch (error: any) {
      // Concurrent retry with the same client id won the insert
      if (error?.code === 11000 && clientMessageId) {
        const existing = await MessageRepository.findByClientId(
          conversationId,
          actor.id,
          clientMessageId,
        );
        if (existing) {
          return { message: toChatMessage(existing), duplicate: true };
        }
      }
      throw error;
    }

    // A new message brings a hidden chat back for both participants
    await ConversationRepository.unhideForAll(conversationId);

    const preview = text || (type === "image" ? "📷 Photo" : "🎥 Video");
    await ConversationRepository.updateLastMessage(
      conversationId,
      preview.length > PREVIEW_LENGTH ? `${preview.slice(0, PREVIEW_LENGTH)}…` : preview,
      saved.createdAt,
      actor.id,
      null,
      attachment || null,
    );

    const message = toChatMessage(saved);
    SocketEmitter.toConversation(conversationId, "message:new", {
      conversationId,
      message,
    });
    await this.notifyConversationChanged(conversationId);

    return { message, duplicate: false };
  }

  // ── SAVE MEDIA ATTACHMENT (stores metadata after upload)
  async saveMediaAttachment(
    actor: ChatActor,
    conversationId: string,
    file: Express.Multer.File,
  ): Promise<MediaAttachment> {
    const conversation = await this.getConversationForActor(
      actor,
      conversationId,
    );

    await this.assertCanSend(conversation);

    const isVideo = file.mimetype.startsWith("video/");
    const fileType: "image" | "video" = isVideo ? "video" : "image";

    const fileWithMetadata = file as any;
    const attachment: MediaAttachment = {
      url: file.path || file.filename,
      fileType,
      mimeType: file.mimetype,
      sizeBytes: file.size || 0,
      ...(fileWithMetadata.width && { width: fileWithMetadata.width }),
      ...(fileWithMetadata.height && { height: fileWithMetadata.height }),
      ...(fileWithMetadata.duration && { durationSec: Math.round(fileWithMetadata.duration) }),
      ...(isCloudinaryUrl(file.path) && {
        publicId: fileWithMetadata.public_id,
      }),
    };

    return attachment;
  }

  // ── CALL LOG ("Missed voice call", "Video call · 2:31" …)
  // Written by CallService when a call ends. Like a message, it brings a
  // deleted chat back and updates both inboxes. A missed call stays unread
  // for the callee, so they see it (and the badge) even if they were offline.
  async recordCall(input: {
    conversationId: string;
    caller: ChatActor;
    calleeId: string;
    call: CallLog;
  }): Promise<ChatMessage> {
    const { conversationId, caller, calleeId, call } = input;
    const preview = callPreview(call);

    const saved = await MessageRepository.createCallLog({
      conversationId,
      senderId: caller.id,
      senderRole: caller.role,
      message: preview,
      call,
      readBy:
        call.outcome === "missed" ? [caller.id] : [caller.id, calleeId],
    });

    await ConversationRepository.unhideForAll(conversationId);
    await ConversationRepository.updateLastMessage(
      conversationId,
      preview,
      saved.createdAt,
      caller.id,
      call,
      null,
    );

    const message = toChatMessage(saved);
    SocketEmitter.toConversation(conversationId, "message:new", {
      conversationId,
      message,
    });
    await this.notifyConversationChanged(conversationId);
    return message;
  }

  // ── LIST CONVERSATIONS
  async listConversations(
    actor: ChatActor,
    page: number,
    limit: number,
  ): Promise<{ items: ConversationSummary[]; meta: PaginationMeta }> {
    const field = participantField(actor);
    const [conversations, total] = await Promise.all([
      ConversationRepository.findByParticipant(
        field,
        actor.id,
        (page - 1) * limit,
        limit,
      ),
      ConversationRepository.countByParticipant(field, actor.id),
    ]);

    const unread = await MessageRepository.countUnreadByConversation(
      conversations.map((c) => scopeFor(c, actor)),
      actor.id,
    );

    const totalPages = Math.max(1, Math.ceil(total / limit));
    return {
      items: conversations.map((c) =>
        this.buildSummary(c, actor, unread.get(c._id.toString()) || 0),
      ),
      meta: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    };
  }

  // ── SINGLE CONVERSATION
  async getConversationSummary(
    actor: ChatActor,
    conversationId: string,
  ): Promise<ConversationSummary> {
    const own = await this.getConversationForActor(actor, conversationId);

    const [conversation, unread] = await Promise.all([
      ConversationRepository.findByIdPopulated(conversationId),
      MessageRepository.countUnreadByConversation(
        [scopeFor(own, actor)],
        actor.id,
      ),
    ]);

    return this.buildSummary(
      conversation!,
      actor,
      unread.get(conversationId) || 0,
    );
  }

  // ── CONVERSATION FOR A DONATION ("Message NGO" / "Message Donor")
  // Opens the donor ↔ NGO conversation for this donation. The donor and the
  // currently claiming NGO get the live conversation (created if missing,
  // e.g. for claims made before chat existed). An earlier claimant still
  // reaches their own conversation with the donor.
  async getConversationForDonation(
    actor: ChatActor,
    donationId: string,
  ): Promise<ConversationSummary> {
    if (!isObjectId(donationId)) {
      throw new HttpException(404, "Donation not found");
    }

    const donation = await Donation.findById(donationId);
    if (!donation) {
      throw new HttpException(404, "Donation not found");
    }

    const donorId = refId(donation.donorId);
    const isDonor = actor.role === "donor" && donorId === actor.id;
    const isClaimingNgo =
      actor.role === "ngo" && refId(donation.claimedByNgoId) === actor.id;

    let conversation: IConversation | null = null;
    if ((isDonor || isClaimingNgo) && statusForDonation(donation.status)) {
      conversation = await this.openConversationForClaim(donation);
    } else if (isDonor) {
      conversation =
        await ConversationRepository.findLatestForDonationParticipant(
          donationId,
          "donorId",
          actor.id,
        );
    } else if (actor.role === "ngo" && donorId) {
      conversation = await ConversationRepository.findPair(donorId, actor.id);
    }

    if (!conversation) {
      throw new HttpException(
        404,
        "Chat becomes available once a verified NGO claims this donation",
      );
    }

    // Opening the chat from the donation is an explicit request for it,
    // so it returns to the user's list if they had deleted it
    await ConversationRepository.unhideForUser(
      conversation._id.toString(),
      actor.id,
    );
    return this.getConversationSummary(actor, conversation._id.toString());
  }

  // ── PARTICIPANT PROFILE (the other person + donations shared with them)
  // Donations are always those between this conversation's donor and NGO,
  // never another pair's.
  async getParticipantProfile(
    actor: ChatActor,
    conversationId: string,
  ): Promise<ConversationProfile> {
    const conversation = await this.getConversationForActor(
      actor,
      conversationId,
    );
    const donorId = conversation.donorId.toString();
    const ngoId = conversation.ngoId.toString();

    const [docs, other] = await Promise.all([
      Donation.find({
        donorId,
        claimedByNgoId: ngoId,
        status: { $in: LINKED_STATUSES },
      })
        .select(
          "title photos category quantity unit status pickupAddress claimedAt updatedAt",
        )
        .sort({ claimedAt: -1, _id: -1 })
        .lean(),
      actor.role === "donor"
        ? NGO.findById(ngoId)
            .select(
              "organizationName profileImage isVerified email address contactPerson impactDescription yearEstablished createdAt",
            )
            .lean()
        : Donor.findById(donorId)
            .select("fullName profileImage email phoneNumber address createdAt")
            .lean(),
    ]);

    const donations: SharedDonation[] = docs.map((d: any) => ({
      _id: d._id.toString(),
      title: d.title,
      photo: d.photos?.[0],
      category: d.category,
      quantity: d.quantity,
      unit: d.unit,
      status: d.status,
      pickupAddress: d.pickupAddress,
      claimedAt: d.claimedAt ? new Date(d.claimedAt).toISOString() : null,
      updatedAt: new Date(d.updatedAt).toISOString(),
    }));

    const user: any = other;
    const shareContact = donations.length > 0;
    const participant =
      actor.role === "donor"
        ? {
            _id: user ? ngoId : null,
            role: "ngo" as const,
            name: user?.organizationName || "Deleted organization",
            profileImage: user?.profileImage || undefined,
            isVerified: !!user?.isVerified,
            contactPerson: user?.contactPerson,
            impactDescription: user?.impactDescription,
            yearEstablished: user?.yearEstablished,
            ...(shareContact && {
              email: user?.email,
              address: user?.address || undefined,
            }),
          }
        : {
            _id: user ? donorId : null,
            role: "donor" as const,
            name: user?.fullName || "Deleted user",
            profileImage: user?.profileImage || undefined,
            ...(shareContact && {
              email: user?.email,
              phoneNumber: user?.phoneNumber,
              address: user?.address || undefined,
            }),
          };

    return {
      participant: {
        ...participant,
        memberSince: user?.createdAt
          ? new Date(user.createdAt).toISOString()
          : undefined,
      },
      donations,
      counts: {
        claimed: donations.filter((d) => d.status === "Claimed").length,
        pickedUp: donations.filter((d) => d.status === "PickedUp").length,
        completed: donations.filter((d) => d.status === "Completed").length,
      },
    };
  }

  // ── MESSAGE HISTORY (cursor pagination, oldest first in each page)
  async getMessages(
    actor: ChatActor,
    conversationId: string,
    limit: number,
    before?: string,
  ): Promise<MessagePage> {
    const conversation = await this.getConversationForActor(
      actor,
      conversationId,
    );

    let cursor: { createdAt: Date; _id: mongoose.Types.ObjectId } | undefined;
    if (before) {
      const anchor = await MessageRepository.findInConversation(
        conversationId,
        before,
      );
      if (!anchor) {
        throw new HttpException(400, "Invalid cursor");
      }
      cursor = {
        createdAt: anchor.createdAt,
        _id: anchor._id as mongoose.Types.ObjectId,
      };
    }

    const docs = await MessageRepository.findPage(
      conversationId,
      limit + 1,
      cursor,
      clearedAtFor(conversation, actor),
    );
    const hasMore = docs.length > limit;
    const page = docs.slice(0, limit).reverse();

    return {
      messages: page.map(toChatMessage),
      hasMore,
      nextCursor: hasMore && page.length ? page[0]._id.toString() : null,
    };
  }

  // ── MARK AS READ (only ever for the requesting user)
  async markAsRead(actor: ChatActor, conversationId: string) {
    const conversation = await this.getConversationForActor(
      actor,
      conversationId,
    );
    const clearedAt = clearedAtFor(conversation, actor);

    const result = await MessageRepository.markConversationRead(
      conversationId,
      actor.id,
      clearedAt,
    );
    const unreadTotal = await this.getUnreadTotal(actor);

    if (result.modifiedCount > 0) {
      SocketEmitter.toConversation(conversationId, "message:read", {
        conversationId,
        readerId: actor.id,
        readAt: new Date().toISOString(),
        // Messages up to here were deleted by the reader and stay unread
        since: clearedAt ? clearedAt.toISOString() : null,
      });
      await this.notifyConversationChanged(conversationId);
    }

    return { markedCount: result.modifiedCount, unreadTotal };
  }

  // ── DELETE CHAT (for the requesting user only)
  // Removes the chat from their list and clears their history: if it comes
  // back (a new message, or reopening it from the donation) they only see
  // messages sent after this point. Nothing is deleted from the database, so
  // the other participant keeps the full conversation, and every message,
  // donation and claim record is preserved.
  async hideConversation(actor: ChatActor, conversationId: string) {
    // Throws 404 unless the requester is a participant
    const conversation = await this.getConversationForActor(
      actor,
      conversationId,
    );

    // Never before the latest message, so the whole current history is cleared
    const lastAt = conversation.lastMessageAt
      ? new Date(conversation.lastMessageAt).getTime()
      : 0;
    const clearedAt = new Date(Math.max(Date.now(), lastAt));

    await ConversationRepository.clearForUser(
      conversationId,
      participantField(actor),
      actor.id,
      clearedAt,
    );
    const unreadTotal = await this.getUnreadTotal(actor);

    // Keep the user's other tabs/devices in sync
    SocketEmitter.toUser(actor.id, "conversation:hidden", { conversationId });
    SocketEmitter.toUser(actor.id, "unread:count", { total: unreadTotal });

    return { conversationId, unreadTotal };
  }

  // ── UNREAD TOTAL (sidebar badge)
  async getUnreadTotal(actor: ChatActor): Promise<number> {
    const scopes = await ConversationRepository.findScopesByParticipant(
      participantField(actor),
      actor.id,
    );
    return MessageRepository.countUnread(scopes, actor.id);
  }

  // ── DELETE MEDIA ATTACHMENT (cleanup when message is deleted)
  async deleteMediaAttachment(attachment: MediaAttachment): Promise<void> {
    if (isCloudinaryUrl(attachment.url) && attachment.publicId) {
      await deleteFromCloudinary(attachment.url);
    }
    // For local storage, files are in the uploads/ folder
    // Could add local file deletion here if needed
  }
}

export const chatService = new ChatService();
