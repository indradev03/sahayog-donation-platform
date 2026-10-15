import React from "react";

/**
 * Skeleton building blocks shared by every screen's loading state.
 * Keep all placeholders built from these so the pulse, colour and rounding
 * stay consistent across the app.
 */

// Single placeholder block — size and shape it with className (h-*, w-*, rounded-*).
// Rendered as a block <span> so it is valid anywhere, including inside <p>.
export function Skeleton({
  className = "",
  style,
}: {
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <span
      aria-hidden="true"
      style={style}
      className={`block animate-pulse rounded-md bg-slate-200/80 ${className}`}
    />
  );
}

// Wraps a whole skeleton screen/region so assistive tech announces "Loading"
export function SkeletonRegion({
  children,
  className = "",
  label = "Loading",
}: {
  children: React.ReactNode;
  className?: string;
  label?: string;
}) {
  return (
    <div role="status" aria-busy="true" aria-live="polite" className={className}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}

// Paragraph placeholder; the last line is shorter like real text
export function SkeletonText({
  lines = 3,
  className = "",
  lineClassName = "h-3",
}: {
  lines?: number;
  className?: string;
  lineClassName?: string;
}) {
  return (
    <div className={`space-y-2 ${className}`}>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          className={`${lineClassName} ${i === lines - 1 && lines > 1 ? "w-2/3" : "w-full"}`}
        />
      ))}
    </div>
  );
}

// Round avatar / icon placeholder
export function SkeletonCircle({ className = "w-10 h-10" }: { className?: string }) {
  return <Skeleton className={`rounded-full shrink-0 ${className}`} />;
}

// Donut chart + legend, matches the dashboard pie charts
export function SkeletonDonutChart({ legendItems = 3 }: { legendItems?: number }) {
  return (
    <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 sm:h-62.5">
      <div className="w-full sm:w-3/5 h-62.5 flex items-center justify-center">
        <div className="relative w-40 h-40">
          <Skeleton className="absolute inset-0 rounded-full" />
          <div className="absolute inset-7.5 rounded-full bg-white" />
        </div>
      </div>
      <div className="flex flex-wrap justify-center gap-x-5 gap-y-2 sm:block sm:space-y-3 sm:flex-1">
        {Array.from({ length: legendItems }).map((_, i) => (
          <div key={i} className="flex items-center gap-3">
            <SkeletonCircle className="w-4 h-4" />
            <Skeleton className="h-4 w-24" />
          </div>
        ))}
      </div>
    </div>
  );
}

// Vertical bar chart placeholder
export function SkeletonBarChart({ bars = 4 }: { bars?: number }) {
  const heights = ["h-3/5", "h-4/5", "h-2/5", "h-full", "h-1/2", "h-3/4"];
  return (
    <div className="h-62.5 flex items-end justify-around gap-6 px-6 pb-6 border-b border-l border-slate-100">
      {Array.from({ length: bars }).map((_, i) => (
        <Skeleton
          key={i}
          className={`w-12 rounded-t-lg rounded-b-none ${heights[i % heights.length]}`}
        />
      ))}
    </div>
  );
}

type SkeletonColumn = "avatar" | "text" | "short" | "badge" | "actions" | "thumb";

