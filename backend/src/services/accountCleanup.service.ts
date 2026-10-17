import Donation from "../models/donation.model";
import Notification from "../models/notification.model";
import RewardHistory from "../models/rewardHistory.model";
import RewardClaim from "../models/rewards/rewardClaim.model";
import { ConversationRepository } from "../repositories/chat.repository";
import Message from "../models/message.model";
import { chatService } from "./chat.service";

/**
 * Removes or detaches data that references a deleted account, so no
 * donation / notification is left pointing at a user that no longer exists.
 */

// Donor is gone → their donations and everything tied to them go too
export const cleanupDonorData = async (donorId: string) => {
  const donations = await Donation.find({ donorId }).select("_id");
  const donationIds = donations.map((d) => d._id);

  // Get all conversations for this donor and delete their media attachments
  const conversations = await ConversationRepository.findByParticipant(
    "donorId",
    donorId,
    0,
    1000,
  );

  // Delete media attachments from Cloudinary/local storage
  for (const conversation of conversations) {
    const messages = await Message.find({ conversationId: conversation._id, attachment: { $exists: true } });
    for (const message of messages) {
      if (message.attachment) {
        await chatService.deleteMediaAttachment(message.attachment);
      }
    }
  }

  await Promise.all([
    Donation.deleteMany({ donorId }),
    Notification.deleteMany({
      $or: [{ donorId }, { donationId: { $in: donationIds } }],
    }),
    RewardHistory.deleteMany({ donorId }),
    RewardClaim.deleteMany({ donorId }),
    // Their conversations only exist for those donations
    ConversationRepository.deleteByDonor(donorId),
  ]);
};

// NGO is gone → in-progress claims go back to "Available" for other NGOs,
// completed donations keep their history but lose the NGO link.
// Their conversations stay readable for donors but accept no new messages.
export const cleanupNgoData = async (ngoId: string) => {
  // Get all conversations for this NGO and delete their media attachments
  const conversations = await ConversationRepository.findByParticipant(
    "ngoId",
    ngoId,
    0,
    1000,
  );

  // Delete media attachments from Cloudinary/local storage
  for (const conversation of conversations) {
    const messages = await Message.find({ conversationId: conversation._id, attachment: { $exists: true } });
    for (const message of messages) {
      if (message.attachment) {
        await chatService.deleteMediaAttachment(message.attachment);
      }
    }
  }

  await ConversationRepository.closeByNgo(ngoId, "account_deleted");

  // Order matters: release in-progress claims before detaching completed ones
  await Donation.updateMany(
    { claimedByNgoId: ngoId, status: { $in: ["Claimed", "PickedUp"] } },
    { $set: { status: "Available" }, $unset: { claimedByNgoId: "", claimedAt: "" } },
  );

  await Promise.all([
    Donation.updateMany(
      { claimedByNgoId: ngoId },
      { $unset: { claimedByNgoId: "" } },
    ),
    Notification.updateMany({ ngoId }, { $unset: { ngoId: "" } }),
    RewardHistory.updateMany({ ngoId }, { $unset: { ngoId: "" } }),
  ]);
};
