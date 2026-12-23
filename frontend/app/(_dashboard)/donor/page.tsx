"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Package, Handshake, Gift } from "lucide-react";
import Button from "@/app/components/ui/button";
import { useLanguage } from "@/app/contexts/LanguageContext";
import { convertToNepaliNumerals } from "@/app/lib/utils/numberConverter";
import {
  getDonorProfileApi,
  getDonorStatisticsApi,
  getRecentDonationsApi,
  type DonorStatistics,
  type Donation,
} from "@/app/lib/api/donor.api";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import {
  Skeleton,
  SkeletonBarChart,
  SkeletonDonutChart,
  SkeletonListRows,
} from "@/app/components/ui/Skeleton";

export default function DonorDashboardHome() {
  const router = useRouter();
  const { t, language } = useLanguage();
  const [rewardPoints, setRewardPoints] = useState(0);
  const [loading, setLoading] = useState(true);
  const [statistics, setStatistics] = useState<DonorStatistics | null>(null);
  const [recentDonations, setRecentDonations] = useState<Donation[]>([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [profileRes, statsRes, recentRes] = await Promise.all([
        getDonorProfileApi(),
        getDonorStatisticsApi(),
        getRecentDonationsApi(5),
      ]);

      setRewardPoints(profileRes.data.rewardPoints || 0);
      setStatistics(statsRes.data);
      setRecentDonations(recentRes.data);
    } catch (error) {
      console.error("Failed to fetch dashboard data", error);
    } finally {
      setLoading(false);
    }
  };

  // Prepare data for charts
  const statusData = statistics
    ? [
        {
          name: t("donorDashboard.status.completed"),
          value: statistics.completedDonations,
          color: "#10b981", // Green for completed
        },
        {
          name: t("donorDashboard.status.pending"),
          value: statistics.pendingDonations,
          color: "#fbbf24", // Yellow for pending
        },
        {
          name: t("donorDashboard.status.rejected"),
          value: statistics.rejectedDonations,
          color: "#ef4444", // Red for rejected
        },
      ].filter((item) => item.value > 0)
    : [];

  // Convert chart data values to Nepali numerals if language is Nepali
  const displayStatusData = statusData.map(item => ({
    ...item,
    displayValue: convertToNepaliNumerals(item.value, language === "ne")
  }));

  const monthlyData = (() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().getMonth();

    // Generate data for last 6 months
    const data = [];
    for (let i = 5; i >= 0; i--) {
      const monthIndex = (currentMonth - i + 12) % 12;
      const year = currentMonth - i >= 0 ? currentYear : currentYear - 1;
      const monthName = months[monthIndex];

      // Count donations for this month
      const count = recentDonations.filter(donation => {
        const donationDate = new Date(donation.createdAt);
        return donationDate.getMonth() === monthIndex && donationDate.getFullYear() === year;
      }).length;

      data.push({ month: monthName, count, name: t("donorDashboard.analytics.donationCount") });
    }

    // Convert count values to Nepali numerals if language is Nepali
    return data.map(item => ({
      ...item,
      displayCount: convertToNepaliNumerals(item.count, language === "ne")
    }));
  })();

  const openDonationRequests = recentDonations.map((donation) => {
    const date = new Date(donation.createdAt);
    const formattedDate = date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });

    // Translate category
    const translatedCategory = donation.category === "Food" ? t("category.food") :
                               donation.category === "Clothes" ? t("category.clothes") :
                               t("category.others");

    let status, statusDesc, statusStyle;

    if (donation.status === "Completed") {
      status = t("donorDashboard.status.completed");
      statusDesc = "Successfully delivered and completed";
      statusStyle = "text-emerald-700 bg-emerald-50/80 border-emerald-200/60";
    } else if (
      donation.status === "Claimed" ||
      donation.status === "PickedUp"
    ) {
      status = t("donorDashboard.status.inProgress");
      // Access NGO name from populated claimedByNgoId field
      const ngoName = typeof donation.claimedByNgoId === 'object' && donation.claimedByNgoId !== null
        ? donation.claimedByNgoId.organizationName
        : "Unknown NGO";
      statusDesc = `${t("donorDashboard.activity.acceptedBy")} ${ngoName}`;
      statusStyle = "text-blue-700 bg-blue-50/80 border-blue-200/60";
    } else if (donation.adminStatus === "Pending") {
      status = t("donorDashboard.status.pendingApproval");
      statusDesc = "Awaiting admin review";
      statusStyle = "text-amber-700 bg-amber-50/80 border-amber-200/60";
    } else if (donation.adminStatus === "Rejected") {
      status = t("donorDashboard.status.rejected");
      statusDesc = donation.adminRejectionReason || "Not approved";
      statusStyle = "text-red-700 bg-red-50/80 border-red-200/60";
    } else {
      status = t("donorDashboard.status.available");
      statusDesc = "Visible on the public board for matching non-profits";
      statusStyle = "text-emerald-700 bg-emerald-50/80 border-emerald-200/60";
    }

    // Access NGO name from populated claimedByNgoId field
    const acceptedBy = typeof donation.claimedByNgoId === 'object' && donation.claimedByNgoId !== null
      ? donation.claimedByNgoId.organizationName
      : null;

    return {
      id: donation._id,
      items: `${convertToNepaliNumerals(donation.quantity, language === "ne")}x ${donation.title}`,
      category: translatedCategory,
      date: `Posted ${formattedDate}`,
      status,
      statusDesc,
      statusStyle,
      acceptedBy,
    };
  });

  return (
    <div className="w-full space-y-10 py-8 px-2  animate-in fade-in duration-500 max-w-8xl mx-auto">
      {/* 1. Dynamic Premium Hero Banner */}
      <div className="bg-linear-to-r from-emerald-950 to-emerald-900 rounded-xl p-6 sm:p-8 text-white shadow-xl shadow-emerald-950/5 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.12),transparent_45%)]" />

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 relative z-10">
          <div className="space-y-1.5">
            <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-300 bg-emerald-900/60 px-2.5 py-1 rounded-sm border border-emerald-800/40 inline-block">
              {t("donorDashboard.hero.badge")}
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {t("donorDashboard.hero.title")}
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100/70 max-w-md font-medium leading-relaxed">
              {t("donorDashboard.hero.description")}
            </p>
          </div>

          <div className="shrink-0">
            <Button
              variant="green"
              onClick={() => router.push("/donor/create-donation")}
              className="w-full sm:w-auto font-bold px-7 py-4 rounded-2xl shadow-lg shadow-emerald-500/20 bg-emerald-700 hover:bg-emerald-400 text-white flex items-center justify-center transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0 text-sm"
            >
              {t("donorDashboard.hero.button")}
            </Button>
          </div>
        </div>
      </div>

      {/* 2. Donation Statistics */}
      <section className="w-full">
        <div className="mb-4">
          <h2 className="text-lg font-bold text-slate-900 tracking-tight">
            {t("donorDashboard.stats.title")}
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            {t("donorDashboard.stats.subtitle")}
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

          <div className="border border-slate-200 bg-white rounded-md px-5 py-4 md:px-6 md:py-5">
            <div className="flex items-center gap-2 mb-2">
              <Package className="w-4 h-4 text-slate-500" />
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                {t("donorDashboard.stats.totalDonations")}
              </p>
            </div>

            <p className="text-[28px] leading-none font-semibold tracking-[-0.03em] text-slate-900">
              {loading ? <Skeleton className="h-7 w-16" /> : convertToNepaliNumerals(statistics?.totalDonations || 0, language === "ne")}
            </p>
          </div>

          <div className="border border-slate-200 bg-white rounded-md px-5 py-4 md:px-6 md:py-5">
            <div className="flex items-center gap-2 mb-2">
              <Handshake className="w-4 h-4 text-slate-500" />
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                {t("donorDashboard.stats.acceptedDonations")}
              </p>
            </div>

            <p className="text-[28px] leading-none font-semibold tracking-[-0.03em] text-slate-900">
              {loading ? <Skeleton className="h-7 w-16" /> : convertToNepaliNumerals(statistics?.acceptedDonations || 0, language === "ne")}
            </p>
          </div>

          <div className="border border-slate-200 bg-white rounded-md px-5 py-4 md:px-6 md:py-5">
            <div className="flex items-center gap-2 mb-2">
              <Gift className="w-4 h-4 text-slate-500" />
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                {t("donorDashboard.stats.rewardPoints")}
              </p>
            </div>

            <p className="text-[28px] leading-none font-semibold tracking-[-0.03em] text-slate-900">
              {loading ? <Skeleton className="h-7 w-16" /> : convertToNepaliNumerals(statistics?.totalRewardPoints || 0, language === "ne")}
            </p>
          </div>

        </div>
      </section>

      {/* 3. Charts Section */}
      <section className="w-full">
        <div className="mb-4">
          <h2 className="text-lg font-bold text-slate-900 tracking-tight">
            {t("donorDashboard.analytics.title")}
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            {t("donorDashboard.analytics.subtitle")}
          </p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Donation Status Donut Chart */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm shadow-slate-100/40 p-6">
          <div className="mb-6">
            <h3 className="text-lg font-bold text-slate-900 tracking-tight">
              {t("donorDashboard.analytics.donationStatus")}
            </h3>
            <p className="text-xs text-slate-500 font-medium">
              {t("donorDashboard.analytics.donationStatusSubtitle")}
            </p>
          </div>
          {loading ? (
            <SkeletonDonutChart legendItems={4} />
          ) : statusData.length > 0 ? (
            <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6">
              <div className="w-full sm:w-3/5">
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) =>
                      percent === undefined
                        ? name
                        : `${name} ${convertToNepaliNumerals(Math.round(percent * 100), language === "ne")}%`
                    }
                    outerRadius={80}
                    innerRadius={50}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              </div>
              <div className="flex flex-wrap justify-center gap-x-5 gap-y-2 sm:block sm:space-y-3">
                {displayStatusData.map((entry) => (
                  <div key={entry.name} className="flex items-center gap-3">
                    <div
                      className="w-4 h-4 rounded-full shrink-0"
                      style={{ backgroundColor: entry.color }}
                    />
                    <p className="text-sm font-semibold text-slate-700">
                      {entry.name}: {entry.displayValue}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-slate-500 text-sm">
              {t("donorDashboard.analytics.noData")}
            </div>
          )}
        </div>

        {/* Monthly Activity Bar Chart */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm shadow-slate-100/40 p-6">
          <div className="mb-6">
            <h3 className="text-lg font-bold text-slate-900 tracking-tight">
              {t("donorDashboard.analytics.monthlyActivity")}
            </h3>
            <p className="text-xs text-slate-500 font-medium">
              {t("donorDashboard.analytics.monthlyActivitySubtitle")}
            </p>
          </div>
          {loading ? (
            <SkeletonBarChart bars={6} />
          ) : monthlyData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={monthlyData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e2e8f0"
                />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#64748b", fontSize: 11 }}
                  label={{ value: t("donorDashboard.analytics.month"), position: 'insideBottom', offset: -5, style: { fontSize: 12, fill: '#64748b' } }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#64748b", fontSize: 11 }}
                  allowDecimals={false}
                  tickFormatter={(value) => convertToNepaliNumerals(value, language === "ne")}
                  label={{ value: t("donorDashboard.analytics.donationCount"), angle: -90, position: 'insideLeft', style: { fontSize: 12, fill: '#64748b' } }}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid #e2e8f0",
                    boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                  }}
                  formatter={(value) => [
                    typeof value === "string" || typeof value === "number"
                      ? convertToNepaliNumerals(value, language === "ne")
                      : "",
                    t("donorDashboard.analytics.donationCount"),
                  ]}
                />
                <Bar dataKey="count" fill="#10b981" radius={[6, 6, 0, 0]} name="Donations" />
                <Legend 
                  verticalAlign="top" 
                  height={36}
                  iconType="circle"
                  wrapperStyle={{ fontSize: 12 }}
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-64 flex items-center justify-center text-slate-500 text-sm">
              {t("donorDashboard.analytics.noActivity")}
            </div>
          )}
        </div>
      </div>
      </section>

      {/* 4. Recent Activity & Resources */}
      <section className="w-full">
        <div className="mb-4">
          <h2 className="text-lg font-bold text-slate-900 tracking-tight">
            {t("donorDashboard.activity.title")}
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            {t("donorDashboard.activity.subtitle")}
          </p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left Side: Pipeline Intake Monitoring Board */}
        <div className="lg:col-span-8 bg-white rounded-xl border border-slate-200 shadow-sm shadow-slate-100/40 overflow-hidden">
          <div className="p-6 md:p-8 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-slate-900 tracking-tight">
                {t("donorDashboard.activity.recentHistory")}
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                {t("donorDashboard.activity.recentHistorySubtitle")}
              </p>
            </div>
            <button
              onClick={() => router.push("/donor/history")}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:text-emerald-800 dark:hover:text-emerald-300 bg-emerald-50 hover:bg-emerald-100/80 dark:hover:bg-emerald-900/50 px-3.5 py-2 rounded-xl transition-all duration-200"
            >
              {t("donorDashboard.activity.allSubmissions")}
            </button>
          </div>

          <div className="divide-y divide-slate-100/80">
            {loading ? (
              <SkeletonListRows rows={4} />
            ) : openDonationRequests.length > 0 ? (
              openDonationRequests.map((req) => {
                return (
                  <div
                    key={req.id}
                    className="p-6 flex flex-col sm:flex-row sm:items-start justify-between gap-5 hover:bg-slate-50/40 transition-all duration-200"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="text-sm md:text-base font-bold text-slate-800 tracking-tight leading-snug">
                          {req.items}
                        </h4>
                        <span className="text-[10px] bg-slate-100 text-slate-600 font-semibold px-2.5 py-0.5 rounded-md border border-slate-200/40/40">
                          {req.category}
                        </span>
                      </div>

                      {req.acceptedBy ? (
                        <p className="text-xs font-medium text-slate-500 flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-500 inline-block" />
                          {t("donorDashboard.activity.acceptedBy")}{" "}
                          <span className="text-blue-600 font-bold hover:underline cursor-pointer transition">
                            {req.acceptedBy}
                          </span>
                        </p>
                      ) : (
                        <p className="text-xs text-slate-500 font-medium">
                          {req.statusDesc}
                        </p>
                      )}

                      <span className="text-[11px] text-slate-500 block font-medium">
                        {req.date}
                      </span>
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2 border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-100 shrink-0">
                      <span
                        className={`text-[10px] px-3 py-1 font-extrabold rounded-full border tracking-wider uppercase ${req.statusStyle}`}
                      >
                        {req.status}
                      </span>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="p-12 text-center">
                <p className="text-sm text-slate-500 font-medium">
                  {t("donorDashboard.activity.noDonations")}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  {t("donorDashboard.activity.noDonationsDesc")}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Structural System Guidelines and Incentives */}
        <div className="lg:col-span-4 space-y-8">
          {/* Quick Informational System Guide Context */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm shadow-slate-100/40 space-y-4">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">
              {t("donorDashboard.guide.title")}
            </h3>

            <div className="space-y-4 pt-1">
              <div className="flex gap-3.5 items-start">
                <div className="text-xs font-black text-emerald-700 bg-emerald-50 border border-emerald-100 w-6 h-6 rounded-xl flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
                  1
                </div>
                <p className="text-xs md:text-sm text-slate-500 font-medium leading-relaxed">
                  {t("donorDashboard.guide.step1")}
                </p>
              </div>
              <div className="flex gap-3.5 items-start">
                <div className="text-xs font-black text-emerald-700 bg-emerald-50 border border-emerald-100 w-6 h-6 rounded-xl flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
                  2
                </div>
                <p className="text-xs md:text-sm text-slate-500 font-medium leading-relaxed">
                  {t("donorDashboard.guide.step2")}
                </p>
              </div>
              <div className="flex gap-3.5 items-start">
                <div className="text-xs font-black text-emerald-700 bg-emerald-50 border border-emerald-100 w-6 h-6 rounded-xl flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
                  3
                </div>
                <p className="text-xs md:text-sm text-slate-500 font-medium leading-relaxed">
                  {t("donorDashboard.guide.step3")}
                </p>
              </div>
            </div>
          </div>

          {/* Premium Gamified Rewards Widget */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4 relative overflow-hidden">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-widest">
              {t("donorDashboard.incentives.title")}
            </h4>
            <p className="text-xs md:text-sm text-slate-600 font-medium leading-relaxed">
              {t("donorDashboard.incentives.description")}
            </p>
            <button
              onClick={() => router.push("/donor/rewards")}
              className="inline-flex items-center gap-1 text-xs font-extrabold text-slate-700 hover:text-slate-800 transition group pt-1"
            >
              {t("donorDashboard.incentives.button")}
            </button>
          </div>
        </div>
        </div>
      </section>
    </div>
  );
}
