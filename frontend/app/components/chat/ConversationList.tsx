"use client";

import { BadgeCheck, MessageCircle, RefreshCw } from "lucide-react";
import type { Conversation } from "@/app/lib/api/chat.api";
import { useLanguage } from "@/app/contexts/LanguageContext";
import { Skeleton, SkeletonCircle } from "@/app/components/ui/Skeleton";
import ChatAvatar from "./ChatAvatar";
import { formatListTime } from "./chatUtils";

interface ConversationListProps {
  conversations: Conversation[];
  activeId: string | null;
  loading: boolean;
  error: string | null;
  emptyText: string;
  onSelect: (id: string) => void;
  onRetry: () => void;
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
  emptyText,
  onSelect,
  onRetry,
}: ConversationListProps) {
  const { t } = useLanguage();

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
          <MessageCircle className="w-7 h-7 text-emerald-600" />
        </div>
        <p className="font-semibold text-gray-800">{t("chat.empty.title")}</p>
        <p className="text-sm text-gray-500 max-w-xs">{emptyText}</p>
      </div>
    );
  }

  return (
    <ul className="divide-y divide-slate-100">
      {conversations.map((c) => {
        const active = c._id === activeId;
        const unread = c.unreadCount > 0 && !active;
        const preview = c.lastMessage
          ? `${c.lastMessageFromMe ? `${t("chat.you")} ` : ""}${c.lastMessage}`
          : t("chat.newConversation");

        return (
          <li key={c._id}>
            <button
              type="button"
              onClick={() => onSelect(c._id)}
              aria-current={active ? "true" : undefined}
              className={`w-full flex items-center gap-3 px-4 py-3.5 text-left transition-colors duration-150 border-l-4 ${
                active
                  ? "bg-emerald-50/80 border-emerald-500"
                  : "border-transparent hover:bg-slate-50"
              }`}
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
                        className="text-emerald-600 shrink-0"
                        aria-label={t("chat.verified")}
                      />
                    )}
                  </span>
                  <span
                    className={`text-[11px] shrink-0 ${
                      unread ? "text-emerald-700 font-semibold" : "text-gray-400"
                    }`}
                  >
                    {formatListTime(c.lastMessageAt || c.createdAt)}
                  </span>
                </div>

                <p className="text-xs text-emerald-700/80 font-medium truncate mt-0.5">
                  {c.donation.title}
                  {c.status !== "active" && (
                    <span className="ml-1.5 text-gray-400 font-normal">
                      · {t(c.status === "completed" ? "chat.status.completed" : "chat.status.closed")}
                    </span>
                  )}
                </p>

                <div className="flex items-center justify-between gap-2 mt-0.5">
                  <p
                    className={`text-xs truncate ${
                      unread ? "text-gray-800 font-medium" : "text-gray-500"
                    } ${c.lastMessage ? "" : "italic"}`}
                  >
                    {preview}
                  </p>
                  {unread && (
                    <span className="shrink-0 min-w-5 h-5 px-1.5 rounded-full bg-emerald-600 text-white text-[10px] font-semibold flex items-center justify-center">
                      {c.unreadCount > 99 ? "99+" : c.unreadCount}
                    </span>
                  )}
                </div>
              </div>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
