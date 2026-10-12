import { NotificationRepository } from "../repositories/notification.repository";
import { HttpException } from "../exceptions/http-exception";

export class NotificationService {
  // ── CREATE NOTIFICATION
  async createNotification(data: {
    donorId: string;
    donationId: string;
    ngoId?: string;
    type: "Approved" | "Rejected" | "Claimed" | "PickedUp" | "Completed";
    title: string;
    ngoName?: string;
    rewardPoints?: number;
    rejectionReason?: string;
  }) {
    const notification = await NotificationRepository.create(data);
    return notification;
  }

  // ── GET NOTIFICATIONS BY DONOR
  async getDonorNotifications(donorId: string, limit?: number) {
    const notifications = await NotificationRepository.findByDonorId(donorId, limit);
    return notifications;
  }

  // ── GET UNREAD NOTIFICATIONS BY DONOR
  async getUnreadNotifications(donorId: string) {
    const notifications = await NotificationRepository.findUnreadByDonorId(donorId);
    return notifications;
  }

  // ── GET UNREAD COUNT
  async getUnreadCount(donorId: string) {
    try {
      const count = await NotificationRepository.countUnreadByDonorId(donorId);
      return count;
    } catch (error) {
      console.error("Error getting unread count:", error);
      return 0;
    }
  }

  // ── MARK NOTIFICATION AS READ
  async markAsRead(notificationId: string) {
    const notification = await NotificationRepository.markAsRead(notificationId);
    
    if (!notification) {
      throw new HttpException(404, "Notification not found");
    }

    return notification;
  }

  // ── MARK ALL NOTIFICATIONS AS READ
  async markAllAsRead(donorId: string) {
    const result = await NotificationRepository.markAllAsRead(donorId);
    return result;
  }

  // ── DELETE NOTIFICATION
  async deleteNotification(notificationId: string) {
    const notification = await NotificationRepository.deleteById(notificationId);
    
    if (!notification) {
      throw new HttpException(404, "Notification not found");
    }

    return notification;
  }

  // ── DELETE NOTIFICATIONS BY DONATION
  async deleteByDonationId(donationId: string) {
    const result = await NotificationRepository.deleteByDonationId(donationId);
    return result;
  }
}
