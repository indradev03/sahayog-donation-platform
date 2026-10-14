import {
  Skeleton,
  SkeletonCircle,
  SkeletonRegion,
} from "@/app/components/ui/Skeleton";

/**
 * Loading state for the donor / NGO profile pages:
 * header, left avatar card with action buttons, right info card.
 */
export default function ProfileSkeleton({
  label,
  infoFields = 6,
  withStatsBadge = false,
}: {
  label?: string;
  infoFields?: number;
  withStatsBadge?: boolean;
}) {
  return (
    <SkeletonRegion
      label={label}
      className="w-full max-w-8xl mx-auto px-4 py-8"
    >
      {/* Header */}
      <div className="mb-10 space-y-2">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>

      <div className="grid md:grid-cols-3 gap-8 items-start">
        {/* Left profile card */}
        <div className="space-y-6">
          <div className="relative bg-white border border-gray-100 rounded-2xl p-8 shadow-[0_8px_32px_0_rgba(0,0,0,0.04)] flex flex-col items-center">
            <Skeleton className="absolute top-0 left-0 right-0 h-32 rounded-b-none rounded-t-2xl" />
            <Skeleton className="relative h-3 w-24 mb-6" />
            <div className="relative mb-4 w-40 h-40 rounded-full border-4 border-white bg-white">
              <SkeletonCircle className="w-full h-full" />
            </div>
            <Skeleton className="h-7 w-44" />
            <Skeleton className="h-4 w-24 mt-2" />
            <Skeleton className="h-4 w-48 mt-2" />
            <Skeleton className="h-5 w-36 mt-6" />
            <div className="w-full mt-8 space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full rounded-2xl" />
              ))}
            </div>
          </div>

          {withStatsBadge && (
            <div className="bg-white border border-gray-100 rounded-2xl p-4 flex items-center justify-between shadow-sm">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-6 w-16 rounded-full" />
            </div>
          )}
        </div>

        {/* Right info card */}
        <div className="md:col-span-2">
          <div className="bg-white border border-gray-100 rounded-2xl p-8 shadow-[0_8px_32px_0_rgba(0,0,0,0.03)]">
            <div className="mb-8 pb-4 border-b border-gray-100">
              <Skeleton className="h-6 w-48" />
            </div>
            <div className="grid sm:grid-cols-2 gap-x-8 gap-y-6">
              {Array.from({ length: infoFields }).map((_, i) => (
                <div key={i} className="flex items-start gap-4 p-2">
                  <Skeleton className="w-11 h-11 rounded-xl shrink-0" />
                  <div className="flex-1 space-y-2 pt-1">
                    <Skeleton className="h-3 w-20" />
                    <Skeleton className="h-4 w-3/4" />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-8 pt-6 border-t border-gray-100 flex items-center gap-2">
              <SkeletonCircle className="w-3 h-3" />
              <Skeleton className="h-3 w-64 max-w-full" />
            </div>
          </div>
        </div>
      </div>
    </SkeletonRegion>
  );
}
