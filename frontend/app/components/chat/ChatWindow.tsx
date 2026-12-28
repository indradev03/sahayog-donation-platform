"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  KeyboardEvent,
} from "react";
import {
  AlertCircle,
  ArrowLeft,
  BadgeCheck,
  Check,
  CheckCheck,
  Clock,
  Loader2,
  Lock,
  MessageCircle,
  Phone,
  PhoneIncoming,
  PhoneMissed,
  PhoneOutgoing,
  RotateCw,
  SendHorizontal,
  Video,
  WifiOff,
} from "lucide-react";
import MediaUpload from "./MediaUpload";
import MediaMessage from "./MediaMessage";
import { toast } from "react-toastify";
import { useLanguage } from "@/app/contexts/LanguageContext";
import "@/app/contexts/translations/chat";
import { useChat } from "@/app/lib/context/ChatContext";
import { isTerminal, useCall } from "@/app/lib/context/CallContext";
import { Skeleton } from "@/app/components/ui/Skeleton";
import {
  CHAT_MESSAGE_MAX_LENGTH,
  getMessagesApi,
  markConversationReadApi,
  sendMessageApi,
  type ChatMessage,
  type ChatRole,
  type Conversation,
  type MessageNewEvent,
  type MessageReadEvent,
  type SocketAck,
} from "@/app/lib/api/chat.api";
import ChatAvatar from "./ChatAvatar";
import ParticipantProfilePanel from "./ParticipantProfilePanel";
import {
  apiErrorMessage,
  apiErrorStatus,
  DisplayMessage,
  describeCall,
  formatDayLabel,
  formatTime,
  isSameDay,
  mergeMessages,
  newClientMessageId,
} from "./chatUtils";

const PAGE_SIZE = 30;
const ACK_TIMEOUT_MS = 8000;

// Error from the server (ack or REST) with its HTTP-style status
class SendError extends Error {
  constructor(message: string, public status?: number) {
    super(message);
  }
}

interface ChatWindowProps {
  conversation: Conversation;
  myRole: ChatRole;
  onBack: () => void;
  // Ask the parent to refetch this conversation (e.g. after it was closed)
  onStale: () => void;
}

function MessagesSkeleton() {
  const rows = [
    { mine: false, w: "w-48" },
    { mine: true, w: "w-56" },
    { mine: false, w: "w-64" },
    { mine: true, w: "w-40" },
    { mine: false, w: "w-52" },
  ];
  return (
    <div className="space-y-4 p-4" aria-hidden="true">
      {rows.map((r, i) => (
        <div key={i} className={`flex ${r.mine ? "justify-end" : "justify-start"}`}>
          <Skeleton className={`h-12 ${r.w} max-w-[75%] rounded-2xl`} />
        </div>
      ))}
    </div>
  );
}

