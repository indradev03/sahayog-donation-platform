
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
