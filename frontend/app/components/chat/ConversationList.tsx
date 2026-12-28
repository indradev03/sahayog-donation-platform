"use client";

import { useEffect, useRef, useState } from "react";
import {
  BadgeCheck,
  Image as ImageIcon,
  MessageCircle,
  MoreVertical,
  Phone,
  PhoneMissed,
  RefreshCw,
  Trash2,
  Video,
} from "lucide-react";
import type { Conversation } from "@/app/lib/api/chat.api";
import { useLanguage } from "@/app/contexts/LanguageContext";
import "@/app/contexts/translations/chat";
import { Skeleton, SkeletonCircle } from "@/app/components/ui/Skeleton";
import ChatAvatar from "./ChatAvatar";
import { describeCall, formatListTime } from "./chatUtils";

interface ConversationListProps {
  conversations: Conversation[];
  activeId: string | null;
  loading: boolean;
  error: string | null;
  // Defaults to "No conversations yet"; overridden for empty search results
  emptyTitle?: string;
  emptyText: string;
  onSelect: (id: string) => void;
  onRetry: () => void;
  // "Delete Chat" from the row's three-dot menu
  onDelete: (conversation: Conversation) => void;
}

export function ConversationListSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className="divide-y divide-slate-100" aria-hidden="true">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 px-4 py-3.5">
          <SkeletonCircle className="w-11 h-11" />
          <div className="flex-1 space-y-2 min-w-0">
            <div className="flex justify-between gap-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-10" />
            </div>
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-3 w-40 max-w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function ConversationList({
  conversations,
  activeId,
  loading,
  error,
  emptyTitle,
  emptyText,
  onSelect,
  onRetry,
  onDelete,
}: ConversationListProps) {
  const { t } = useLanguage();
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close the open menu on outside click or Escape
  useEffect(() => {
    if (!menuFor) return;
    const onPointer = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenuFor(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuFor(null);
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuFor]);

  if (loading) return <ConversationListSkeleton />;

  if (error) {
    return (
      <div className="p-6 text-center space-y-3">
        <p className="text-sm text-red-600">{error}</p>
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 hover:text-emerald-800"
        >
          <RefreshCw size={14} /> {t("chat.tryAgain")}
        </button>
      </div>
    );
  }

  if (conversations.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center text-center px-6 py-16 gap-3">
        <div className="w-14 h-14 rounded-2xl bg-emerald-50 flex items-center justify-center">
          <MessageCircle className="w-7 h-7 text-emerald-700" />
        </div>
        <p className="font-semibold text-gray-800">{emptyTitle || t("chat.empty.title")}</p>
        <p className="text-sm text-gray-500 max-w-xs">{emptyText}</p>
      </div>
    );
  }

  return (
    <ul className="divide-y divide-slate-100">
      {conversations.map((c, index) => {
        const active = c._id === activeId;
        const menuOpen = menuFor === c._id;
        // Open upward near the bottom so the scroll area doesn't clip it
        const openUp = conversations.length > 3 && index >= conversations.length - 2;
        const unread = c.unreadCount > 0 && !active;
        // A call log reads from this user's side ("Missed voice call")
        const callInfo = c.lastMessageCall
          ? describeCall(c.lastMessageCall, c.lastMessageFromMe, t)
          : null;
        const preview = callInfo
          ? [callInfo.title, callInfo.detail].filter(Boolean).join(" · ")
          : c.lastMessageAttachment
            ? c.lastMessageAttachment.fileType === "image"
              ? "📷 Photo"
              : "🎥 Video"
            : c.lastMessage
              ? `${c.lastMessageFromMe ? `${t("chat.you")} ` : ""}${c.lastMessage}`
              : t("chat.newConversation");
        const PreviewIcon = callInfo
          ? callInfo.missed
            ? PhoneMissed
            : c.lastMessageCall?.media === "video"
              ? Video
              : Phone
          : c.lastMessageAttachment
            ? ImageIcon
            : null;

        return (
          <li
            key={c._id}
            className={`relative flex items-center border-l-4 transition-colors duration-150 ${
              active
                ? "bg-emerald-50/80 border-emerald-500"
                : "border-transparent hover:bg-slate-50"
            }`}
          >
            <button
              type="button"
              onClick={() => onSelect(c._id)}
              aria-current={active ? "true" : undefined}
              className="flex-1 min-w-0 flex items-center gap-3 pl-4 pr-1 py-3.5 text-left"
            >
              <ChatAvatar name={c.participant.name} image={c.participant.profileImage} />

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1 min-w-0">
                    <span
                      className={`truncate text-sm ${
                        unread ? "font-bold text-gray-900" : "font-semibold text-gray-800"
                      }`}
                    >
                      {c.participant.name}
                    </span>
                    {c.participant.role === "ngo" && c.participant.isVerified && (
                      <BadgeCheck
                        size={14}
                        className="text-emerald-700 shrink-0"
                        aria-label={t("chat.verified")}
                      />
                    )}
                  </span>
                  <span
                    className={`text-[11px] shrink-0 ${
                      unread ? "text-emerald-700 font-semibold" : "text-gray-500"
                    }`}
                  >
                    {formatListTime(c.lastMessageAt || c.createdAt)}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 mt-0.5">
                  <p
                    className={`text-xs truncate flex items-center gap-1 min-w-0 ${
                      callInfo?.missed
                        ? "text-red-600 font-medium"
                        : unread
                          ? "text-gray-800 font-medium"
                          : "text-gray-500"
                    } ${c.lastMessage ? "" : "italic"}`}
                  >
                    {PreviewIcon && <PreviewIcon size={12} className="shrink-0" aria-hidden="true" />}
                    <span className="truncate">{preview}</span>
                  </p>
                  {unread && (
                    <span className="shrink-0 min-w-5 h-5 px-1.5 rounded-full bg-emerald-700 text-white text-[10px] font-semibold flex items-center justify-center">
                      {c.unreadCount > 99 ? "99+" : c.unreadCount}
                    </span>
                  )}
                </div>
              </div>
            </button>

            {/* Three-dot menu */}
            <div ref={menuOpen ? menuRef : undefined} className="relative shrink-0 pr-2">
              <button
                type="button"
                onClick={() => setMenuFor(menuOpen ? null : c._id)}
                aria-label={t("chat.options")}
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40 ${
                  menuOpen
                    ? "bg-gray-200/80 text-gray-800"
                    : "text-gray-500 hover:bg-gray-200/70 hover:text-gray-700"
                }`}
              >
                <MoreVertical size={16} />
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className={`absolute right-2 z-20 w-44 rounded-xl bg-white border border-slate-200 shadow-lg shadow-slate-900/10 py-1 ${
                    openUp ? "bottom-9" : "top-9"
                  }`}
                >
                  <button
                    type="button"
                    role="menuitem"
                    autoFocus
                    onClick={() => {
                      setMenuFor(null);
                      onDelete(c);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 focus:bg-red-50 focus:outline-none"
                  >
                    <Trash2 size={15} />
                    {t("chat.delete.action")}
                  </button>
                </div>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
