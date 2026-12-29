"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { Gift, Clock, CheckCircle2, XCircle } from "lucide-react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import { getDonorRewards, Reward } from "@/app/lib/api/rewards.api";
import { IMAGE_WIDTH, getImageUrl } from "@/app/lib/utils/getImageUrl";
import axiosInstance from "@/app/lib/api/axios-instance";
import { useLanguage } from "@/app/contexts/LanguageContext";
import "@/app/contexts/translations/rewards";
import {
  Skeleton,
  SkeletonCardGrid,
  SkeletonRegion,
} from "@/app/components/ui/Skeleton";

const formatDate = (date?: string) => {
  if (!date) return "-";

  const d = new Date(date);
  if (isNaN(d.getTime())) return "-";

  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "2-digit",
  }).format(d);
};

const formatDiscount = (reward: Reward) => {
  switch (reward.discountType) {
    case "percentage":
      return `${reward.discountValue}%`;
    case "fixed":
      return `Rs. ${reward.discountValue}`;
    case "freebie":
      return "Freebie";
    default:
      return "-";
  }
};

export default function DonorRewardsPage() {
  const { t } = useLanguage();
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("all");
  const [claiming, setClaiming] = useState<string | null>(null);
  const [userPoints, setUserPoints] = useState<number>(0);
  const [pointsLoading, setPointsLoading] = useState(true);
  const [claimedRewardIds, setClaimedRewardIds] = useState<Set<string>>(
    new Set(),
  );
  const [userClaims, setUserClaims] = useState<any[]>([]);

  const fetchRewards = useCallback(async () => {
    setLoading(true);
    try {
      const params: any = {};

      if (filter === "active") {
        params.isActive = true;
      } else if (filter === "inactive") {
        params.isActive = false;
      }

      const res = await getDonorRewards(params);
      setRewards(res.data || []);
    } catch {
      toast.error(t("rewards.error.loadFailed"));
    } finally {
      setLoading(false);
    }
  }, [filter]);

  const fetchUserPoints = useCallback(async () => {
    try {
      const res = await axiosInstance.get("/donor/profile");
      setUserPoints(res.data.data.rewardPoints || 0);
    } catch {
      console.error("Failed to fetch user points");
    } finally {
      setPointsLoading(false);
    }
  }, []);

  const fetchUserClaims = useCallback(async () => {
    try {
      const res = await axiosInstance.get("/donor/reward-claims");
      const claims = res.data.data || [];
      console.log("Fetched claims:", claims);
      const claimedIds = new Set<string>(
        claims
          .filter((claim: any) => claim.rewardId)
          .map((claim: any) => claim.rewardId._id || claim.rewardId),
      );
      console.log("Claimed IDs:", claimedIds);
      setClaimedRewardIds(claimedIds);
      setUserClaims(claims);
    } catch (error: any) {
      console.error("Failed to fetch user claims:", error?.response?.data || error?.message);
    }
  }, []);

  useEffect(() => {
    fetchRewards();
    fetchUserPoints();
    fetchUserClaims();
  }, [fetchRewards, fetchUserPoints, fetchUserClaims]);

  const handleClaim = async (rewardId: string, requiredPoints: number) => {
    if (userPoints < requiredPoints) {
      toast.error(t("rewards.error.insufficientPoints").replace("{points}", requiredPoints.toString()));
      return;
    }

    setClaiming(rewardId);
    try {
      const res = await axiosInstance.post("/donor/reward-claims", {
        rewardId,
      });

      if (res.data.success) {
        toast.success(t("rewards.success.claimed"));
        await fetchRewards();
        await fetchUserPoints();
        await fetchUserClaims();
      } else {
        toast.error(res.data.message || t("rewards.error.claimFailed"));
      }
    } catch (error: any) {
      toast.error(error?.response?.data?.message || t("rewards.error.claimFailed"));
    } finally {
      setClaiming(null);
    }
  };

  const canClaim = (reward: Reward) => {
    return (
      reward.isActive &&
      !claimedRewardIds.has(reward._id) &&
      userPoints >= reward.requiredPoints
    );
  };

  const getFilteredRewards = () => {
    if (filter === "myclaims") {
      return rewards.filter((reward) => claimedRewardIds.has(reward._id));
    }
    return rewards;
  };

  const filterOptions = [
    { label: t("rewards.filter.all"), value: "all" },
    { label: t("rewards.filter.active"), value: "active" },
    { label: t("rewards.filter.inactive"), value: "inactive" },
    { label: t("rewards.filter.myClaims"), value: "myclaims" },
  ];

  return (
    <div className="w-full max-w-8xl mx-auto h-screen flex flex-col py-8 px-2">
      <ToastContainer
        position="top-right"
        autoClose={3000}
        newestOnTop
        closeOnClick
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />

      {/* Sticky Header */}
      <div className="flex-shrink-0 space-y-4">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-emerald-700 font-serif">
              {t("rewards.title")}
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              {t("rewards.description")}
            </p>
          </div>
          {pointsLoading ? (
            <Skeleton className="h-11.5 w-44 rounded-xl" />
          ) : (
            <div className="bg-emerald-50 border border-emerald-200 px-6 py-3 rounded-xl">
              <p className="text-sm font-semibold text-emerald-700">
                {t("rewards.myPoints").replace("{points}", userPoints.toString())}
              </p>
            </div>
          )}
        </div>

        {/* Filters */}
        <div className="flex gap-2 overflow-x-auto pb-2">
          {filterOptions.map((item) => {
            const isActive = filter === item.value;

            return (
              <button
                key={item.value}
                onClick={() => setFilter(item.value)}
                className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition ${
                  isActive
                    ? "bg-green-700 text-white"
                    : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable Rewards Grid */}
      <div className="flex-1 overflow-y-auto custom-scrollbar mt-6">
        {loading ? (
          <SkeletonRegion label={t("rewards.loading")}>
            <SkeletonCardGrid footer="rows" chip={false} actions />
          </SkeletonRegion>
        ) : !rewards.length ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
            <Gift size={48} className="mx-auto text-slate-300 mb-4" />
            <p className="font-medium text-slate-500">{t("rewards.noRewards")}</p>
            <p className="text-sm text-slate-500 mt-1">
              {t("rewards.noRewardsDesc")}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 pb-4">
            {getFilteredRewards().map((reward) => {
              const imageUrl = getImageUrl("rewards", reward.image, IMAGE_WIDTH.card);
              const isClaimable = canClaim(reward);
              const isClaimedByCurrentUser = claimedRewardIds.has(reward._id);

              return (
                <div
                  key={reward._id}
                  className="bg-white rounded-2xl border border-slate-200 transition-all duration-300 overflow-hidden flex flex-col hover:border-emerald-300"
                >
                {/* Image */}
                <div className="relative h-40 w-full overflow-hidden bg-slate-100">
                  {imageUrl ? (
                    <Image
                      src={imageUrl}
                      alt={reward.title}
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center">
                      <Gift size={48} className="text-slate-300" />
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="p-4 space-y-3 flex-1 flex flex-col">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 line-clamp-1">
                      {reward.title}
                    </h3>
                    <p className="text-xs text-slate-600 line-clamp-2 mt-1">
                      {reward.description}
                    </p>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">{t("rewards.partner")}</span>
                      <span className="font-semibold text-slate-700">
                        {reward.partnerName}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">{t("rewards.promoCode")}</span>
                      <span className="font-mono font-semibold text-slate-700">
                        {reward.promoCode}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">{t("rewards.discount")}</span>
                      <span className="font-semibold text-slate-700">
                        {formatDiscount(reward)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">{t("rewards.expiry")}</span>
                      <span className="text-slate-700">
                        {formatDate(reward.expiryDate)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">{t("rewards.points")}</span>
                      <span className="font-semibold text-emerald-700">
                        {reward.requiredPoints} {t("rewards.pts")}
                      </span>
                    </div>
                  </div>

                  {/* Claimed Status Badge */}
                  {isClaimedByCurrentUser && (
                    <div className="flex items-center gap-2 rounded-xl border border-purple-200 bg-linear-to-r from-purple-50 to-violet-50 p-2">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-purple-100">
                        <CheckCircle2 className="h-4 w-4 text-purple-600" />
                      </div>

                      <div className="flex flex-col">
                        <span className="text-xs font-semibold text-purple-700">
                          {t("rewards.claimed")}
                        </span>
                        <span className="text-[10px] text-gray-500">
                          {t("rewards.claimedDesc")}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Claim Button */}
                  {!isClaimedByCurrentUser && (
                    <>
                      {isClaimable ? (
                        <button
                          onClick={() =>
                            handleClaim(reward._id, reward.requiredPoints)
                          }
                          disabled={claiming === reward._id}
                          className="w-full bg-emerald-700 text-white px-4 py-4 rounded-xl text-xs font-semibold hover:bg-emerald-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-auto"
                        >
                          {claiming === reward._id ? (
                            <>
                              <div className="theme-fixed w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                              {t("rewards.claiming")}
                            </>
                          ) : (
                            <>
                              <Gift size={14} />
                              {t("rewards.claim")}
                            </>
                          )}
                        </button>
                      ) : (
                        <button
                          disabled
                          className="w-full bg-slate-100 text-slate-600 px-4 py-2 rounded-xl text-xs font-semibold cursor-not-allowed flex items-center justify-center gap-2 mt-auto"
                        >
                          {!reward.isActive ? (
                            <>
                              <XCircle size={14} />
                              {t("rewards.inactive")}
                            </>
                          ) : (
                            <>
                              <XCircle size={14} />
                              {t("rewards.insufficientPoints")}
                            </>
                          )}
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
        )}
      </div>
    </div>
  );
}
