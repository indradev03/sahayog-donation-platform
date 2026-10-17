import { Router } from "express";
import { ChatController } from "../controllers/chat.controller";
import {
  authorizedMiddleware,
  authorizeRoles,
} from "../middleware/auth.middleware";
import { uploadChatMedia } from "../middleware/upload.middleware";

const router = Router();
const chatController = new ChatController();

/**
 * PROTECTED ROUTES (DONOR + NGO)
 * Every handler additionally checks conversation membership.
 */
router.use(authorizedMiddleware, authorizeRoles("donor", "ngo"));

// List my conversations (paginated)
router.get(
  "/conversations",
  chatController.getConversations.bind(chatController),
);

// Total unread messages (sidebar badge)
router.get(
  "/unread-count",
  chatController.getUnreadCount.bind(chatController),
);

// Conversation for a claimed donation
router.get(
  "/donations/:donationId/conversation",
  chatController.getConversationForDonation.bind(chatController),
);

// Single conversation
router.get(
  "/conversations/:id",
  chatController.getConversation.bind(chatController),
);

// The other participant's profile and the donations shared with them
router.get(
  "/conversations/:id/profile",
  chatController.getParticipantProfile.bind(chatController),
);

// Message history (?before=<messageId>&limit=)
router.get(
  "/conversations/:id/messages",
  chatController.getMessages.bind(chatController),
);

// Delete chat — hides it from the requesting user's list only;
// the conversation and its messages are kept
router.delete(
  "/conversations/:id",
  chatController.hideConversation.bind(chatController),
);

// Send a message
router.post(
  "/conversations/:id/messages",
  chatController.sendMessage.bind(chatController),
);

// Mark all messages from the other participant as read
router.put(
  "/conversations/:id/read",
  chatController.markAsRead.bind(chatController),
);

// Upload media (image or video) for a chat message
router.post(
  "/conversations/:id/media",
  uploadChatMedia.single("media"),
  chatController.uploadMedia.bind(chatController),
);

export default router;
