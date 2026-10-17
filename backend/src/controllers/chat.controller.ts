import { Request, Response } from "express";
import { chatService, toChatActor } from "../services/chat.service";
import {
  ListConversationsQueryDTO,
  ListMessagesQueryDTO,
} from "../dtos/chat.dto";
import { HttpException } from "../exceptions/http-exception";
import { ApiResponseHelper } from "../utils/api-response";
import { uploadChatMedia } from "../middleware/upload.middleware";

const parseOrThrow = <T>(
  result: { success: true; data: T } | { success: false; error: any },
): T => {
  if (!result.success) {
    const message = result.error.issues
      .map((e: any) => `${e.path.join(".")} - ${e.message}`)
      .join(", ");
    throw new HttpException(400, message);
  }
  return result.data;
};

export class ChatController {
  // GET CONVERSATIONS

  async getConversations(req: Request, res: Response) {
    try {
      const actor = toChatActor(req.user);
      const { page, limit } = parseOrThrow(
        ListConversationsQueryDTO.safeParse(req.query),
      );

      const { items, meta } = await chatService.listConversations(
        actor,
        page,
        limit,
      );

      return ApiResponseHelper.paginated(
        res,
        items,
        meta,
        200,
        "Conversations fetched successfully",
      );
    } catch (error: any) {
      return ApiResponseHelper.error(
        res,
        error.message || "Failed to fetch conversations",
        error.status || 500,
      );
    }
  }

  // GET SINGLE CONVERSATION

  async getConversation(req: Request, res: Response) {
    try {
      const actor = toChatActor(req.user);
      const conversation = await chatService.getConversationSummary(
        actor,
        req.params.id,
      );

      return ApiResponseHelper.success(
        res,
        conversation,
        200,
        "Conversation fetched successfully",
      );
    } catch (error: any) {
      return ApiResponseHelper.error(
        res,
        error.message || "Failed to fetch conversation",
        error.status || 500,
      );
    }
  }

  // GET THE OTHER PARTICIPANT'S PROFILE

  async getParticipantProfile(req: Request, res: Response) {
    try {
      const actor = toChatActor(req.user);
      const profile = await chatService.getParticipantProfile(
        actor,
        req.params.id,
      );

      return ApiResponseHelper.success(
        res,
        profile,
        200,
        "Profile fetched successfully",
      );
    } catch (error: any) {
      return ApiResponseHelper.error(
        res,
        error.message || "Failed to fetch profile",
        error.status || 500,
      );
    }
  }

  // GET CONVERSATION FOR A DONATION

  async getConversationForDonation(req: Request, res: Response) {
    try {
      const actor = toChatActor(req.user);
      const conversation = await chatService.getConversationForDonation(
        actor,
        req.params.donationId,
      );

      return ApiResponseHelper.success(
        res,
        conversation,
        200,
        "Conversation fetched successfully",
      );
    } catch (error: any) {
      return ApiResponseHelper.error(
        res,
        error.message || "Failed to fetch conversation",
        error.status || 500,
      );
    }
  }

  // GET MESSAGES

  async getMessages(req: Request, res: Response) {
    try {
      const actor = toChatActor(req.user);
      const { before, limit } = parseOrThrow(
        ListMessagesQueryDTO.safeParse(req.query),
      );

      const page = await chatService.getMessages(
        actor,
        req.params.id,
        limit,
        before,
      );

      return ApiResponseHelper.success(
        res,
        page,
        200,
        "Messages fetched successfully",
      );
    } catch (error: any) {
      return ApiResponseHelper.error(
        res,
        error.message || "Failed to fetch messages",
        error.status || 500,
      );
    }
  }

  // SEND MESSAGE

  async sendMessage(req: Request, res: Response) {
    try {
      const actor = toChatActor(req.user);
      const { message, duplicate } = await chatService.sendMessage(
        actor,
        req.params.id,
        req.body,
      );

      return ApiResponseHelper.success(
        res,
        message,
        duplicate ? 200 : 201,
        duplicate ? "Message already sent" : "Message sent successfully",
      );
    } catch (error: any) {
      return ApiResponseHelper.error(
        res,
        error.message || "Failed to send message",
        error.status || 500,
      );
    }
  }

  // MARK CONVERSATION AS READ

  async markAsRead(req: Request, res: Response) {
    try {
      const actor = toChatActor(req.user);
      const result = await chatService.markAsRead(actor, req.params.id);

      return ApiResponseHelper.success(
        res,
        result,
        200,
        "Messages marked as read",
      );
    } catch (error: any) {
      return ApiResponseHelper.error(
        res,
        error.message || "Failed to mark messages as read",
        error.status || 500,
      );
    }
  }

  // DELETE CHAT (hide for the requesting user only)

  async hideConversation(req: Request, res: Response) {
    try {
      const actor = toChatActor(req.user);
      const result = await chatService.hideConversation(actor, req.params.id);

      return ApiResponseHelper.success(
        res,
        result,
        200,
        "Chat removed from your list",
      );
    } catch (error: any) {
      return ApiResponseHelper.error(
        res,
        error.message || "Failed to delete chat",
        error.status || 500,
      );
    }
  }

  // GET UNREAD COUNT

  async getUnreadCount(req: Request, res: Response) {
    try {
      const actor = toChatActor(req.user);
      const count = await chatService.getUnreadTotal(actor);

      return ApiResponseHelper.success(
        res,
        { count },
        200,
        "Unread count fetched successfully",
      );
    } catch (error: any) {
      return ApiResponseHelper.error(
        res,
        error.message || "Failed to fetch unread count",
        error.status || 500,
      );
    }
  }

  // UPLOAD MEDIA (image or video for chat message)

  async uploadMedia(req: Request, res: Response) {
    try {
      const actor = toChatActor(req.user);
      const conversation = await chatService.getConversationForActor(
        actor,
        req.params.id,
      );

      if (!req.file) {
        throw new HttpException(400, "No file uploaded");
      }

      const mediaData = await chatService.saveMediaAttachment(
        actor,
        conversation._id.toString(),
        req.file,
      );

      return ApiResponseHelper.success(
        res,
        mediaData,
        200,
        "Media uploaded successfully",
      );
    } catch (error: any) {
      return ApiResponseHelper.error(
        res,
        error.message || "Failed to upload media",
        error.status || 500,
      );
    }
  }
}
