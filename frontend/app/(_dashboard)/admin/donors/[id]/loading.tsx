import AdminProfileSkeleton from "../../components/AdminProfileSkeleton";

// Shown instantly while navigating to a donor's detail page
export default function Loading() {
  return <AdminProfileSkeleton infoFields={5} />;
}
