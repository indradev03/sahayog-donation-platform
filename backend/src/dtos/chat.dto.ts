import { z } from "zod";
import { CHAT_MESSAGE_MAX_LENGTH } from "../config/constant";

const objectId = z
  .string()
  .regex(/^[a-fA-F0-9]{24}$/, "Invalid id");

// Shared by the REST endpoint and the socket "message:send" event
export const SendMessageDTO = z.object({
  message: z
    .string({ error: "Message is required" })
    .trim()
    .max(
      CHAT_MESSAGE_MAX_LENGTH,
      `Message cannot exceed ${CHAT_MESSAGE_MAX_LENGTH} characters`,
    )
    .optional(),
  clientMessageId: z
    .string()
    .regex(/^[A-Za-z0-9_-]{8,64}$/, "Invalid client message id")
    .optional(),
  type: z.enum(["text", "image", "video"]).default("text"),
  attachment: z
    .object({
      url: z.string().url("Invalid attachment URL"),
      fileType: z.enum(["image", "video"]),
      mimeType: z.string(),
      sizeBytes: z.number().min(0),
      width: z.number().optional(),
      height: z.number().optional(),
      durationSec: z.number().optional(),
      publicId: z.string().optional(),
    })
    .optional(),
});

export type SendMessageType = z.infer<typeof SendMessageDTO>;

export const SocketSendMessageDTO = SendMessageDTO.extend({
  conversationId: objectId,
});

export const ConversationIdDTO = z.object({
  conversationId: objectId,
});

export const ObjectIdDTO = objectId;

export const ListConversationsQueryDTO = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export const ListMessagesQueryDTO = z.object({
  before: objectId.optional(),
  limit: z.coerce.number().int().min(1).max(100).default(30),
});
