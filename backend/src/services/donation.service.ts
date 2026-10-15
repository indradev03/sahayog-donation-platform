import { DonationRepository } from "../repositories/donation.repository";
import { DonorRepository } from "../repositories/donor.repository";
import { RewardHistoryRepository } from "../repositories/rewardHistory.repository";
import { NGORepository } from "../repositories/ngo.repository";
import { NotificationRepository } from "../repositories/notification.repository";
import { CreateDonationType, UpdateDonationType } from "../dtos/donation.dto";
import mongoose from "mongoose";
import Donation from "../models/donation.model";

import { HttpException } from "../exceptions/http-exception";
import { chatService } from "./chat.service";

export class DonationService {
  // Keeps donor ↔ NGO conversations in step with the donation's workflow.
  // Chat sync never blocks or fails the donation operation itself.
  private async syncChat(donationId: string) {
    try {
      await chatService.syncDonationConversations(donationId);
    } catch (error) {
      console.error("Failed to sync donation conversations:", error);
    }
  }

  // ── CREATE DONATION
  async createDonation(data: CreateDonationType & { donorId: string }) {
    const donation = await DonationRepository.create(data);
    return donation;
  }

  // ── GET DONATION BY ID
  async getDonationById(id: string) {
    const donation = await DonationRepository.findById(id);

    if (!donation) {
      throw new HttpException(404, "Donation not found");
    }

    return donation;
  }

  // ── GET DONOR DONATIONS
  async getDonorDonations(donorId: string, limit?: number) {
    const donations = await DonationRepository.findByDonorId(donorId, limit);
    return donations;
  }

  // ── GET DONOR STATISTICS
  async getDonorStatistics(donorId: string) {
    const statistics = await DonationRepository.getDonorStatistics(donorId);
    return statistics;
  }

  // ── GET NGO STATISTICS
  async getNgoStatistics(ngoId: string) {
    const statistics = await DonationRepository.getNgoStatistics(ngoId);
    return statistics;
  }

  // ── GET ALL DONATIONS
  async getAllDonations(filters?: { status?: string; category?: string }) {
    const donations = await DonationRepository.findAll(filters);
    return donations;
  }

  // ── UPDATE DONATION
  async updateDonation(id: string, data: UpdateDonationType) {
    const donation = await DonationRepository.updateById(id, data);

    if (!donation) {
      throw new HttpException(404, "Donation not found");
    }

    return donation;
  }

  // ── UPDATE DONATION STATUS
  async updateDonationStatus(
    id: string,
    status: string,
    estimatedPickupTime?: Date,
    pointsEarned?: number,
  ) {
    const donation = await DonationRepository.updateStatus(
      id,
      status,
      estimatedPickupTime,
      pointsEarned,
    );

    if (!donation) {
      throw new HttpException(404, "Donation not found");
    }

    return donation;
  }

  // ── DELETE DONATION
  async deleteDonation(id: string) {
    const donation = await DonationRepository.deleteById(id);

    if (!donation) {
      throw new HttpException(404, "Donation not found");
    }

    await this.syncChat(id);

    return donation;
  }

  // ── REMOVE PHOTO FROM DONATION
  async removePhotoFromDonation(id: string, photoPath: string) {
    const donation = await DonationRepository.findById(id);

    if (!donation) {
      throw new HttpException(404, "Donation not found");
    }

    const updatedPhotos = donation.photos.filter(
      (photo) => photo !== photoPath,
    );

    const updated = await DonationRepository.updateById(id, {
      photos: updatedPhotos,
    } as any);

    return updated;
  }

  // ── ADMIN APPROVAL METHODS
  async approveRejectDonation(
    id: string,
    adminStatus: string,
    adminRejectionReason?: string,
  ) {
    const donation = await DonationRepository.findById(id);

    if (!donation) {
      throw new HttpException(404, "Donation not found");
    }

    if (donation.adminStatus !== "Pending") {
      throw new HttpException(400, "Donation has already been reviewed");
    }

    const updated = await DonationRepository.updateAdminStatus(
      id,
      adminStatus,
      adminRejectionReason,
    );

    // Create notification when donation is approved or rejected
    if (adminStatus === "Approved") {
      try {
        const donorId = (donation.donorId as any)._id?.toString() || donation.donorId.toString();
        await NotificationRepository.create({
          donorId: donorId,
          donationId: donation._id.toString(),
          type: "Approved",
          title: `${donation.quantity} ${donation.unit} ${donation.title}`,
        });
      } catch (error) {
        console.error("Failed to create approval notification:", error);
      }
    } else if (adminStatus === "Rejected") {
      try {
        const donorId = (donation.donorId as any)._id?.toString() || donation.donorId.toString();
        await NotificationRepository.create({
          donorId: donorId,
          donationId: donation._id.toString(),
          type: "Rejected",
          title: `${donation.quantity} ${donation.unit} ${donation.title}`,
          rejectionReason: adminRejectionReason,
        });
      } catch (error) {
        console.error("Failed to create rejection notification:", error);
      }
    }

    return updated;
  }

