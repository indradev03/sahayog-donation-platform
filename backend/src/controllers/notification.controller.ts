import { Request, Response } from "express";
import { NotificationService } from "../services/notification.service";
import { HttpException } from "../exceptions/http-exception";
import { ApiResponseHelper } from "../utils/api-response";

const notificationService = new NotificationService();

export class NotificationController {
  // GET NOTIFICATIONS
  async getNotifications(req: Request, res: Response) {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : undefined;
      const notifications = await notificationService.getDonorNotifications(req.user!.id, limit);

      return ApiResponseHelper.success(
        res,
        notifications,
        200,
        "Notifications fetched successfully",
      );
    } catch (error: any) {
      return ApiResponseHelper.error(
        res,
        error.message || "Failed to fetch notifications",
        error.status || 500,
      );
    }
  }

  // GET UNREAD NOTIFICATIONS
  async getUnreadNotifications(req: Request, res: Response) {
    try {
      const notifications = await notificationService.getUnreadNotifications(req.user!.id);

      return ApiResponseHelper.success(
        res,
        notifications,
        200,
        "Unread notifications fetched successfully",
      );
    } catch (error: any) {
      return ApiResponseHelper.error(
        res,
        error.message || "Failed to fetch unread notifications",
        error.status || 500,
      );
    }
  }

  // GET UNREAD COUNT
  async getUnreadCount(req: Request, res: Response) {
    try {
      const count = await notificationService.getUnreadCount(req.user!.id);

      return ApiResponseHelper.success(
        res,
        { count },
        200,
        "Unread count fetched successfully",
      );
    } catch (error: any) {
      console.error("Error fetching unread count:", error);
      return ApiResponseHelper.error(
        res,
        error.message || "Failed to fetch unread count",
        error.status || 500,
      );
    }
  }

  // MARK NOTIFICATION AS READ
  async markAsRead(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const notification = await notificationService.markAsRead(id);

      return ApiResponseHelper.success(
        res,
        notification,
        200,
        "Notification marked as read",
      );
    } catch (error: any) {
      return ApiResponseHelper.error(
        res,
        error.message || "Failed to mark notification as read",
        error.status || 500,
      );
    }
  }

  // MARK ALL NOTIFICATIONS AS READ
  async markAllAsRead(req: Request, res: Response) {
    try {
      const result = await notificationService.markAllAsRead(req.user!.id);

      return ApiResponseHelper.success(
        res,
        result,
        200,
        "All notifications marked as read",
      );
    } catch (error: any) {
      return ApiResponseHelper.error(
        res,
        error.message || "Failed to mark all notifications as read",
        error.status || 500,
      );
    }
  }

  // DELETE NOTIFICATION
  async deleteNotification(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const notification = await notificationService.deleteNotification(id);

      return ApiResponseHelper.success(
        res,
        notification,
        200,
        "Notification deleted successfully",
      );
    } catch (error: any) {
      return ApiResponseHelper.error(
        res,
        error.message || "Failed to delete notification",
        error.status || 500,
      );
    }
  }
}
