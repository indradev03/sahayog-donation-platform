import FormPageSkeleton from "@/app/components/ui/FormPageSkeleton";

// Shown instantly while navigating to the edit donation page
export default function Loading() {
  return <FormPageSkeleton secondSection="map" />;
}