  async getPendingApprovals() {
    const donations = await DonationRepository.findPendingApprovals();
    return donations;
  }

  async getApprovedDonations() {
    const donations = await DonationRepository.findApprovedDonations();
    return donations;
  }

  // ── NGO CLAIM METHODS
  async getAvailableDonations(searchParams?: {
    category?: string;
    title?: string;
    pickupAddress?: string;
    minQuantity?: number;
    maxQuantity?: number;
    unit?: string;
  }) {
    const donations = await DonationRepository.findAvailableDonations(searchParams);
    return donations;
  }

  async claimDonation(id: string, ngoId: string) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new HttpException(404, "Donation not found");
    }

    // Only NGOs verified by an admin may claim
    const ngo = await NGORepository.findById(ngoId);
    if (!ngo || !ngo.isVerified) {
      throw new HttpException(403, "Only verified NGOs can claim donations");
    }

    const donation = await DonationRepository.findById(id);

    if (!donation) {
      throw new HttpException(404, "Donation not found");
    }

    if (donation.adminStatus !== "Approved") {
      throw new HttpException(400, "Donation is not approved for claiming");
    }

    // Check if donation is available (either status is "Available" or status doesn't exist)
    if (donation.status && donation.status !== "Available") {
      throw new HttpException(400, "Donation has already been claimed");
    }

    // Claim atomically: the filter only matches while the donation is still
    // available, so concurrent claims cannot both succeed
    const claimed = await Donation.findOneAndUpdate(
      {
        _id: id,
        adminStatus: "Approved",
        $or: [{ status: "Available" }, { status: { $exists: false } }],
      },
      {
        $set: {
          claimedByNgoId: new mongoose.Types.ObjectId(ngoId),
          status: "Claimed",
          claimedAt: new Date(),
        },
      },
      { new: true },
    );

    if (!claimed) {
      throw new HttpException(400, "Donation has already been claimed");
    }

    const donorId =
      (donation.donorId as any)._id?.toString() || donation.donorId.toString();

    // Reward points are granted once per donation: a donation claimed again
    // after a release keeps the points from its first claim. The flag is
    // reserved atomically before touching the donor's balance.
    const rewardPoints = Math.floor(Math.random() * 91) + 10;
    const reserved = await Donation.findOneAndUpdate(
      { _id: id, rewardGranted: { $ne: true } },
      { $set: { rewardGranted: true, rewardPointsAwarded: rewardPoints } },
    );
    const pointsAwarded = reserved
      ? await this.awardClaimPoints(donorId, id, ngoId, rewardPoints)
      : false;

    const updated = await Donation.findById(id)
      .populate("donorId", "username fullName email profileImage")
      .populate("claimedByNgoId", "organizationName email contactPerson profileImage address");

    console.log("Successfully claimed donation, points awarded:", pointsAwarded);

    // Create notification when donation is claimed (with NGO name and reward points)
    if (updated && updated.claimedByNgoId) {
      try {
        await NotificationRepository.create({
          donorId: donorId,
          donationId: donation._id.toString(),
          ngoId: ngoId,
          type: "Claimed",
          title: `${donation.quantity} ${donation.unit} ${donation.title}`,
          ngoName: ngo.organizationName || "Unknown NGO",
          rewardPoints: pointsAwarded ? rewardPoints : 0,
        });
      } catch (error) {
        console.error("Failed to create claim notification:", error);
      }
    }

    // Open the donor ↔ NGO conversation for this claim. If this fails the
    // claim still stands; the conversation is created on first access.
    try {
      await chatService.openConversationForClaim(claimed);
    } catch (error) {
      console.error("Failed to open conversation for claim:", error);
    }

    return updated;
  }

  // Credits the donor for a claimed donation; rolls back the one-time grant
  // flag if the points could not be credited
  private async awardClaimPoints(
    donorId: string,
    donationId: string,
    ngoId: string,
    rewardPoints: number,
  ): Promise<boolean> {
    try {
      await DonorRepository.incrementRewardPoints(donorId, rewardPoints);
    } catch (error) {
      console.error("Failed to award reward points:", error);
      await Donation.updateOne(
        { _id: donationId },
        { $set: { rewardGranted: false, rewardPointsAwarded: 0 } },
      );
      return false;
    }

    try {
      await RewardHistoryRepository.create({
        donorId: new mongoose.Types.ObjectId(donorId),
        donationId: new mongoose.Types.ObjectId(donationId),
        ngoId: new mongoose.Types.ObjectId(ngoId),
        pointsAwarded: rewardPoints,
        reason: "Donation Claimed by NGO",
      });
    } catch (error) {
      console.error("Failed to create reward history:", error);
    }

    return true;
  }

  async markPickedUp(id: string, ngoId: string) {
    const donation = await DonationRepository.findById(id);

    if (!donation) {
      throw new HttpException(404, "Donation not found");
    }

    if (donation.status !== "Claimed") {
      throw new HttpException(400, "Donation must be claimed before marking as picked up");
    }

    if (donation.claimedByNgoId?.toString() !== ngoId) {
      throw new HttpException(403, "You can only mark your own claimed donations as picked up");
    }

    const updated = await DonationRepository.markPickedUp(id);

    // Create notification when donation is picked up
    if (updated && donation.claimedByNgoId) {
      try {
        const ngo = await NGORepository.findById(ngoId);
        const donorId = (donation.donorId as any)._id?.toString() || donation.donorId.toString();
        await NotificationRepository.create({
          donorId: donorId,
          donationId: donation._id.toString(),
          ngoId: ngoId,
          type: "PickedUp",
          title: `${donation.quantity} ${donation.unit} ${donation.title}`,
          ngoName: ngo?.organizationName || "Unknown NGO",
        });
      } catch (error) {
        console.error("Failed to create pickup notification:", error);
      }
    }

    await this.syncChat(id);

    return updated;
  }

  async releaseClaim(id: string, ngoId: string) {
    const donation = await DonationRepository.findById(id);

    if (!donation) {
      throw new HttpException(404, "Donation not found");
    }

    if (donation.claimedByNgoId?.toString() !== ngoId) {
      throw new HttpException(403, "You can only release your own claimed donations");
    }

    if (donation.status === "Completed") {
      throw new HttpException(400, "Cannot release a completed donation");
    }

    const updated = await DonationRepository.releaseClaim(id, ngoId);

    // The released claim's conversation becomes read-only
    await this.syncChat(id);

    return updated;
  }

  async deleteClaimedDonation(id: string, ngoId: string) {
    const donation = await DonationRepository.findById(id);

    if (!donation) {
      throw new HttpException(404, "Donation not found");
    }

    if (donation.claimedByNgoId?.toString() !== ngoId) {
      throw new HttpException(403, "You can only delete your own claimed donations");
    }

    if (donation.status !== "Completed") {
      throw new HttpException(400, "You can only delete completed donations");
    }

    const deleted = await DonationRepository.delete(id);

    await this.syncChat(id);

    return deleted;
  }

  async markCompleted(id: string, ngoId: string) {
    const donation = await DonationRepository.findById(id);

    if (!donation) {
      throw new HttpException(404, "Donation not found");
    }

    if (donation.status !== "PickedUp") {
      throw new HttpException(400, "Donation must be picked up before marking as completed");
    }

    if (donation.claimedByNgoId?.toString() !== ngoId) {
      throw new HttpException(403, "You can only mark your own claimed donations as completed");
    }

    const updated = await DonationRepository.markCompleted(
      id,
      donation.rewardPointsAwarded || 0,
    );

    // Create notification when donation is completed
    if (updated && donation.claimedByNgoId) {
      try {
        const ngo = await NGORepository.findById(ngoId);
        const donorId = (donation.donorId as any)._id?.toString() || donation.donorId.toString();
        await NotificationRepository.create({
          donorId: donorId,
          donationId: donation._id.toString(),
          ngoId: ngoId,
          type: "Completed",
          title: `${donation.quantity} ${donation.unit} ${donation.title}`,
          ngoName: ngo?.organizationName || "Unknown NGO",
        });
      } catch (error) {
        console.error("Failed to create completion notification:", error);
      }
    }

    await this.syncChat(id);

    return updated;
  }

  async getNgoClaimedDonations(ngoId: string, limit?: number) {
    const donations = await DonationRepository.findClaimedByNgo(ngoId, limit);
    return donations;
  }

  async getDonationsByStatus(status: string) {
    const donations = await DonationRepository.findByStatus(status);
    return donations;
  }
}
