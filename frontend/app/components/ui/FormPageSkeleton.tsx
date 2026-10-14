import {
  Skeleton,
  SkeletonField,
  SkeletonRegion,
} from "@/app/components/ui/Skeleton";

/**
 * Loading state for the edit-form pages (edit reward, edit donation):
 * back button + title, a details section with fields beside an image panel,
 * a second section (more fields or a map), and the submit buttons.
 */
export default function FormPageSkeleton({
  label,
  secondSection = "fields",
}: {
  label?: string;
  secondSection?: "fields" | "map";
}) {
  return (
    <SkeletonRegion
      label={label}
      className="w-full max-w-[1400px] mx-auto px-6 py-12"
    >
      <div className="flex items-center gap-4 mb-10">
        <Skeleton className="h-10 w-10 rounded-full" />
        <div className="space-y-2">
          <Skeleton className="h-8 w-56" />
          <Skeleton className="h-4 w-72 max-w-full" />
        </div>
      </div>

      <div className="space-y-10">
        <section>
          <Skeleton className="h-4 w-40 mb-6" />
          <div className="grid lg:grid-cols-3 gap-10">
            <div className="lg:col-span-2 space-y-6">
              <div className="grid sm:grid-cols-2 gap-6">
                <SkeletonField />
                <SkeletonField />
              </div>
              <div className="grid sm:grid-cols-2 gap-6">
                <SkeletonField />
                <SkeletonField />
              </div>
              <SkeletonField tall />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="w-full h-56 rounded-lg" />
            </div>
          </div>
        </section>

        <section>
          <Skeleton className="h-4 w-40 mb-6" />
          {secondSection === "map" ? (
            <div className="space-y-4">
              <SkeletonField />
              <Skeleton className="w-full h-72 rounded-lg" />
            </div>
          ) : (
            <>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {Array.from({ length: 4 }).map((_, i) => (
                  <SkeletonField key={i} />
                ))}
              </div>
              <SkeletonField tall className="mt-6" />
            </>
          )}
        </section>

        <div className="flex justify-end gap-3">
          <Skeleton className="h-11 w-28 rounded-lg" />
          <Skeleton className="h-11 w-36 rounded-lg" />
        </div>
      </div>
    </SkeletonRegion>
  );
}
