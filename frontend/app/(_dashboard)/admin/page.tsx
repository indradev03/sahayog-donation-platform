"use client";

import { useEffect, useState } from "react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  Users,
  HeartHandshake,
  Package,
  Gift,
} from "lucide-react";
import { getAdminDashboardApi, DashboardStats } from "@/app/lib/api/admin.api";
import {
  OverviewBarChart,
  StatusDonutChart,
  preloadCharts,
} from "@/app/components/charts/lazy";
import {
  Skeleton,
  SkeletonBarChart,
  SkeletonDonutChart,
} from "@/app/components/ui/Skeleton";

export default function AdminDashboardHome() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    preloadCharts();
    (async () => {
      try {
        const res = await getAdminDashboardApi();
        setStats(res.data);
      } catch (err) {
        toast.error("Failed to load dashboard stats.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const cards = [
    {
      label: "Total Donors",
      value: stats?.totalDonors,
      icon: Users,
      color: "text-emerald-700 bg-emerald-50 border-emerald-100",
    },
    {
      label: "Total NGOs",
      value: stats?.totalNGOs,
      icon: HeartHandshake,
      color: "text-blue-600 bg-blue-50 border-blue-100",
    },
    {
      label: "Total Donations",
      value: stats?.totalDonations,
      icon: Package,
      color: "text-purple-600 bg-purple-50 border-purple-100",
    },
    {
      label: "Active Rewards",
      value: stats?.activeRewards,
      icon: Gift,
      color: "text-purple-600 bg-purple-50 border-purple-100",
    },
  ];

  // Prepare data for charts
  const donationStatusData = stats
    ? [
        { name: "Approved", value: stats.approvedDonations, color: "#10b981" },
        { name: "Rejected", value: stats.rejectedDonations, color: "#ef4444" },
        { name: "Pending", value: stats.pendingDonations, color: "#f59e0b" },
        {
          name: "Completed",
          value: stats.completedDonations,
          color: "#3b82f6",
        },
      ].filter((item) => item.value > 0)
    : [];

  const ngoStatusData = stats
    ? [
        { name: "Verified", value: stats.verifiedNGOs, color: "#10b981" },
        { name: "Pending", value: stats.pendingNGOs, color: "#f59e0b" },
      ].filter((item) => item.value > 0)
    : [];

  const rewardStatusData = stats
    ? [
        { name: "Active", value: stats.activeRewards, color: "#10b981" },
        { name: "Inactive", value: stats.inactiveRewards, color: "#64748b" },
      ].filter((item) => item.value > 0)
    : [];

  const overviewData = stats
    ? [
        { name: "Donors", value: stats.totalDonors, color: "#10b981" },
        { name: "NGOs", value: stats.totalNGOs, color: "#3b82f6" },
        { name: "Donations", value: stats.totalDonations, color: "#8b5cf6" },
        { name: "Rewards", value: stats.activeRewards, color: "#f59e0b" },
      ].filter((item) => item.value > 0)
    : [];

  return (
    <div className="w-full space-y-10 py-8 px-2  animate-in fade-in duration-500 max-w-8xl mx-auto">
      <ToastContainer position="top-right" autoClose={3000} />

      {/* Hero Banner */}
      <div className="bg-linear-to-r from-emerald-950 to-emerald-900 rounded-xl p-6 sm:p-8 text-white shadow-xl shadow-emerald-950/5 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.12),transparent_45%)]" />

        <div className="relative z-10 space-y-1.5">
          <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-300 bg-emerald-900/60 px-2.5 py-1 rounded-sm border border-emerald-800/40 inline-block">
            Sahayog Admin
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Platform Overview
          </h1>
          <p className="text-xs sm:text-sm text-emerald-100/70 max-w-md font-medium leading-relaxed">
            Track donors, NGOs, and verification status across the platform.
          </p>
        </div>
      </div>

      {/* Statistics Section */}
      <section className="w-full">
        <div className="mb-4">
          <h2 className="text-lg font-bold text-slate-900 tracking-tight">
            Platform Statistics
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            Overview of platform metrics
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {cards.map((item) => {
            const IconComponent = item.icon;
            return (
              <div
                key={item.label}
                className="border border-slate-200 bg-white rounded-md px-5 py-4 md:px-6 md:py-5"
              >
                <div className="flex items-center gap-2 mb-2">
                  <IconComponent className="w-4 h-4 text-slate-500" />
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                    {item.label}
                  </p>
                </div>
                <p className="text-[28px] leading-none font-semibold tracking-[-0.03em] text-slate-900">
                  {loading ? <Skeleton className="h-7 w-16" /> : (item.value ?? 0)}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Charts Section */}
      <section className="w-full">
        <div className="mb-4">
          <h2 className="text-lg font-bold text-slate-900 tracking-tight">
            Analytics Overview
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            Platform metrics and status breakdown
          </p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Donation Status Donut Chart */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm shadow-slate-100/40 p-6">
            <div className="mb-6">
              <h3 className="text-lg font-bold text-slate-900 tracking-tight">
                Donation Status
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                Overview of donation statuses
              </p>
            </div>
            {loading ? (
              <SkeletonDonutChart legendItems={4} />
            ) : donationStatusData.length > 0 ? (
              <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6">
                <div className="w-full sm:w-3/5">
                <StatusDonutChart data={donationStatusData} />
                </div>
                <div className="flex flex-wrap justify-center gap-x-5 gap-y-2 sm:block sm:space-y-3">
                  {donationStatusData.map((entry) => (
                    <div key={entry.name} className="flex items-center gap-3">
                      <div
                        className="w-4 h-4 rounded-full shrink-0"
                        style={{ backgroundColor: entry.color }}
                      />
                      <p className="text-sm font-semibold text-slate-700">
                        {entry.name}: {entry.value}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="h-64 flex items-center justify-center text-slate-500 text-sm">
                No donation data available
              </div>
            )}
          </div>

          {/* NGO Status Donut Chart */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm shadow-slate-100/40 p-6">
            <div className="mb-6">
              <h3 className="text-lg font-bold text-slate-900 tracking-tight">
                NGO Verification Status
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                Verified vs pending NGOs
              </p>
            </div>
            {loading ? (
              <SkeletonDonutChart legendItems={2} />
            ) : ngoStatusData.length > 0 ? (
              <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6">
                <div className="w-full sm:w-3/5">
                <StatusDonutChart data={ngoStatusData} />
                </div>
                <div className="flex flex-wrap justify-center gap-x-5 gap-y-2 sm:block sm:space-y-3">
                  {ngoStatusData.map((entry) => (
                    <div key={entry.name} className="flex items-center gap-3">
                      <div
                        className="w-4 h-4 rounded-full shrink-0"
                        style={{ backgroundColor: entry.color }}
                      />
                      <p className="text-sm font-semibold text-slate-700">
                        {entry.name}: {entry.value}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="h-64 flex items-center justify-center text-slate-500 text-sm">
                No NGO data available
              </div>
            )}
          </div>

          {/* Reward Status Donut Chart */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm shadow-slate-100/40 p-6">
            <div className="mb-6">
              <h3 className="text-lg font-bold text-slate-900 tracking-tight">
                Reward Status
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                Active vs inactive rewards
              </p>
            </div>
            {loading ? (
              <SkeletonDonutChart legendItems={2} />
            ) : rewardStatusData.length > 0 ? (
              <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6">
                <div className="w-full sm:w-3/5">
                <StatusDonutChart data={rewardStatusData} />
                </div>
                <div className="flex flex-wrap justify-center gap-x-5 gap-y-2 sm:block sm:space-y-3">
                  {rewardStatusData.map((entry) => (
                    <div key={entry.name} className="flex items-center gap-3">
                      <div
                        className="w-4 h-4 rounded-full shrink-0"
                        style={{ backgroundColor: entry.color }}
                      />
                      <p className="text-sm font-semibold text-slate-700">
                        {entry.name}: {entry.value}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="h-64 flex items-center justify-center text-slate-500 text-sm">
                No reward data available
              </div>
            )}
          </div>

          {/* Platform Overview Bar Chart */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm shadow-slate-100/40 p-6">
            <div className="mb-6">
              <h3 className="text-lg font-bold text-slate-900 tracking-tight">
                Platform Overview
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                Total counts across platform
              </p>
            </div>
            {loading ? (
              <SkeletonBarChart bars={4} />
            ) : overviewData.length > 0 ? (
              <OverviewBarChart data={overviewData} />
            ) : (
              <div className="h-64 flex items-center justify-center text-slate-500 text-sm">
                No overview data available
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
