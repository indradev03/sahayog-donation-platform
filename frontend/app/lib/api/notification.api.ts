import axiosInstance from "./axios-instance";
import { API } from "./endpoints";

// ── Types

export type Notification = {
  _id: string;
  donorId: string;
  donationId: {
    _id: string;
    title: string;
    category: string;
  };
  ngoId?: {
    _id: string;
    organizationName: string;
    profileImage?: string;
  };
  type: "Approved" | "Rejected" | "Claimed" | "PickedUp" | "Completed";
  title: string;
  ngoName?: string;
  rewardPoints?: number;
  rejectionReason?: string;
  isRead: boolean;
  createdAt: string;
  updatedAt: string;
};

// ── GET NOTIFICATIONS
export const getNotificationsApi = async (limit?: number): Promise<{
  success: boolean;
  message: string;
  data: Notification[];
}> => {
  const url = limit ? `${API.DONOR.NOTIFICATIONS}?limit=${limit}` : API.DONOR.NOTIFICATIONS;
  const res = await axiosInstance.get(url);
  return res.data;
};

// ── GET UNREAD NOTIFICATIONS
export const getUnreadNotificationsApi = async (): Promise<{
  success: boolean;
  message: string;
  data: Notification[];
}> => {
  const res = await axiosInstance.get(API.DONOR.NOTIFICATIONS_UNREAD);
  return res.data;
};

// ── GET UNREAD COUNT
export const getUnreadCountApi = async (): Promise<{
  success: boolean;
  message: string;
  data: { count: number };
}> => {
  const res = await axiosInstance.get(API.DONOR.NOTIFICATIONS_UNREAD_COUNT);
  return res.data;
};

// ── MARK NOTIFICATION AS READ
export const markAsReadApi = async (id: string): Promise<{
  success: boolean;
  message: string;
  data: Notification;
}> => {
  const res = await axiosInstance.put(API.DONOR.NOTIFICATION_MARK_READ(id));
  return res.data;
};

// ── MARK ALL NOTIFICATIONS AS READ
export const markAllAsReadApi = async (): Promise<{
  success: boolean;
  message: string;
  data: { modifiedCount: number };
}> => {
  const res = await axiosInstance.put(API.DONOR.NOTIFICATIONS_MARK_ALL_READ);
  return res.data;
};

// ── DELETE NOTIFICATION
export const deleteNotificationApi = async (id: string): Promise<{
  success: boolean;
  message: string;
  data: Notification;
}> => {
  const res = await axiosInstance.delete(API.DONOR.NOTIFICATION_DELETE(id));
  return res.data;
};
