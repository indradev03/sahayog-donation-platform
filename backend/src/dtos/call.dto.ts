import { z } from "zod";

const objectId = z.string().regex(/^[a-fA-F0-9]{24}$/, "Invalid id");
const callId = z.string().uuid("Invalid call id");

export const StartCallDTO = z.object({
  conversationId: objectId,
  media: z.enum(["audio", "video"]),
});

export const CallIdDTO = z.object({
  callId,
});

// SDP for a video call is a few KB; candidates are tiny. The caps keep a
// client from pushing large payloads through the relay.
const SignalDTO = z.discriminatedUnion("type", [
  z.object({
    type: z.enum(["offer", "answer"]),
    sdp: z.string().min(1).max(16_000),
  }),
  z.object({
    type: z.literal("candidate"),
    candidate: z
      .object({
        candidate: z.string().max(1_000),
        sdpMid: z.string().max(64).nullable().optional(),
        sdpMLineIndex: z.number().int().min(0).max(64).nullable().optional(),
        usernameFragment: z.string().max(256).nullable().optional(),
      })
      .strict(),
  }),
  z.object({
    type: z.literal("state"),
    micOn: z.boolean(),
    camOn: z.boolean(),
  }),
]);

export const CallSignalDTO = z.object({
  callId,
  signal: SignalDTO,
});
