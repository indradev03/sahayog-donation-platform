import Donation from "../models/donation.model";
import Notification from "../models/notification.model";
import RewardHistory from "../models/rewardHistory.model";
import RewardClaim from "../models/rewards/rewardClaim.model";

/**
 * Removes or detaches data that references a deleted account, so no
 * donation / notification is left pointing at a user that no longer exists.
 */

// Donor is gone → their donations and everything tied to them go too
export const cleanupDonorData = async (donorId: string) => {
  const donations = await Donation.find({ donorId }).select("_id");
  const donationIds = donations.map((d) => d._id);

  await Promise.all([
    Donation.deleteMany({ donorId }),
    Notification.deleteMany({
      $or: [{ donorId }, { donationId: { $in: donationIds } }],
    }),
    RewardHistory.deleteMany({ donorId }),
    RewardClaim.deleteMany({ donorId }),
  ]);
};
