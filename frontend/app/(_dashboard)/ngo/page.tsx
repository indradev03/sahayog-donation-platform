"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Package, Handshake, Gift, ChevronRight } from "lucide-react";
import Button from "@/app/components/ui/button";
import { useLanguage } from "@/app/contexts/LanguageContext";
import { convertToNepaliNumerals } from "@/app/lib/utils/numberConverter";
import {
  getNgoStatisticsApi,
  getRecentNgoClaimsApi,
  type NgoStatistics,
  type NgoDonation,
} from "@/app/lib/api/ngo.api";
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

export default function NGODashboard() {
  const router = useRouter();
  const { t, language } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [statistics, setStatistics] = useState<NgoStatistics | null>(null);
  const [recentClaims, setRecentClaims] = useState<NgoDonation[]>([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, recentRes] = await Promise.all([
        getNgoStatisticsApi(),
        getRecentNgoClaimsApi(5),
      ]);

      setStatistics(statsRes.data);
      setRecentClaims(recentRes.data);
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
          name: t("ngoDashboard.status.completed"),
          value: statistics.completedPickups,
          color: "#10b981", // Green for completed
        },
        {
          name: t("ngoDashboard.status.inProgress"),
          value: statistics.inProgress,
          color: "#fbbf24", // Yellow for in progress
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

      // Count claims for this month
      const count = recentClaims.filter(claim => {
        const claimDate = new Date(claim.createdAt);
        return claimDate.getMonth() === monthIndex && claimDate.getFullYear() === year;
      }).length;

      data.push({ month: monthName, count, name: t("ngoDashboard.analytics.claimCount") });
    }

    // Convert count values to Nepali numerals if language is Nepali
    return data.map(item => ({
      ...item,
      displayCount: convertToNepaliNumerals(item.count, language === "ne")
    }));
  })();

  const recentClaimsList = recentClaims.map((claim) => {
    const date = new Date(claim.createdAt);
    const formattedDate = date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });

    // Translate category
    const translatedCategory = claim.category === "Food" ? t("category.food") :
                               claim.category === "Clothes" ? t("category.clothes") :
                               t("category.others");

    let status, statusDesc, statusStyle;

    if (claim.status === "Completed") {
      status = t("ngoDashboard.status.completed");
      statusDesc = "Successfully delivered to community center";
      statusStyle = "text-emerald-700 bg-emerald-50/80 border-emerald-200/60";
    } else if (claim.status === "PickedUp") {
      status = t("ngoDashboard.status.inProgress");
      statusDesc = "Items collected, delivering to beneficiaries";
      statusStyle = "text-blue-700 bg-blue-50/80 border-blue-200/60";
    } else if (claim.status === "Claimed") {
      status = t("ngoDashboard.status.claimed");
      statusDesc = "Ready for pickup coordination";
      statusStyle = "text-purple-700 bg-purple-50/80 border-purple-200/60";
    } else {
      status = t("ngoDashboard.status.available");
      statusDesc = "Available for pickup";
      statusStyle = "text-emerald-700 bg-emerald-50/80 border-emerald-200/60";
    }

    // Access donor name from populated donorId field
    const donorName = typeof claim.donorId === 'object' && claim.donorId !== null
      ? claim.donorId.fullName
      : "Unknown";

    return {
      id: claim._id,
      items: `${convertToNepaliNumerals(claim.quantity, language === "ne")}x ${claim.title}`,
      category: translatedCategory,
      donor: donorName,
      date: `Claimed ${formattedDate}`,
      status,
      statusDesc,
      statusStyle,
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
              {t("ngoDashboard.hero.badge")}
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {t("ngoDashboard.hero.title")}
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100/70 max-w-md font-medium leading-relaxed">
              {t("ngoDashboard.hero.description")}
            </p>
          </div>

          <div className="shrink-0">
            <Button
              variant="green"
              onClick={() => router.push("/ngo/donations")}
              className="w-full sm:w-auto font-bold px-7 py-4 rounded-2xl shadow-lg shadow-emerald-500/20 bg-emerald-500 hover:bg-emerald-400 text-white flex items-center justify-center transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0 text-sm"
            >
              {t("ngoDashboard.hero.button")}
            </Button>
          </div>
        </div>
      </div>

      {/* 2. Donation Statistics */}
      <section className="w-full">
        <div className="mb-4">
          <h2 className="text-lg font-bold text-slate-900 tracking-tight">
            {t("ngoDashboard.stats.title")}
          </h2>
          <p className="text-xs text-slate-400 font-medium">
            {t("ngoDashboard.stats.subtitle")}
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

          <div className="border border-slate-200 bg-white rounded-md px-5 py-4 md:px-6 md:py-5">
            <div className="flex items-center gap-2 mb-2">
              <Package className="w-4 h-4 text-slate-400" />
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                {t("ngoDashboard.stats.availableToClaim")}
              </p>
            </div>

            <p className="text-[28px] leading-none font-semibold tracking-[-0.03em] text-slate-900">
              {loading ? <Skeleton className="h-7 w-16" /> : convertToNepaliNumerals(statistics?.availableDonations || 0, language === "ne")}
            </p>
          </div>

          <div className="border border-slate-200 bg-white rounded-md px-5 py-4 md:px-6 md:py-5">
            <div className="flex items-center gap-2 mb-2">
              <Handshake className="w-4 h-4 text-slate-400" />
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                {t("ngoDashboard.stats.myClaimed")}
              </p>
            </div>

            <p className="text-[28px] leading-none font-semibold tracking-[-0.03em] text-slate-900">
              {loading ? <Skeleton className="h-7 w-16" /> : convertToNepaliNumerals(statistics?.totalClaimed || 0, language === "ne")}
            </p>
          </div>

          <div className="border border-slate-200 bg-white rounded-md px-5 py-4 md:px-6 md:py-5">
            <div className="flex items-center gap-2 mb-2">
              <Gift className="w-4 h-4 text-slate-400" />
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                {t("ngoDashboard.stats.completedPickups")}
              </p>
            </div>

            <p className="text-[28px] leading-none font-semibold tracking-[-0.03em] text-slate-900">
              {loading ? <Skeleton className="h-7 w-16" /> : convertToNepaliNumerals(statistics?.completedPickups || 0, language === "ne")}
            </p>
          </div>

        </div>
      </section>

      {/* 3. Charts Section */}
      <section className="w-full">
        <div className="mb-4">
          <h2 className="text-lg font-bold text-slate-900 tracking-tight">
            {t("ngoDashboard.analytics.title")}
          </h2>
          <p className="text-xs text-slate-400 font-medium">
            {t("ngoDashboard.analytics.subtitle")}
          </p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Claim Status Donut Chart */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm shadow-slate-100/40 p-6">
          <div className="mb-6">
            <h3 className="text-lg font-bold text-slate-900 tracking-tight">
              {t("ngoDashboard.analytics.claimStatus")}
            </h3>
            <p className="text-xs text-slate-400 font-medium">
              {t("ngoDashboard.analytics.claimStatusSubtitle")}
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
            <div className="h-64 flex items-center justify-center text-slate-400 text-sm">
              {t("ngoDashboard.analytics.noData")}
            </div>
          )}
        </div>

        {/* Monthly Activity Bar Chart */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm shadow-slate-100/40 p-6">
          <div className="mb-6">
            <h3 className="text-lg font-bold text-slate-900 tracking-tight">
              {t("ngoDashboard.analytics.monthlyActivity")}
            </h3>
            <p className="text-xs text-slate-400 font-medium">
              {t("ngoDashboard.analytics.monthlyActivitySubtitle")}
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
                  label={{ value: t("ngoDashboard.analytics.month"), position: 'insideBottom', offset: -5, style: { fontSize: 12, fill: '#64748b' } }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#64748b", fontSize: 11 }}
                  allowDecimals={false}
                  tickFormatter={(value) => convertToNepaliNumerals(value, language === "ne")}
                  label={{ value: t("ngoDashboard.analytics.claimCount"), angle: -90, position: 'insideLeft', style: { fontSize: 12, fill: '#64748b' } }}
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
                    t("ngoDashboard.analytics.claimCount"),
                  ]}
                />
                <Bar dataKey="count" fill="#10b981" radius={[6, 6, 0, 0]} name="Claims" />
                <Legend
                  verticalAlign="top"
                  height={36}
                  iconType="circle"
                  wrapperStyle={{ fontSize: 12 }}
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-64 flex items-center justify-center text-slate-400 text-sm">
              {t("ngoDashboard.analytics.noActivity")}
            </div>
          )}
        </div>
      </div>
      </section>

      {/* 4. Recent Activity & Resources */}
      <section className="w-full">
        <div className="mb-4">
          <h2 className="text-lg font-bold text-slate-900 tracking-tight">
            {t("ngoDashboard.activity.title")}
          </h2>
          <p className="text-xs text-slate-400 font-medium">
            {t("ngoDashboard.activity.subtitle")}
          </p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left Side: Pipeline Intake Monitoring Board */}
        <div className="lg:col-span-8 bg-white rounded-xl border border-slate-200 shadow-sm shadow-slate-100/40 overflow-hidden">
          <div className="p-6 md:p-8 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-slate-900 tracking-tight">
                {t("ngoDashboard.activity.recentHistory")}
              </h3>
              <p className="text-xs text-slate-400 font-medium">
                {t("ngoDashboard.activity.recentHistorySubtitle")}
              </p>
            </div>
            <button
              onClick={() => router.push("/ngo/my-claims")}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 hover:text-emerald-700 dark:hover:text-emerald-300 bg-emerald-50 hover:bg-emerald-100/80 dark:hover:bg-emerald-900/50 px-3.5 py-2 rounded-xl transition-all duration-200"
            >
              {t("ngoDashboard.activity.allClaims")}
            </button>
          </div>

          <div className="divide-y divide-slate-100/80">
            {loading ? (
              <SkeletonListRows rows={4} />
            ) : recentClaimsList.length > 0 ? (
              recentClaimsList.map((req) => {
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

                      <p className="text-xs font-medium text-slate-500 flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-500 inline-block" />
                        {t("ngoDashboard.activity.donor")}{" "}
                        <span className="text-green-600 font-bold hover:underline cursor-pointer transition">
                          {req.donor}
                        </span>
                      </p>

                      <span className="text-[11px] text-slate-400 block font-medium">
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
                  {t("ngoDashboard.activity.noClaims")}
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  {t("ngoDashboard.activity.noClaimsDesc")}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Structural System Guidelines and Incentives */}
        <div className="lg:col-span-4 space-y-8">
          {/* Quick Informational System Guide Context */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm shadow-slate-100/40 space-y-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">
              {t("ngoDashboard.guide.title")}
            </h3>

            <div className="space-y-4 pt-1">
              <div className="flex gap-3.5 items-start">
                <div className="text-xs font-black text-emerald-600 bg-emerald-50 border border-emerald-100 w-6 h-6 rounded-xl flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
                  1
                </div>
                <p className="text-xs md:text-sm text-slate-500 font-medium leading-relaxed">
                  {t("ngoDashboard.guide.step1")}
                </p>
              </div>
              <div className="flex gap-3.5 items-start">
                <div className="text-xs font-black text-emerald-600 bg-emerald-50 border border-emerald-100 w-6 h-6 rounded-xl flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
                  2
                </div>
                <p className="text-xs md:text-sm text-slate-500 font-medium leading-relaxed">
                  {t("ngoDashboard.guide.step2")}
                </p>
              </div>
              <div className="flex gap-3.5 items-start">
                <div className="text-xs font-black text-emerald-600 bg-emerald-50 border border-emerald-100 w-6 h-6 rounded-xl flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
                  3
                </div>
                <p className="text-xs md:text-sm text-slate-500 font-medium leading-relaxed">
                  {t("ngoDashboard.guide.step3")}
                </p>
              </div>
            </div>
          </div>

          {/* Impact Widget */}
          <div className="bg-linear-to-br from-emerald-500/5 via-emerald-500/1 to-transparent rounded-xl border border-emerald-500/10 p-6 space-y-4 relative overflow-hidden">
            <div className="absolute top-0 right-0 -mt-10 -mr-10 w-24 h-24 bg-emerald-500/5 rounded-full blur-xl pointer-events-none" />

            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-500 flex items-center justify-center text-white shrink-0 shadow-md shadow-emerald-500/10">
                <Gift className="w-4 h-4" />
              </div>
              <h4 className="text-xs font-bold text-emerald-950 uppercase tracking-widest">
                {t("ngoDashboard.impact.title")}
              </h4>
            </div>
            <p className="text-xs md:text-sm text-emerald-900/80 font-medium leading-relaxed">
              {t("ngoDashboard.impact.description")}
            </p>
            <button
              onClick={() => router.push("/ngo/my-claims")}
              className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-700 hover:text-emerald-800 transition group pt-1"
            >
              View All Claims
              <ChevronRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
            </button>
          </div>

          {/* Premium Gamified Rewards Widget */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4 relative overflow-hidden">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-widest">
              {t("ngoDashboard.incentives.title")}
            </h4>
            <p className="text-xs md:text-sm text-slate-600 font-medium leading-relaxed">
              {t("ngoDashboard.incentives.description")}
            </p>
            <button
              onClick={() => router.push("/ngo/my-claims")}
              className="inline-flex items-center gap-1 text-xs font-extrabold text-slate-700 hover:text-slate-800 transition group pt-1"
            >
              {t("ngoDashboard.incentives.button")}
            </button>
          </div>
        </div>
      </div>
      </section>
    </div>
  );
}
