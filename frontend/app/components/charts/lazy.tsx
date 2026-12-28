"use client";

import dynamic from "next/dynamic";

const load = () => import("./DashboardCharts");

// Same height as the charts, so nothing shifts when they appear
const ChartPlaceholder = () => <div style={{ height: 250 }} />;

/** Call when a dashboard mounts: fetches recharts alongside the page's data. */
export const preloadCharts = () => {
  // A failed preload is retried when the chart itself renders
  load().catch(() => {});
};

export const StatusDonutChart = dynamic(
  () => load().then((mod) => mod.StatusDonutChart),
  { ssr: false, loading: ChartPlaceholder },
);

export const MonthlyBarChart = dynamic(
  () => load().then((mod) => mod.MonthlyBarChart),
  { ssr: false, loading: ChartPlaceholder },
);

export const OverviewBarChart = dynamic(
  () => load().then((mod) => mod.OverviewBarChart),
  { ssr: false, loading: ChartPlaceholder },
);
