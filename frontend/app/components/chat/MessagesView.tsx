"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { MessageCircle, Search, X } from "lucide-react";
import { toast } from "react-toastify";
import { useLanguage } from "@/app/contexts/LanguageContext";
import { useChat } from "@/app/lib/context/ChatContext";
import { Skeleton, SkeletonRegion } from "@/app/components/ui/Skeleton";
import {
  getConversationApi,
  getConversationForDonationApi,
  getConversationsApi,
  hideConversationApi,
  type ChatRole,
  type Conversation,
  type ConversationHiddenEvent,
} from "@/app/lib/api/chat.api";
import DeleteConfirmationModal from "@/app/(_dashboard)/admin/components/donation/DeleteConfirmationModal";
import ConversationList, { ConversationListSkeleton } from "./ConversationList";
import ChatWindow from "./ChatWindow";
import { apiErrorMessage, sortConversations } from "./chatUtils";

// Page shell shared by the full view and its Suspense fallback
function Shell({ children, header }: { children: React.ReactNode; header: React.ReactNode }) {
  return (
    <div className="w-full max-w-8xl mx-auto h-[calc(100dvh-4rem)] flex flex-col py-6 px-2">
      <div className="shrink-0 space-y-1">{header}</div>
      <div className="flex-1 min-h-0 mt-4 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex">
        {children}
      </div>
    </div>
  );
}

export function MessagesViewSkeleton() {
  return (
    <SkeletonRegion>
      <Shell
        header={
          <>
            <Skeleton className="h-9 w-48" />
            <Skeleton className="h-4 w-80 max-w-full mt-2" />
          </>
        }
      >
        <div className="w-full md:w-80 lg:w-96 border-r border-slate-100">
          <ConversationListSkeleton />
        </div>
        <div className="hidden md:block flex-1" />
      </Shell>
    </SkeletonRegion>
  );
}

