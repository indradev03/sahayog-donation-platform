"use client";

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
import { convertToNepaliNumerals } from "@/app/lib/utils/numberConverter";

// Import these through ./lazy so recharts stays out of the page's own bundle.

const tooltipStyle = {
  borderRadius: "12px",
  border: "1px solid #e2e8f0",
  boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
};

const tick = { fill: "#64748b", fontSize: 11 };
const axisLabelStyle = { fontSize: 12, fill: "#64748b" };

export function StatusDonutChart({
  data,
  nepali = false,
}: {
  data: { name: string; value: number; color: string }[];
  nepali?: boolean;
}) {
  return (
    <ResponsiveContainer width="100%" height={250}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          labelLine={false}
          label={({ name, percent }) =>
            percent === undefined
              ? name
              : `${name} ${convertToNepaliNumerals(Math.round(percent * 100), nepali)}%`
          }
          outerRadius={80}
          innerRadius={50}
          fill="#8884d8"
          dataKey="value"
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function MonthlyBarChart({
  data,
  barName,
  monthLabel,
  countLabel,
  nepali,
}: {
  data: { month: string; count: number }[];
  barName: string;
  monthLabel: string;
  countLabel: string;
  nepali: boolean;
}) {
  return (
    <ResponsiveContainer width="100%" height={250}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
        <XAxis
          dataKey="month"
          axisLine={false}
          tickLine={false}
          tick={tick}
          label={{ value: monthLabel, position: "insideBottom", offset: -5, style: axisLabelStyle }}
        />
        <YAxis
          axisLine={false}
          tickLine={false}
          tick={tick}
          allowDecimals={false}
          tickFormatter={(value) => convertToNepaliNumerals(value, nepali)}
          label={{ value: countLabel, angle: -90, position: "insideLeft", style: axisLabelStyle }}
        />
        <Tooltip
          contentStyle={tooltipStyle}
          formatter={(value) => [
            typeof value === "string" || typeof value === "number"
              ? convertToNepaliNumerals(value, nepali)
              : "",
            countLabel,
          ]}
        />
        <Bar dataKey="count" fill="#10b981" radius={[6, 6, 0, 0]} name={barName} />
        <Legend verticalAlign="top" height={36} iconType="circle" wrapperStyle={{ fontSize: 12 }} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function OverviewBarChart({
  data,
}: {
  data: { name: string; value: number }[];
}) {
  return (
    <ResponsiveContainer width="100%" height={250}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={tick} />
        <YAxis axisLine={false} tickLine={false} tick={tick} />
        <Tooltip contentStyle={tooltipStyle} />
        <Bar dataKey="value" fill="#10b981" radius={[6, 6, 0, 0]} />
        <Legend verticalAlign="top" height={36} iconType="circle" wrapperStyle={{ fontSize: 12 }} />
      </BarChart>
    </ResponsiveContainer>
  );
}
