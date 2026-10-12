import Notification, { INotification } from "../models/notification.model";
import mongoose from "mongoose";

export const NotificationRepository = {
  // ── Create
  async create(data: {
    donorId: string;
    donationId: string;
    ngoId?: string | mongoose.Types.ObjectId;
    type: "Approved" | "Rejected" | "Claimed" | "PickedUp" | "Completed";
    title: string;
    ngoName?: string;
    rewardPoints?: number;
    rejectionReason?: string;
  }): Promise<INotification> {
    // Convert string IDs to ObjectId if needed
    const notificationData: any = {
      ...data,
      donorId: typeof data.donorId === 'string' ? new mongoose.Types.ObjectId(data.donorId) : data.donorId,
      donationId: typeof data.donationId === 'string' ? new mongoose.Types.ObjectId(data.donationId) : data.donationId,
      ngoId: data.ngoId && typeof data.ngoId === 'string' 
        ? new mongoose.Types.ObjectId(data.ngoId) 
        : data.ngoId
    };
    return await Notification.create(notificationData);
  },

  // ── Find ──
  async findById(id: string): Promise<INotification | null> {
    return await Notification.findById(id);
  },

  async findByDonorId(donorId: string, limit?: number): Promise<INotification[]> {
    const query = Notification.find({ donorId })
      .sort({ createdAt: -1 })
      .populate("donationId", "title category")
      .populate("ngoId", "organizationName profileImage");
    
    if (limit) {
      query.limit(limit);
    }
    
    return await query;
  },

  async findUnreadByDonorId(donorId: string): Promise<INotification[]> {
    return await Notification.find({ donorId, isRead: false })
      .sort({ createdAt: -1 })
      .populate("donationId", "title category")
      .populate("ngoId", "organizationName profileImage");
  },

  async countUnreadByDonorId(donorId: string): Promise<number> {
    return await Notification.countDocuments({ donorId, isRead: false });
  },

  // ── Update
  async markAsRead(id: string): Promise<INotification | null> {
    return await Notification.findByIdAndUpdate(
      id,
      { isRead: true },
      { new: true },
    );
  },

  async markAllAsRead(donorId: string): Promise<{ modifiedCount: number }> {
    const result = await Notification.updateMany(
      { donorId, isRead: false },
      { isRead: true },
    );
    return { modifiedCount: result.modifiedCount };
  },

  // ── Delete
  async deleteById(id: string): Promise<INotification | null> {
    return await Notification.findByIdAndDelete(id);
  },

  async deleteByDonationId(donationId: string): Promise<{ deletedCount: number }> {
    const result = await Notification.deleteMany({ donationId });
    return { deletedCount: result.deletedCount };
  },
};