export default function MessagesView({ role }: { role: ChatRole }) {
  const { t } = useLanguage();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { socket, connected, setUnreadTotal } = useChat();

  const basePath = `/${role}/messages`;
  const activeId = searchParams.get("c");
  const donationParam = searchParams.get("donation");

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  // Set when the list failed to load; message is the server's, if any
  const [error, setError] = useState<{ message?: string } | null>(null);
  const wasConnected = useRef(connected);

  // Latest translator for async callbacks, without re-running effects
  const tRef = useRef(t);
  useEffect(() => {
    tRef.current = t;
  });

  // "Delete Chat" state
  const [deleteTarget, setDeleteTarget] = useState<Conversation | null>(null);
  const [deleting, setDeleting] = useState(false);
  // Filters the loaded chats by the other person's name or donation title
  const [query, setQuery] = useState("");
  // Chats this user just hid; stops a deep link from re-fetching one while
  // the URL is still being cleared. A new message (conversation:updated)
  // or reopening from a donation takes an id back out.
  const hiddenIds = useRef(new Set<string>());

  const upsert = useCallback((conversation: Conversation) => {
    setConversations((prev) =>
      sortConversations([conversation, ...prev.filter((c) => c._id !== conversation._id)]),
    );
  }, []);

  // `background` refreshes keep the current list visible if they fail
  const fetchConversations = useCallback(
    (background = false) =>
      getConversationsApi(1, 50)
        .then((res) => {
          setConversations(sortConversations(res.data));
          setError(null);
        })
        .catch((err) => {
          if (!background) setError({ message: apiErrorMessage(err) });
        })
        .finally(() => setLoading(false)),
    [],
  );

  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  const select = useCallback(
    (id: string | null) => {
      router.replace(id ? `${basePath}?c=${id}` : basePath, { scroll: false });
    },
    [router, basePath],
  );

  // "Message NGO" / "Message Donor" links arrive as ?donation=<id>
  useEffect(() => {
    if (!donationParam) return;
    let cancelled = false;
    getConversationForDonationApi(donationParam)
      .then((res) => {
        if (cancelled) return;
        // The server restores a hidden chat when it is opened from a donation
        hiddenIds.current.delete(res.data._id);
        upsert(res.data);
        select(res.data._id);
      })
      .catch((err) => {
        if (cancelled) return;
        toast.error(apiErrorMessage(err) || tRef.current("chat.error.noConversation"));
        select(null);
      });
    return () => {
      cancelled = true;
    };
  }, [donationParam, upsert, select]);

  // Deep link to a conversation that isn't in the loaded page
  const activeLoaded = conversations.some((c) => c._id === activeId);
  useEffect(() => {
    if (!activeId || loading || activeLoaded || hiddenIds.current.has(activeId)) return;
    let cancelled = false;
    getConversationApi(activeId)
      .then((res) => !cancelled && upsert(res.data))
      .catch(() => {
        if (cancelled) return;
        toast.error(tRef.current("chat.error.notFound"));
        select(null);
      });
    return () => {
      cancelled = true;
    };
  }, [activeId, loading, activeLoaded, upsert, select]);

  // Drop a chat from this view (after "Delete Chat" here or in another tab)
  const removeConversation = useCallback(
    (id: string) => {
      hiddenIds.current.add(id);
      if (id === activeId) select(null);
      setConversations((prev) => prev.filter((c) => c._id !== id));
    },
    [activeId, select],
  );

  // Live inbox updates (new messages, unread counts, status changes).
  // The server only sends these for chats in this user's list, so an update
  // for a hidden chat means a new message brought it back.
  useEffect(() => {
    if (!socket) return;
    const onUpdated = (conversation: Conversation) => {
      hiddenIds.current.delete(conversation._id);
      upsert(conversation);
    };
    const onHidden = (event: ConversationHiddenEvent) =>
      removeConversation(event.conversationId);

    socket.on("conversation:updated", onUpdated);
    socket.on("conversation:hidden", onHidden);
    return () => {
      socket.off("conversation:updated", onUpdated);
      socket.off("conversation:hidden", onHidden);
    };
  }, [socket, upsert, removeConversation]);

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await hideConversationApi(deleteTarget._id);
      removeConversation(deleteTarget._id);
      setUnreadTotal(res.data.unreadTotal);
      toast.success(t("chat.delete.success"));
      setDeleteTarget(null);
    } catch (err) {
      toast.error(apiErrorMessage(err) || t("chat.delete.error"));
    } finally {
      setDeleting(false);
    }
  };

  // After a reconnect, refetch in case updates were missed while offline
  useEffect(() => {
    if (connected && !wasConnected.current) fetchConversations(true);
    wasConnected.current = connected;
  }, [connected, fetchConversations]);

  const refreshActive = useCallback(() => {
    if (!activeId) return;
    getConversationApi(activeId)
      .then((res) => upsert(res.data))
      .catch(() => {
        setConversations((prev) => prev.filter((c) => c._id !== activeId));
        select(null);
      });
  }, [activeId, upsert, select]);

  const active = conversations.find((c) => c._id === activeId) || null;

  const search = query.trim().toLowerCase();
  const visibleConversations = search
    ? conversations.filter(
        (c) =>
          c.participant.name.toLowerCase().includes(search) ||
          c.donation.title.toLowerCase().includes(search),
      )
    : conversations;

  return (
    <Shell
      header={
        <>
          <h1 className="text-3xl font-semibold tracking-tight text-emerald-600 font-serif">
            {t("chat.title")}
          </h1>
          <p className="text-gray-500 mt-2">
            {t(role === "donor" ? "chat.subtitle.donor" : "chat.subtitle.ngo")}
          </p>
        </>
      }
    >
      {/* Conversation list — full width on mobile until a chat is opened */}
      <aside
        className={`${
          activeId ? "hidden md:flex" : "flex"
        } w-full md:w-80 lg:w-96 shrink-0 flex-col border-r border-slate-100 min-h-0`}
      >
        <div className="shrink-0 px-4 pt-3 pb-3 border-b border-slate-100 space-y-2.5">
          <h2 className="text-sm font-semibold text-gray-700">{t("chat.title")}</h2>
          <div className="relative">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
            />
            <label htmlFor="chat-search" className="sr-only">
              {t("chat.search.placeholder")}
            </label>
            <input
              id="chat-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") setQuery("");
              }}
              placeholder={t("chat.search.placeholder")}
              autoComplete="off"
              className="w-full rounded-xl border border-gray-200 bg-gray-50 pl-9 pr-9 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 focus:bg-white transition [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label={t("chat.search.clear")}
                className="absolute right-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full flex items-center justify-center text-gray-400 hover:bg-gray-200 hover:text-gray-700 transition-colors"
              >
                <X size={14} />
              </button>
            )}
          </div>
        </div>
        <div className="flex-1 min-h-0 overflow-y-auto">
          <ConversationList
            conversations={visibleConversations}
            activeId={activeId}
            loading={loading}
            error={error ? error.message || t("chat.error.load") : null}
            emptyTitle={
              search && conversations.length > 0 ? t("chat.search.noResults") : undefined
            }
            emptyText={
              search && conversations.length > 0
                ? t("chat.search.noResultsDesc", { query: query.trim() })
                : t(role === "donor" ? "chat.empty.donor" : "chat.empty.ngo")
            }
            onSelect={select}
            onRetry={() => {
              setLoading(true);
              fetchConversations();
            }}
            onDelete={setDeleteTarget}
          />
        </div>
      </aside>

      {/* Chat window */}
      <div className={`${activeId ? "flex" : "hidden md:flex"} flex-1 min-w-0 flex-col`}>
        {active ? (
          <ChatWindow
            key={active._id}
            conversation={active}
            myRole={role}
            onBack={() => select(null)}
            onStale={refreshActive}
          />
        ) : activeId || donationParam ? (
          <div className="flex-1 p-6 space-y-4" aria-hidden="true">
            <div className="flex items-center gap-3">
              <Skeleton className="w-10 h-10 rounded-full" />
              <Skeleton className="h-4 w-40" />
            </div>
            <Skeleton className="h-12 w-56 rounded-2xl" />
            <Skeleton className="h-12 w-64 rounded-2xl ml-auto" />
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center gap-3 px-6 bg-gradient-to-b from-emerald-50/40 to-white">
            <div className="w-16 h-16 rounded-2xl bg-emerald-100/70 flex items-center justify-center">
              <MessageCircle className="w-8 h-8 text-emerald-600" />
            </div>
            <p className="font-semibold text-gray-800">{t("chat.select.title")}</p>
            <p className="text-sm text-gray-500 max-w-xs">{t("chat.select.desc")}</p>
          </div>
        )}
      </div>

      <DeleteConfirmationModal
        open={!!deleteTarget}
        title={t("chat.delete.title")}
        message={t("chat.delete.message", {
          name: deleteTarget?.participant.name ?? "",
        })}
        deleting={deleting}
        onClose={() => {
          if (!deleting) setDeleteTarget(null);
        }}
        onConfirm={confirmDelete}
      />
    </Shell>
  );
}