export default function ChatWindow({
  conversation,
  myRole,
  onBack,
  onStale,
}: ChatWindowProps) {
  const { t } = useLanguage();
  const { socket, connected } = useChat();
  const conversationId = conversation._id;
  const otherId = conversation.participant._id;

  const [messages, setMessages] = useState<DisplayMessage[]>([]);
  const [loading, setLoading] = useState(true);
  // Set when the history failed to load; message is the server's, if any
  const [loadError, setLoadError] = useState<{ message?: string } | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [cursor, setCursor] = useState<string | null>(null);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [draft, setDraft] = useState("");
  const [profileOpen, setProfileOpen] = useState(false);
  const [pendingAttachment, setPendingAttachment] = useState<any>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  // How to adjust scroll after the next render
  const scrollIntent = useRef<
    { type: "bottom" } | { type: "preserve"; fromBottom: number } | null
  >(null);
  const readTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasConnectedRef = useRef(connected);

  // Live refs so socket listeners never see stale values
  const liveRef = useRef({ socket, connected, onStale });
  useEffect(() => {
    liveRef.current = { socket, connected, onStale };
  });

  const isNearBottom = () => {
    const el = scrollRef.current;
    return !el || el.scrollHeight - el.scrollTop - el.clientHeight < 120;
  };

  // ── Mark as read (debounced; via socket when connected, else REST)
  const markRead = useCallback(() => {
    if (readTimer.current) clearTimeout(readTimer.current);
    readTimer.current = setTimeout(() => {
      if (typeof document !== "undefined" && document.hidden) return;
      const { socket: s, connected: online } = liveRef.current;
      if (s && online) {
        s.emit("message:read", { conversationId }, () => undefined);
      } else {
        markConversationReadApi(conversationId).catch(() => undefined);
      }
    }, 300);
  }, [conversationId]);

  // ── Load newest page (initial load, and to fill gaps after reconnecting)
  const loadLatest = useCallback(
    (initial: boolean) =>
      getMessagesApi(conversationId, undefined, PAGE_SIZE)
        .then((res) => {
          if (initial || isNearBottom()) scrollIntent.current = { type: "bottom" };
          setMessages((prev) => mergeMessages(prev, res.data.messages));
          if (initial) {
            setLoadError(null);
            setHasMore(res.data.hasMore);
            setCursor(res.data.nextCursor);
          }
          markRead();
        })
        .catch((err) => {
          if (initial) setLoadError({ message: apiErrorMessage(err) });
        })
        .finally(() => {
          if (initial) setLoading(false);
        }),
    [conversationId, markRead],
  );

  // The parent keys this component by conversation, so this runs once per chat
  useEffect(() => {
    loadLatest(true);
    return () => {
      if (readTimer.current) clearTimeout(readTimer.current);
    };
  }, [loadLatest]);

  const retryLoad = () => {
    setLoading(true);
    setLoadError(null);
    loadLatest(true);
  };

  // ── Join the conversation room; re-join (and catch up) after reconnects
  useEffect(() => {
    if (!socket || !connected) return;

    socket.emit("conversation:join", { conversationId }, (ack: SocketAck<unknown>) => {
      if (!ack?.ok && ack?.status === 404) liveRef.current.onStale();
    });

    // A reconnect may have missed messages — merge the latest page
    if (hasConnectedRef.current === false) loadLatest(false);
    hasConnectedRef.current = true;

    return () => {
      socket.emit("conversation:leave", { conversationId });
    };
  }, [socket, connected, conversationId, loadLatest]);

  useEffect(() => {
    if (!connected) hasConnectedRef.current = false;
  }, [connected]);

  // ── Real-time events
  useEffect(() => {
    if (!socket) return;

    const onNew = (event: MessageNewEvent) => {
      if (event.conversationId !== conversationId) return;
      if (isNearBottom() || event.message.senderRole === myRole) {
        scrollIntent.current = { type: "bottom" };
      }
      setMessages((prev) => mergeMessages(prev, [event.message]));
      if (event.message.senderRole !== myRole) markRead();
    };

    // The other participant read our messages
    const onRead = (event: MessageReadEvent) => {
      if (event.conversationId !== conversationId || event.readerId !== otherId) return;
      const readAt = new Date(event.readAt).getTime();
      const since = event.since ? new Date(event.since).getTime() : -Infinity;
      setMessages((prev) =>
        prev.map((m) =>
          m.senderRole === myRole &&
          !m.pending &&
          !m.readBy.includes(event.readerId) &&
          new Date(m.createdAt).getTime() > since &&
          new Date(m.createdAt).getTime() <= readAt
            ? { ...m, readBy: [...m.readBy, event.readerId] }
            : m,
        ),
      );
    };

    socket.on("message:new", onNew);
    socket.on("message:read", onRead);
    return () => {
      socket.off("message:new", onNew);
      socket.off("message:read", onRead);
    };
  }, [socket, conversationId, myRole, otherId, markRead]);

  // Mark as read when the tab becomes visible again
  useEffect(() => {
    const onVisible = () => {
      if (!document.hidden) markRead();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [markRead]);

  // ── Apply scroll intent after render
  useLayoutEffect(() => {
    const el = scrollRef.current;
    const intent = scrollIntent.current;
    if (!el || !intent) return;
    if (intent.type === "bottom") el.scrollTop = el.scrollHeight;
    else el.scrollTop = el.scrollHeight - intent.fromBottom;
    scrollIntent.current = null;
  }, [messages]);

  // ── Older history
  const loadOlder = async () => {
    if (!cursor || loadingOlder) return;
    setLoadingOlder(true);
    try {
      const res = await getMessagesApi(conversationId, cursor, PAGE_SIZE);
      const el = scrollRef.current;
      if (el) scrollIntent.current = { type: "preserve", fromBottom: el.scrollHeight - el.scrollTop };
      setMessages((prev) => mergeMessages(prev, res.data.messages));
      setHasMore(res.data.hasMore);
      setCursor(res.data.nextCursor);
    } catch (err) {
      toast.error(apiErrorMessage(err) || t("chat.error.messages"));
    } finally {
      setLoadingOlder(false);
    }
  };

  // ── Send (socket with ack when online, REST otherwise; both idempotent
  //    through clientMessageId, so a retry never creates a duplicate)
  const deliver = async (
    text: string,
    clientMessageId: string,
    type: "text" | "image" | "video" = "text",
    attachment?: any,
  ): Promise<ChatMessage> => {
    const { socket: s, connected: online } = liveRef.current;

    const payload: any = {
      conversationId,
      message: text,
      clientMessageId,
      type,
    };
    if (attachment) {
      payload.attachment = attachment;
    }

    if (s && online) {
      return new Promise((resolve, reject) => {
        s.timeout(ACK_TIMEOUT_MS).emit(
          "message:send",
          payload,
          (err: Error | null, ack: SocketAck<ChatMessage>) => {
            if (err) return reject(new SendError(t("chat.failed")));
            if (ack.ok) resolve(ack.data);
            else reject(new SendError(ack.error, ack.status));
          },
        );
      });
    }

    try {
      return (await sendMessageApi(conversationId, text, clientMessageId)).data;
    } catch (err) {
      throw new SendError(apiErrorMessage(err) || t("chat.failed"), apiErrorStatus(err));
    }
  };

  const send = async (
    text: string,
    clientMessageId = newClientMessageId(),
    type: "text" | "image" | "video" = "text",
    attachment?: any,
  ) => {
    const pending: DisplayMessage = {
      _id: `local-${clientMessageId}`,
      conversationId,
      senderId: "",
      senderRole: myRole,
      message: text,
      type,
      ...(attachment && { attachment }),
      clientMessageId,
      readBy: [],
      createdAt: new Date().toISOString(),
      pending: "sending",
    };
    scrollIntent.current = { type: "bottom" };
    setMessages((prev) => mergeMessages(prev, [pending]));

    try {
      const saved = await deliver(text, clientMessageId, type, attachment);
      setMessages((prev) => mergeMessages(prev, [saved]));
    } catch (err) {
      const message = apiErrorMessage(err) || t("chat.failed");
      const status = err instanceof SendError ? err.status : undefined;
      setMessages((prev) =>
        prev.map((m) =>
          m.clientMessageId === clientMessageId && m.pending
            ? { ...m, pending: "failed", error: message }
            : m,
        ),
      );
      toast.error(message);
      // Closed / no longer accessible → refresh the conversation state
      if (status === 403 || status === 404) onStale();
    }
  };

  const submit = async (textOverride?: string, attachmentOverride?: any) => {
    const text = (textOverride || draft).trim();
    const attachment = attachmentOverride || pendingAttachment;

    if ((!text && !attachment) || !conversation.canSend) return;
    if (text && text.length > CHAT_MESSAGE_MAX_LENGTH) return;

    setDraft("");
    setPendingAttachment(null);

    if (attachment) {
      // Send media message
      await send(text, undefined, "image", attachment);
    } else {
      // Send text message
      send(text);
    }
    inputRef.current?.focus();
  };

  const retry = (m: DisplayMessage) => {
    if (!m.clientMessageId) return;
    send(m.message, m.clientMessageId);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submit();
    }
  };

  // Auto-grow the textarea up to a few lines
  useLayoutEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 140)}px`;
  }, [draft]);

  const { participant } = conversation;

  // Why calling is unavailable right now (shown as the button tooltip)
  const { call, startCall } = useCall();
  const callBlocked = !participant._id
    ? t("call.blocked.deleted")
    : !conversation.canSend
      ? t("call.blocked.closed")
      : !connected
        ? t("call.error.offline")
        : call && !isTerminal(call.status)
          ? t("call.blocked.inCall")
          : null;
  const remaining = CHAT_MESSAGE_MAX_LENGTH - draft.length;

  return (
    // Wide screens: chat and profile side by side. Narrower: the profile
    // slides over the chat.
    <div className="flex h-full min-h-0">
      <section className="flex-1 min-w-0 flex flex-col h-full min-h-0 bg-white" aria-label={participant.name}>
      {/* ── Header */}
      <header className="shrink-0 flex items-center gap-3 px-3 sm:px-5 py-3 border-b border-slate-100">
        <button
          type="button"
          onClick={onBack}
          aria-label={t("chat.back")}
          className="md:hidden flex items-center justify-center w-9 h-9 rounded-full hover:bg-gray-100 text-gray-600"
        >
          <ArrowLeft size={18} />
        </button>

        {/* Name and photo open the participant's profile */}
        <button
          type="button"
          onClick={() => setProfileOpen((open) => !open)}
          aria-label={t("chat.profile.open", { name: participant.name })}
          aria-expanded={profileOpen}
          className="flex-1 min-w-0 flex items-center gap-3 -my-1 py-1 pr-2 rounded-xl text-left hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40 transition-colors"
        >
          <ChatAvatar name={participant.name} image={participant.profileImage} size="sm" />

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 min-w-0">
              <h2 className="font-semibold text-gray-900 truncate">{participant.name}</h2>
              {participant.role === "ngo" && participant.isVerified && (
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded-full shrink-0">
                  <BadgeCheck size={11} /> <span className="hidden sm:inline">{t("chat.verified")}</span>
                </span>
              )}
            </div>
            {connected ? (
              <p className="text-[11px] text-gray-500">{t("chat.profile.hint")}</p>
            ) : (
              <p className="flex items-center gap-1 text-[11px] text-amber-700">
                <WifiOff size={11} /> {t("chat.reconnecting")}
              </p>
            )}
          </div>
        </button>

        {/* Audio / video call */}
        <div className="flex items-center gap-1 shrink-0">
          {(["audio", "video"] as const).map((media) => (
            <button
              key={media}
              type="button"
              onClick={() => startCall(conversation, media)}
              disabled={!!callBlocked}
              aria-label={t(media === "video" ? "call.startVideo" : "call.startAudio")}
              title={callBlocked || t(media === "video" ? "call.startVideo" : "call.startAudio")}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-emerald-700 hover:bg-emerald-50 disabled:text-gray-300 disabled:hover:bg-transparent disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40 transition-colors"
            >
              {media === "video" ? <Video size={19} /> : <Phone size={18} />}
            </button>
          ))}
        </div>
      </header>

      {/* ── Messages */}
      <div
        ref={scrollRef}
        className="flex-1 min-h-0 overflow-y-auto px-3 sm:px-5 py-4 bg-gradient-to-b from-emerald-50/40 to-white"
        role="log"
        aria-live="polite"
        aria-busy={loading}
      >
        {loading ? (
          <MessagesSkeleton />
        ) : loadError ? (
          <div className="h-full flex flex-col items-center justify-center gap-3 text-center">
            <AlertCircle className="w-8 h-8 text-red-600" />
            <p className="text-sm text-red-600">
              {loadError.message || t("chat.error.messages")}
            </p>
            <button
              type="button"
              onClick={retryLoad}
              className="text-sm font-medium text-emerald-700 hover:text-emerald-800"
            >
              {t("chat.tryAgain")}
            </button>
          </div>
        ) : messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center gap-2 text-center px-6">
            <div className="w-14 h-14 rounded-2xl bg-emerald-100/70 flex items-center justify-center">
              <MessageCircle className="w-7 h-7 text-emerald-700" />
            </div>
            <p className="font-semibold text-gray-800">{t("chat.noMessages")}</p>
            <p className="text-sm text-gray-500">{t("chat.noMessagesDesc")}</p>
          </div>
        ) : (
          <div className="space-y-1.5">
            {hasMore && (
              <div className="flex justify-center pb-2">
                <button
                  type="button"
                  onClick={loadOlder}
                  disabled={loadingOlder}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 bg-white border border-emerald-200 rounded-full px-3 py-1.5 hover:bg-emerald-50 disabled:opacity-60"
                >
                  {loadingOlder && <Loader2 size={12} className="animate-spin" />}
                  {t("chat.loadOlder")}
                </button>
              </div>
            )}

            {messages.map((m, i) => {
              const mine = m.senderRole === myRole;
              const prev = messages[i - 1];
              const newDay = !prev || !isSameDay(prev.createdAt, m.createdAt);
              const isCall = m.type === "call" && !!m.call;
              const grouped =
                !newDay && prev && prev.senderRole === m.senderRole && !isCall && prev.type !== "call";
              const seen = mine && !m.pending && !!otherId && m.readBy.includes(otherId);
              const callInfo = isCall ? describeCall(m.call!, mine, t) : null;
              const CallIcon = !callInfo
                ? null
                : callInfo.missed
                  ? PhoneMissed
                  : m.call!.media === "video"
                    ? Video
                    : mine
                      ? PhoneOutgoing
                      : PhoneIncoming;

              return (
                <div key={m.clientMessageId || m._id}>
                  {newDay && (
                    <div className="flex justify-center my-3">
                      <span className="text-[11px] font-medium text-gray-500 bg-white/90 border border-slate-100 rounded-full px-3 py-1 shadow-sm">
                        {formatDayLabel(m.createdAt)}
                      </span>
                    </div>
                  )}
                  {callInfo && CallIcon ? (
                    // Call history entry
                    <div className={`flex ${mine ? "justify-end" : "justify-start"} pt-1.5`}>
                      <div className="flex items-center gap-3 max-w-[85%] sm:max-w-[70%] rounded-2xl bg-white border border-slate-200 shadow-sm pl-3 pr-2 py-2">
                        <span
                          className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                            callInfo.missed ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-700"
                          }`}
                          aria-hidden="true"
                        >
                          <CallIcon size={17} />
                        </span>
                        <div className="min-w-0">
                          <p className={`text-sm font-medium ${callInfo.missed ? "text-red-600" : "text-gray-800"}`}>
                            {callInfo.title}
                          </p>
                          <p className="text-[11px] text-gray-500">
                            {[callInfo.detail, formatTime(m.createdAt)].filter(Boolean).join(" · ")}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => startCall(conversation, m.call!.media)}
                          disabled={!!callBlocked}
                          aria-label={t("call.log.callBack")}
                          title={callBlocked || t("call.log.callBack")}
                          className="ml-1 w-8 h-8 rounded-full flex items-center justify-center text-emerald-700 hover:bg-emerald-50 disabled:text-gray-300 disabled:hover:bg-transparent disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40 shrink-0"
                        >
                          {m.call!.media === "video" ? <Video size={16} /> : <Phone size={15} />}
                        </button>
                      </div>
                    </div>
                  ) : (
                  <div className={`flex ${mine ? "justify-end" : "justify-start"} ${grouped ? "" : "pt-1.5"}`}>
                    <div className={`max-w-[80%] sm:max-w-[70%] flex flex-col ${mine ? "items-end" : "items-start"}`}>
                      {/* Media attachment */}
                      {m.attachment && (
                        <div className="mb-2">
                          <MediaMessage attachment={m.attachment} caption={m.message} />
                        </div>
                      )}

                      {/* Text message or caption */}
                      {m.message && (
                        <div
                          className={`px-3.5 py-2 text-sm leading-relaxed whitespace-pre-wrap [overflow-wrap:anywhere] shadow-sm transition-opacity ${
                            !mine
                              ? "rounded-2xl rounded-bl-md bg-white text-gray-800 border border-slate-100"
                              : m.pending === "failed"
                                ? "rounded-2xl rounded-br-md text-white bg-gradient-to-br from-red-500 to-rose-500"
                                : `rounded-2xl rounded-br-md text-white bg-gradient-to-br from-emerald-600 to-green-600 ${
                                    m.pending === "sending" ? "opacity-70" : ""
                                  }`
                          }`}
                        >
                          {m.message}
                        </div>
                      )}

                      <div className="flex items-center gap-1 mt-0.5 px-1 text-[10px] text-gray-500">
                        {m.pending === "failed" ? (
                          <button
                            type="button"
                            onClick={() => retry(m)}
                            className="inline-flex items-center gap-1 text-red-600 font-medium hover:underline"
                            title={m.error}
                          >
                            <AlertCircle size={11} /> {t("chat.failed")} · <RotateCw size={10} /> {t("chat.retry")}
                          </button>
                        ) : m.pending === "sending" ? (
                          <span className="inline-flex items-center gap-1">
                            <Clock size={10} /> {t("chat.sending")}
                          </span>
                        ) : (
                          <>
                            <span>{formatTime(m.createdAt)}</span>
                            {mine &&
                              (seen ? (
                                <CheckCheck size={13} className="text-emerald-700" aria-label={t("chat.seen")} />
                              ) : (
                                <Check size={13} aria-label={t("chat.sent")} />
                              ))}
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Composer / read-only notice */}
      {conversation.canSend ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
          className="shrink-0 border-t border-slate-100 px-3 sm:px-5 py-3 bg-white relative"
        >
          <div className="flex items-end gap-2">
            <MediaUpload
              conversationId={conversationId}
              onMediaUploaded={(attachment, caption) => {
                setPendingAttachment(attachment);
                setDraft(caption);
                submit(caption, attachment);
              }}
              disabled={loading || !!loadError}
            />
            <label htmlFor="chat-input" className="sr-only">
              {t("chat.inputPlaceholder")}
            </label>
            <textarea
              id="chat-input"
              ref={inputRef}
              rows={1}
              value={draft}
              maxLength={CHAT_MESSAGE_MAX_LENGTH}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder={t("chat.inputPlaceholder")}
              disabled={loading || !!loadError}
              className="flex-1 resize-none rounded-2xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm text-gray-800 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 focus:bg-white transition disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={(!draft.trim() && !pendingAttachment) || loading || !!loadError}
              aria-label={t("chat.send")}
              className="shrink-0 w-11 h-11 rounded-full flex items-center justify-center text-white bg-gradient-to-r from-emerald-700 to-green-700 shadow-md shadow-emerald-500/20 transition hover:scale-[1.04] active:scale-95 disabled:opacity-50 disabled:hover:scale-100 disabled:cursor-not-allowed"
            >
              <SendHorizontal size={18} />
            </button>
          </div>
          {remaining <= 200 && (
            <p className={`text-[11px] mt-1 px-2 ${remaining <= 20 ? "text-red-600" : "text-gray-500"}`}>
              {t("chat.charsLeft", { count: remaining })}
            </p>
          )}
        </form>
      ) : (
        <div className="shrink-0 border-t border-slate-100 px-4 py-3 bg-gray-50 flex items-start gap-2 text-sm text-gray-600">
          <Lock size={15} className="mt-0.5 shrink-0 text-gray-500" />
          <p>{t(conversation.status === "completed" ? "chat.completedReadOnly" : "chat.closed")}</p>
        </div>
      )}
      </section>

      {profileOpen && (
        <ParticipantProfilePanel
          conversationId={conversationId}
          participant={participant}
          onClose={() => setProfileOpen(false)}
        />
      )}
    </div>
  );
}
