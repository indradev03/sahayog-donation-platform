import AdminProfileSkeleton from "../../components/AdminProfileSkeleton";

// Shown instantly while navigating to an NGO's detail page
export default function Loading() {
  return <AdminProfileSkeleton infoFields={6} />;
}
