import axios from "axios";
import type { ChatMessage, Conversation } from "@/app/lib/api/chat.api";

// A message as shown in the chat window: server-confirmed, or still local
export type DisplayMessage = ChatMessage & {
  pending?: "sending" | "failed";
  error?: string;
};

const sameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

export const isSameDay = (a: string, b: string) =>
  sameDay(new Date(a), new Date(b));

export const formatTime = (iso: string) =>
  new Date(iso).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

// Inbox timestamp: time today, weekday this week, otherwise a short date
export const formatListTime = (iso: string) => {
  const date = new Date(iso);
  const now = new Date();
  if (sameDay(date, now)) return formatTime(iso);

  const days = (now.getTime() - date.getTime()) / 86_400_000;
  if (days < 7) return date.toLocaleDateString([], { weekday: "short" });
  return date.toLocaleDateString([], { month: "short", day: "numeric" });
};

export const formatDayLabel = (iso: string) =>
  new Date(iso).toLocaleDateString([], {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

// Idempotency key for a send; matches the backend's /^[A-Za-z0-9_-]{8,64}$/
export const newClientMessageId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;

// Merge messages by clientMessageId (or _id), so a pending bubble is replaced
// by its saved copy and duplicates from socket + ack collapse into one
export const mergeMessages = (
  current: DisplayMessage[],
  incoming: DisplayMessage[],
): DisplayMessage[] => {
  const keyOf = (m: DisplayMessage) => m.clientMessageId || m._id;
  const byKey = new Map(current.map((m) => [keyOf(m), m]));

  for (const message of incoming) {
    const existing = byKey.get(keyOf(message));
    // Never downgrade a saved message back to a pending one
    if (existing && !existing.pending && message.pending) continue;
    byKey.set(keyOf(message), message);
  }

  return Array.from(byKey.values()).sort((a, b) => {
    // Unsaved messages stay at the bottom in the order they were typed
    if (!!a.pending !== !!b.pending) return a.pending ? 1 : -1;
    const diff = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    return diff !== 0 ? diff : a._id.localeCompare(b._id);
  });
};

// Inbox order: most recent activity first
export const sortConversations = (list: Conversation[]) =>
  [...list].sort(
    (a, b) =>
      new Date(b.lastMessageAt || b.createdAt).getTime() -
      new Date(a.lastMessageAt || a.createdAt).getTime(),
  );

// Server-provided error text (API envelope `message`), if any
export const apiErrorMessage = (err: unknown): string | undefined => {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as { message?: string } | undefined;
    return data?.message;
  }
  return err instanceof Error && err.message ? err.message : undefined;
};

export const apiErrorStatus = (err: unknown): number | undefined =>
  axios.isAxiosError(err) ? err.response?.status : undefined;
