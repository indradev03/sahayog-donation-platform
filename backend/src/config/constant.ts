
export const MONGODB_URI: string =
  process.env.MONGODB_URI || "mongodb://localhost:27017/sewasetu";

export const SECRET_KEY: string =
  process.env.SECRET_KEY || "sewasetu_secret_key";

export const JWT_EXPIRES_IN: string =
  process.env.JWT_EXPIRES_IN || "7d";

// Frontend origins allowed to call the API and open Socket.IO connections.
// FRONTEND_URL is the primary deployment; ALLOWED_ORIGINS adds extra ones
// (comma separated), e.g. a Vercel preview URL.
export const ALLOWED_ORIGINS: string[] = Array.from(
  new Set(
    [
      process.env.FRONTEND_URL || "http://localhost:3000",
      "https://sarojkumarayer.com.np",
      ...(process.env.ALLOWED_ORIGINS || "").split(","),
    ]
      .map((origin) => origin.trim().replace(/\/+$/, ""))
      .filter(Boolean),
  ),
);

// ── Google sign-in
// OAuth client ID(s) from Google Cloud Console (comma separated if the web
// app uses more than one). Must match NEXT_PUBLIC_GOOGLE_CLIENT_ID on the
// frontend. Not a secret; no client secret is needed for ID-token sign-in.
export const googleClientIds = (): string[] =>
  (process.env.GOOGLE_CLIENT_ID || "")
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean);

// ── Chat
// Longest message body accepted, in characters (after trimming)
export const CHAT_MESSAGE_MAX_LENGTH: number =
  Number(process.env.CHAT_MESSAGE_MAX_LENGTH) || 2000;

// Whether donor and NGO can keep messaging after the donation is completed.
// History stays readable either way.
export const CHAT_ALLOW_MESSAGES_AFTER_COMPLETION: boolean =
  (process.env.CHAT_ALLOW_MESSAGES_AFTER_COMPLETION || "true").toLowerCase() !==
  "false";

// Flood protection: at most CHAT_RATE_LIMIT_MAX messages per user per window
export const CHAT_RATE_LIMIT_MAX: number =
  Number(process.env.CHAT_RATE_LIMIT_MAX) || 15;

export const CHAT_RATE_LIMIT_WINDOW_MS: number =
  Number(process.env.CHAT_RATE_LIMIT_WINDOW_MS) || 10_000;

// ── Chat Media Uploads
// Maximum file size for image uploads (in bytes)
export const CHAT_MEDIA_MAX_IMAGE_SIZE: number =
  Number(process.env.CHAT_MEDIA_MAX_IMAGE_SIZE) || 10 * 1024 * 1024; // 10MB default

// Maximum file size for video uploads (in bytes)
export const CHAT_MEDIA_MAX_VIDEO_SIZE: number =
  Number(process.env.CHAT_MEDIA_MAX_VIDEO_SIZE) || 50 * 1024 * 1024; // 50MB default

// ── Calls (WebRTC audio/video, signalled over Socket.IO)
const csv = (value: string | undefined) =>
  (value || "")
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);

// How long an unanswered call rings before it counts as missed
export const CALL_RING_TIMEOUT_MS: number =
  Number(process.env.CALL_RING_TIMEOUT_MS) || 30_000;

// Ring-spam protection: calls a user may start per minute
export const CALL_START_RATE_LIMIT_MAX: number =
  Number(process.env.CALL_START_RATE_LIMIT_MAX) || 5;

// Public STUN server(s) for discovering each peer's public address
export const STUN_URLS: string[] = csv(
  process.env.STUN_URLS || "stun:stun.l.google.com:19302,stun:stun1.l.google.com:19302",
);

// Optional TURN relay for peers that can't connect directly (strict NATs,
// mobile networks). e.g. "turn:turn.example.com:3478,turns:turn.example.com:5349"
export const TURN_URLS: string[] = csv(process.env.TURN_URLS);

// Preferred: coturn's shared secret (use-auth-secret). Each call gets
// short-lived credentials, so no long-term password reaches the browser.
export const TURN_SECRET: string = process.env.TURN_SECRET || "";
export const TURN_CREDENTIAL_TTL_SECONDS: number =
  Number(process.env.TURN_CREDENTIAL_TTL_SECONDS) || 3600;

// Fallback: a fixed TURN username/password (e.g. from a hosted TURN provider)
export const TURN_USERNAME: string = process.env.TURN_USERNAME || "";
export const TURN_CREDENTIAL: string = process.env.TURN_CREDENTIAL || "";
