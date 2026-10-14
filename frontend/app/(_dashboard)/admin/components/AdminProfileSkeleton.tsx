import {
  Skeleton,
  SkeletonCircle,
  SkeletonRegion,
} from "@/app/components/ui/Skeleton";

/**
 * Loading state for the admin donor / NGO detail pages:
 * header, banner card with avatar, stat cards, info grid, recent donations.
 */
export default function AdminProfileSkeleton({
  infoFields = 5,
}: {
  infoFields?: number;
}) {
  return (
    <SkeletonRegion className="p-1">
      <div className="w-full space-y-6 py-8 px-2 max-w-8xl mx-auto">
        {/* Page header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div className="space-y-2">
            <Skeleton className="h-10 w-64" />
            <Skeleton className="h-4 w-80 max-w-full" />
          </div>
          <Skeleton className="h-10 w-36 rounded-lg" />
        </div>

        {/* Banner + avatar */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <Skeleton className="h-24 rounded-none" />
          <div className="px-6 pb-6 -mt-12">
            <div className="flex flex-col md:flex-row gap-6 items-start">
              <div className="w-24 h-24 rounded-full border-4 border-white bg-white shrink-0">
                <SkeletonCircle className="w-full h-full" />
              </div>
              <div className="flex-1 pt-14 md:pt-14 space-y-3 w-full">
                <div className="flex items-center gap-3 flex-wrap">
                  <Skeleton className="h-7 w-52" />
                  <Skeleton className="h-6 w-20 rounded-full" />
                </div>
                <div className="flex items-center gap-4 flex-wrap">
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-4 w-32" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5"
            >
              <div className="flex items-center gap-3 mb-4">
                <Skeleton className="w-10 h-10 rounded-lg" />
                <Skeleton className="h-4 w-28" />
              </div>
              <Skeleton className="h-8 w-16 mb-3" />
              <Skeleton className="h-10 w-full rounded-lg" />
            </div>
          ))}
        </div>

        {/* Info grid */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100">
            <Skeleton className="h-6 w-48" />
          </div>
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            {Array.from({ length: infoFields }).map((_, i) => (
              <div
                key={i}
                className={`flex items-start gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100 ${
                  i === infoFields - 1 && infoFields % 2 === 1 ? "md:col-span-2" : ""
                }`}
              >
                <Skeleton className="w-10 h-10 rounded-lg shrink-0" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="h-4 w-3/4" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent donations */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-4 w-20" />
          </div>
          <div className="p-6 space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="flex items-center justify-between gap-4 p-4 rounded-xl border border-slate-200"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <Skeleton className="w-16 h-16 rounded-lg shrink-0" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-40" />
                    <Skeleton className="h-3 w-28" />
                  </div>
                </div>
                <Skeleton className="h-6 w-20 rounded-full shrink-0" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </SkeletonRegion>
  );
}