// Table body rows; describe each column so the skeleton mirrors the real table
export function SkeletonTableRows({
  rows = 5,
  columns,
  cellClassName = "px-6 py-4",
}: {
  rows?: number;
  columns: SkeletonColumn[];
  cellClassName?: string;
}) {
  const cell = (col: SkeletonColumn) => {
    switch (col) {
      case "avatar":
        return (
          <div className="flex items-center gap-3">
            <SkeletonCircle className="w-10 h-10" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-3 w-20" />
            </div>
          </div>
        );
      case "thumb":
        return (
          <div className="flex items-center gap-3">
            <Skeleton className="w-12 h-12 rounded-xl shrink-0" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-20" />
            </div>
          </div>
        );
      case "badge":
        return <Skeleton className="h-6 w-20 rounded-full" />;
      case "actions":
        return (
          <div className="flex justify-center gap-2">
            <Skeleton className="h-8 w-16 rounded-xl" />
            <Skeleton className="h-8 w-18 rounded-xl" />
          </div>
        );
      case "short":
        return <Skeleton className="h-4 w-20" />;
      default:
        return <Skeleton className="h-4 w-36" />;
    }
  };

  return (
    <>
      {Array.from({ length: rows }).map((_, r) => (
        <tr key={r} aria-hidden="true">
          {columns.map((col, c) => (
            <td key={c} className={cellClassName}>
              {cell(col)}
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

// Form field placeholder: label + input (use tall for textareas)
export function SkeletonField({
  tall = false,
  className = "",
}: {
  tall?: boolean;
  className?: string;
}) {
  return (
    <div className={`space-y-2 ${className}`}>
      <Skeleton className="h-3 w-24" />
      <Skeleton className={`w-full rounded-lg ${tall ? "h-28" : "h-11"}`} />
    </div>
  );
}

// List row: title + chip, a sub line, a date, and a status pill on the right
export function SkeletonListRows({
  rows = 4,
  className = "p-6",
}: {
  rows?: number;
  className?: string;
}) {
  return (
    <>
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          aria-hidden="true"
          className={`flex flex-col sm:flex-row sm:items-start justify-between gap-5 ${className}`}
        >
          <div className="space-y-2 flex-1">
            <div className="flex items-center gap-2">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-4 w-14" />
            </div>
            <Skeleton className="h-3 w-56 max-w-full" />
            <Skeleton className="h-3 w-24" />
          </div>
          <Skeleton className="h-6 w-24 rounded-full shrink-0" />
        </div>
      ))}
    </>
  );
}

// Responsive grid of donation-style cards (image, category chip, title, text, footer)
export function SkeletonCardGrid({
  count = 8,
  imageClassName = "h-40",
  footer = "meta",
  actions = false,
  chip = true,
}: {
  count?: number;
  imageClassName?: string;
  footer?: "meta" | "details" | "rows" | "none";
  actions?: boolean;
  chip?: boolean;
}) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 pb-4">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          aria-hidden="true"
          className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col"
        >
          <Skeleton className={`${imageClassName} w-full rounded-none`} />
          <div className="p-4 space-y-3 flex-1 flex flex-col">
            <div className="space-y-2">
              {chip && <Skeleton className="h-4 w-16" />}
              <Skeleton className="h-5 w-4/5" />
              <SkeletonText lines={2} />
            </div>
            {footer === "meta" && (
              <div className="space-y-2 pt-2 border-t border-slate-100">
                {[28, 40, 24].map((w, j) => (
                  <div key={j} className="flex items-center gap-2">
                    <Skeleton className="w-3.5 h-3.5 rounded-sm" />
                    <Skeleton className="h-3" style={{ width: `${w * 4}px` }} />
                  </div>
                ))}
              </div>
            )}
            {footer === "details" && (
              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                {Array.from({ length: 4 }).map((_, j) => (
                  <div key={j} className="space-y-1.5">
                    <Skeleton className="h-2.5 w-12" />
                    <Skeleton className="h-3 w-20" />
                  </div>
                ))}
              </div>
            )}
            {footer === "rows" && (
              <div className="space-y-2">
                {Array.from({ length: 5 }).map((_, j) => (
                  <div key={j} className="flex items-center justify-between">
                    <Skeleton className="h-3 w-16" />
                    <Skeleton className="h-3 w-20" />
                  </div>
                ))}
              </div>
            )}
            {actions && (
              <div className="flex gap-2 pt-2 border-t border-slate-100 mt-auto">
                <Skeleton className="flex-1 h-9 rounded-xl" />
                <Skeleton className="flex-1 h-9 rounded-xl" />
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
