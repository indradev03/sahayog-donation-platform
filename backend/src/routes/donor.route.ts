import { Router } from "express";
import { DonorController } from "../controllers/donor.controller";
import { NotificationController } from "../controllers/notification.controller";
import {
  authorizedMiddleware,
  authorizeRoles,
} from "../middleware/auth.middleware";
import { uploadDonorProfile } from "../middleware/upload.middleware";

const router = Router();
const donorController = new DonorController();
const notificationController = new NotificationController();

/**
 * PUBLIC ROUTES
 */

// Register donor
router.post("/register", donorController.registerDonor.bind(donorController));

// Login donor
router.post("/login", donorController.loginDonor.bind(donorController));

/**
 * PROTECTED ROUTES (DONOR ONLY)
 */

// Get own profile
router.get(
  "/profile",
  authorizedMiddleware,
  authorizeRoles("donor"),
  donorController.getProfile.bind(donorController),
);

// Update profile
router.put(
  "/profile",
  authorizedMiddleware,
  authorizeRoles("donor"),
  uploadDonorProfile.single("image"),
  donorController.updateProfile.bind(donorController),
);

// Remove profile image
router.delete(
  "/profile/image",
  authorizedMiddleware,
  authorizeRoles("donor"),
  donorController.removeProfileImage.bind(donorController),
);

router.put(
  "/profile/change-password",
  authorizedMiddleware,
  authorizeRoles("donor"),
  donorController.changePassword.bind(donorController),
);

// Get reward history
router.get(
  "/reward-history",
  authorizedMiddleware,
  authorizeRoles("donor"),
  donorController.getRewardHistory.bind(donorController),
);

// Delete account
router.delete(
  "/profile",
  authorizedMiddleware,
  authorizeRoles("donor"),
  donorController.deleteAccount.bind(donorController),
);

/**
 * NOTIFICATION ROUTES
 */

// Get all notifications
router.get(
  "/notifications",
  authorizedMiddleware,
  authorizeRoles("donor"),
  notificationController.getNotifications.bind(notificationController),
);

// Get unread notifications
router.get(
  "/notifications/unread",
  authorizedMiddleware,
  authorizeRoles("donor"),
  notificationController.getUnreadNotifications.bind(notificationController),
);

// Get unread count
router.get(
  "/notifications/unread/count",
  authorizedMiddleware,
  authorizeRoles("donor"),
  notificationController.getUnreadCount.bind(notificationController),
);

// Mark notification as read
router.put(
  "/notifications/:id/read",
  authorizedMiddleware,
  authorizeRoles("donor"),
  notificationController.markAsRead.bind(notificationController),
);

// Mark all notifications as read
router.put(
  "/notifications/read-all",
  authorizedMiddleware,
  authorizeRoles("donor"),
  notificationController.markAllAsRead.bind(notificationController),
);

// Delete notification
router.delete(
  "/notifications/:id",
  authorizedMiddleware,
  authorizeRoles("donor"),
  notificationController.deleteNotification.bind(notificationController),
);

export default router;
