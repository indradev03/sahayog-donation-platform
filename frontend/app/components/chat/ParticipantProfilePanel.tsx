"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  BadgeCheck,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  Package,
  Phone,
  Truck,
  User,
  X,
} from "lucide-react";
import { useLanguage } from "@/app/contexts/LanguageContext";
import "@/app/contexts/translations/common";
import "@/app/contexts/translations/chat";
import { useChat } from "@/app/lib/context/ChatContext";
import StatusBadge from "@/app/components/ui/StatusBadge";
import { Skeleton } from "@/app/components/ui/Skeleton";
import { IMAGE_WIDTH, resolveUploadUrl } from "@/app/lib/utils/getImageUrl";
import {
  getConversationProfileApi,
  type ChatParticipant,
  type Conversation,
  type ConversationProfile,
  type SharedDonation,
  type SharedDonationStatus,
} from "@/app/lib/api/chat.api";
import ChatAvatar from "./ChatAvatar";
import { apiErrorMessage } from "./chatUtils";

type Filter = "all" | SharedDonationStatus;
type Tab = "info" | "donations";

const CATEGORY_KEYS = {
  Food: "category.food",
  Clothes: "category.clothes",
  Others: "category.others",
} as const;

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString([], { year: "numeric", month: "short", day: "numeric" });

function DetailRow({
  icon: Icon,
  label,
  value,
  href,
}: {
  icon: typeof Mail;
  label: string;
  value?: string;
  href?: string;
}) {
  if (!value) return null;
  return (
    <div className="flex items-start gap-3 py-2">
      <Icon size={16} className="text-emerald-700 mt-0.5 shrink-0" />
      <div className="min-w-0">
        <p className="text-[11px] uppercase tracking-wide text-gray-500">{label}</p>
        {href ? (
          <a href={href} className="text-sm text-gray-800 break-words hover:text-emerald-700">
            {value}
          </a>
        ) : (
          <p className="text-sm text-gray-800 break-words">{value}</p>
        )}
      </div>
    </div>
  );
}

// Plain titled section of the personal information tab (no card)
function InfoSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="px-5 py-4">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-emerald-700 mb-1">{title}</h3>
      {children}
    </section>
  );
}

function DonationCard({ donation }: { donation: SharedDonation }) {
  const { t } = useLanguage();
  const [broken, setBroken] = useState(false);

  return (
    <li className="flex gap-3 p-3 rounded-xl border border-slate-200 bg-white">
      <div className="w-16 h-16 rounded-lg overflow-hidden bg-gray-100 shrink-0 flex items-center justify-center">
        {donation.photo && !broken ? (
          <img
            loading="lazy"
            decoding="async"
            src={resolveUploadUrl("donations", donation.photo, IMAGE_WIDTH.thumb)}
            alt={donation.title}
            onError={() => setBroken(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <Package className="w-6 h-6 text-gray-500" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm font-semibold text-gray-900 line-clamp-2">{donation.title}</p>
          <div className="shrink-0 scale-90 origin-top-right">
            <StatusBadge status={donation.status} />
          </div>
        </div>
        <p className="text-xs text-gray-500 mt-0.5">
          {donation.category in CATEGORY_KEYS
            ? t(CATEGORY_KEYS[donation.category as keyof typeof CATEGORY_KEYS])
            : donation.category} · {donation.quantity} {donation.unit}
        </p>
        {donation.claimedAt && (
          <p className="text-[11px] text-gray-500 mt-1 flex items-center gap-1">
            <CalendarDays size={11} />
            {t("chat.profile.claimedOn", { date: formatDate(donation.claimedAt) })}
          </p>
        )}
        {donation.pickupAddress && (
          <p className="text-[11px] text-gray-500 mt-0.5 flex items-center gap-1 min-w-0">
            <MapPin size={11} className="shrink-0" />
            <span className="truncate">{donation.pickupAddress}</span>
          </p>
        )}
      </div>
    </li>
  );
}

function ProfileSkeleton() {
  return (
    <div className="p-5 space-y-5" aria-hidden="true">
      <div className="flex flex-col items-center gap-3">
        <Skeleton className="w-20 h-20 rounded-full" />
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-3 w-24" />
      </div>
      <div className="grid grid-cols-3 gap-2">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-16 rounded-xl" />
        ))}
      </div>
      {[0, 1, 2].map((i) => (
        <Skeleton key={i} className="h-20 rounded-xl" />
      ))}
    </div>
  );
}

/**
 * Slide-over with the other participant's details and the donations shared
 * between the two of them. Opened from the chat header's name / photo.
 */
export default function ParticipantProfilePanel({
  conversationId,
  participant,
  onClose,
}: {
  conversationId: string;
  participant: ChatParticipant;
  onClose: () => void;
}) {
  const { t } = useLanguage();
  const { socket } = useChat();
  const [profile, setProfile] = useState<ConversationProfile | null>(null);
  const [error, setError] = useState<{ message?: string } | null>(null);
  const [tab, setTab] = useState<Tab>("info");
  const [filter, setFilter] = useState<Filter>("all");
  const closeRef = useRef<HTMLButtonElement>(null);

  const load = useCallback(
    () =>
      getConversationProfileApi(conversationId)
        .then((res) => {
          setProfile(res.data);
          setError(null);
        })
        .catch((err) => setError({ message: apiErrorMessage(err) })),
    [conversationId],
  );

  useEffect(() => {
    load();
  }, [load]);

  // Donation workflow changes (claim, pickup, completion…) arrive as
  // conversation updates — refresh while the panel is open
  useEffect(() => {
    if (!socket) return;
    const onUpdated = (conversation: Conversation) => {
      if (conversation._id === conversationId) load();
    };
    socket.on("conversation:updated", onUpdated);
    return () => {
      socket.off("conversation:updated", onUpdated);
    };
  }, [socket, conversationId, load]);

  // Escape closes; focus starts on the close button
  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const person = profile?.participant ?? participant;
  const isNgo = person.role === "ngo";
  const donations = profile?.donations ?? [];
  const visible = filter === "all" ? donations : donations.filter((d) => d.status === filter);
  const hasContact = !!profile && !!(profile.participant.email || profile.participant.phoneNumber);

  const stats: { key: SharedDonationStatus; label: string; count: number; icon: typeof Clock; tone: string }[] = [
    { key: "Claimed", label: t("chat.profile.claimed"), count: profile?.counts.claimed ?? 0, icon: Clock, tone: "text-blue-700 bg-blue-50 border-blue-100" },
    { key: "PickedUp", label: t("chat.profile.pickedUp"), count: profile?.counts.pickedUp ?? 0, icon: Truck, tone: "text-amber-700 bg-amber-50 border-amber-100" },
    { key: "Completed", label: t("chat.profile.completed"), count: profile?.counts.completed ?? 0, icon: CheckCircle2, tone: "text-emerald-700 bg-emerald-50 border-emerald-100" },
  ];

  return (
    <div className="fixed inset-0 z-50 flex justify-end 2xl:static 2xl:z-auto 2xl:w-[380px] 2xl:shrink-0 2xl:border-l 2xl:border-slate-100">
      <button
        type="button"
        aria-label={t("chat.profile.close")}
        tabIndex={-1}
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/30 backdrop-blur-[1px] cursor-default 2xl:hidden"
      />

      <aside
        aria-labelledby="participant-profile-title"
        className="relative w-full sm:w-[420px] 2xl:w-full h-full bg-slate-50 shadow-2xl 2xl:shadow-none flex flex-col"
      >
        <header className="shrink-0 flex items-center justify-between px-4 py-3.5 bg-white border-b border-slate-100">
          <h2 id="participant-profile-title" className="font-semibold text-gray-900">
            {t("chat.profile.title")}
          </h2>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label={t("chat.profile.close")}
            className="w-9 h-9 rounded-full flex items-center justify-center text-gray-500 hover:bg-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40"
          >
            <X size={18} />
          </button>
        </header>

        <div className="flex-1 min-h-0 overflow-y-auto">
          {!profile && !error ? (
            <ProfileSkeleton />
          ) : error && !profile ? (
            <div className="h-full flex flex-col items-center justify-center gap-3 text-center p-6">
              <AlertCircle className="w-8 h-8 text-red-600" />
              <p className="text-sm text-red-600">{error.message || t("chat.profile.error")}</p>
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  load();
                }}
                className="text-sm font-medium text-emerald-700 hover:text-emerald-800"
              >
                {t("chat.tryAgain")}
              </button>
            </div>
          ) : (
            <>
              {/* ── Identity */}
              <section className="bg-white px-5 pt-6 pb-5 flex flex-col items-center text-center">
                <ChatAvatar name={person.name} image={person.profileImage} size="lg" />
                <div className="mt-3 flex items-center gap-1.5 justify-center">
                  <p className="text-lg font-semibold text-gray-900">{person.name}</p>
                  {isNgo && person.isVerified && (
                    <BadgeCheck size={18} className="text-emerald-700" aria-label={t("chat.verified")} />
                  )}
                </div>
                <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-1">
                  {isNgo ? <Building2 size={12} /> : <User size={12} />}
                  {t(isNgo ? "chat.profile.role.ngo" : "chat.profile.role.donor")}
                </p>
                {profile?.participant.memberSince && (
                  <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                    <CalendarDays size={12} />
                    {t("chat.profile.joinedOn", { date: formatDate(profile.participant.memberSince) })}
                  </p>
                )}
              </section>

              {/* ── Tabs: personal information | donations */}
              <div role="tablist" className="sticky top-0 z-10 flex bg-white border-b border-slate-200">
                {(
                  [
                    ["info", t(isNgo ? "chat.profile.tab.orgInfo" : "chat.profile.tab.personalInfo")],
                    ["donations", `${t("chat.profile.tab.donations")} (${donations.length})`],
                  ] as [Tab, string][]
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    id={`profile-tab-${key}`}
                    aria-selected={tab === key}
                    aria-controls={`profile-panel-${key}`}
                    onClick={() => setTab(key)}
                    className={`flex-1 py-3 text-sm font-medium border-b-2 transition-colors focus:outline-none focus-visible:bg-emerald-50 ${
                      tab === key
                        ? "border-emerald-600 text-emerald-700"
                        : "border-transparent text-gray-500 hover:text-gray-800"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {tab === "info" ? (
                <div role="tabpanel" id="profile-panel-info" aria-labelledby="profile-tab-info" className="bg-white divide-y divide-slate-100 border-b border-slate-100">
                  {!person._id ? (
                    <p className="text-sm text-gray-500 text-center py-6">{t("chat.profile.deleted")}</p>
                  ) : (
                    <>
                      {profile?.participant.impactDescription && (
                        <InfoSection title={t("chat.profile.about")}>
                          <p className="text-sm text-gray-700 py-1 whitespace-pre-line">
                            {profile.participant.impactDescription}
                          </p>
                          <DetailRow
                            icon={CalendarDays}
                            label={t("chat.profile.established")}
                            value={profile.participant.yearEstablished}
                          />
                        </InfoSection>
                      )}

                      <InfoSection title={t("chat.profile.section.contact")}>
                        <DetailRow icon={User} label={t("chat.profile.contactPerson")} value={profile?.participant.contactPerson} />
                        <DetailRow
                          icon={Mail}
                          label={t("chat.profile.email")}
                          value={profile?.participant.email}
                          href={profile?.participant.email ? `mailto:${profile.participant.email}` : undefined}
                        />
                        <DetailRow
                          icon={Phone}
                          label={t("chat.profile.phone")}
                          value={profile?.participant.phoneNumber}
                          href={profile?.participant.phoneNumber ? `tel:${profile.participant.phoneNumber}` : undefined}
                        />
                        <DetailRow icon={MapPin} label={t("chat.profile.address")} value={profile?.participant.address} />
                        {!hasContact && <p className="py-2 text-xs text-gray-500">{t("chat.profile.contactHidden")}</p>}
                      </InfoSection>
                    </>
                  )}
                </div>
              ) : (
                <div
                  role="tabpanel"
                  id="profile-panel-donations"
                  aria-labelledby="profile-tab-donations"
                  className="p-4 space-y-3"
                >
                  {/* Summary: each status opens its own list; tap again for all */}
                  <div className="grid grid-cols-3 gap-2">
                    {stats.map(({ key, label, count, icon: Icon, tone }) => {
                      const selected = filter === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => setFilter(selected ? "all" : key)}
                          className={`rounded-xl border px-2 py-2.5 text-center transition focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40 ${tone} ${
                            selected ? "ring-2 ring-offset-1 ring-current" : "hover:brightness-95"
                          }`}
                        >
                          <Icon size={16} className="mx-auto" />
                          <p className="text-lg font-bold leading-tight mt-1">{count}</p>
                          <p className="text-[11px] font-medium">{label}</p>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center justify-between gap-2 px-1 pt-1">
                    <h3 className="text-sm font-semibold text-gray-900">
                      {filter === "all"
                        ? t("chat.profile.allDonations")
                        : stats.find((st) => st.key === filter)!.label}{" "}
                      <span className="text-gray-500 font-normal">({visible.length})</span>
                    </h3>
                    {filter !== "all" && (
                      <button
                        type="button"
                        onClick={() => setFilter("all")}
                        className="text-xs font-medium text-emerald-700 hover:text-emerald-800"
                      >
                        {t("chat.profile.showAll")}
                      </button>
                    )}
                  </div>

                  {visible.length === 0 ? (
                    <div className="flex flex-col items-center text-center gap-2 py-8">
                      <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 flex items-center justify-center">
                        <Package className="w-6 h-6 text-gray-500" />
                      </div>
                      <p className="text-sm text-gray-500">
                        {t(donations.length === 0 ? "chat.profile.empty" : "chat.profile.emptyFilter")}
                      </p>
                    </div>
                  ) : (
                    // Two donations fit; more scroll inside the list
                    <ul
                      className={`space-y-2 ${
                        visible.length > 2 ? "max-h-50 overflow-y-auto overscroll-contain pr-1" : ""
                      }`}
                    >
                      {visible.map((d) => (
                        <DonationCard key={d._id} donation={d} />
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
