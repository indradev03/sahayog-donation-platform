"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import Image from "next/image";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  ArrowLeft,
  Trash2,
  Mail,
  Phone,
  MapPin,
  Calendar,
  BadgeCheck,
  Clock,
  HeartHandshake,
  Hash,
  User as UserIcon,
  Loader2,
  Building2,
  FileText,
  ExternalLink,
  CheckCircle,
  Package,
  Truck,
  ChevronRight,
  Download,
} from "lucide-react";

import { getNGOByIdApi, NGO, getNgoStatisticsByIdApi, getNgoClaimedDonationsByIdApi, NGOStatistics } from "@/app/lib/api/admin.api";
import {
  deleteNGOAction,
  verifyNGOAction,
} from "@/app/lib/actions/admin.actions";
import { getImageUrl, resolveUploadUrl } from "@/app/lib/utils/getImageUrl";
import DeleteConfirmationModal from "@/app/(_dashboard)/admin/components/donation/DeleteConfirmationModal";
import { Donation } from "@/app/lib/api/donor.api";

export default function AdminNGODetailPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params.id;

  const [ngo, setNgo] = useState<NGO | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [statistics, setStatistics] = useState<NGOStatistics | null>(null);
  const [recentDonations, setRecentDonations] = useState<Donation[]>([]);

  const fetchNGO = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const res = await getNGOByIdApi(id);
      setNgo(res.data);
    } catch (err) {
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  }, [id]);

  const fetchStatistics = useCallback(async () => {
    if (!id) return;
    try {
      const res = await getNgoStatisticsByIdApi(id);
      setStatistics(res.data);
    } catch (err) {
      console.error("Failed to fetch statistics:", err);
    }
  }, [id]);

  const fetchRecentDonations = useCallback(async () => {
    if (!id) return;
    try {
      const res = await getNgoClaimedDonationsByIdApi(id, 5);
      setRecentDonations(res.data);
    } catch (err) {
      console.error("Failed to fetch recent donations:", err);
    }
  }, [id]);

  useEffect(() => {
    fetchNGO();
    fetchStatistics();
    fetchRecentDonations();
  }, [fetchNGO, fetchStatistics, fetchRecentDonations]);

  const handleToggleVerify = async () => {
    if (!ngo) return;
    setVerifying(true);
    const res = await verifyNGOAction(ngo._id, !ngo.isVerified);
    setVerifying(false);

    if (res.success) {
      toast.success(ngo.isVerified ? "NGO unverified." : "NGO verified.");
      fetchNGO();
    } else {
      toast.error(res.errors?.root || "Failed to update NGO.");
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    const res = await deleteNGOAction(id);
    setDeleting(false);

    if (res.success) {
      toast.success("NGO deleted.");
      router.push("/admin/ngos");
    } else {
      toast.error(res.errors?.root || "Failed to delete NGO.");
      setConfirmDelete(false);
    }
  };

  const image = ngo?.profileImage
    ? ngo.profileImage.startsWith("http")
      ? `${ngo.profileImage}?t=${Date.now()}`
      : `${getImageUrl("profile", ngo.profileImage)}?t=${Date.now()}`
    : null;

  if (loading)
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
      </div>
    );

  if (notFound || !ngo)
    return (
      <div className="text-center py-20">
        <h2 className="text-xl font-bold text-slate-800">NGO not found</h2>
        <button
          onClick={() => router.push("/admin/ngos")}
          className="mt-4 text-emerald-600 underline"
        >
          Return to list
        </button>
      </div>
    );

  return (
    <div className="p-1">
      <ToastContainer position="top-right" autoClose={3000} />

      {/* MAIN CONTAINER */}
      <div className="w-full space-y-6 py-8 px-2 max-w-8xl mx-auto">
        {/* PAGE HEADER */}
        <div className="mb-6">
          <h1 className="text-4xl font-extrabold tracking-tight text-emerald-900">NGO Profile</h1>
          <p className="text-sm text-slate-500 mt-1">View and manage NGO information and donation history</p>
        </div>

        {/* NAVIGATION */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <button
            onClick={() => router.push("/admin/ngos")}
            className="inline-flex items-center gap-2 text-emerald-600 hover:text-emerald-700 transition-colors font-medium text-sm group"
          >
            <div className="p-2 rounded-lg bg-emerald-50 group-hover:bg-emerald-100 transition-colors">
              <ArrowLeft className="w-4 h-4" />
            </div>
            Back to NGOs
          </button>
        </div>

        {/* PROFILE HEADER */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          {/* Green Header */}
          <div className="bg-gradient-to-r from-emerald-600 to-emerald-700 h-24"></div>

          <div className="px-6 pb-6 -mt-12">
            <div className="flex flex-col md:flex-row gap-6 items-start">
              {/* Profile Picture */}
              <div className="flex-shrink-0 relative">
                <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-white shadow-lg bg-gradient-to-br from-emerald-400 to-emerald-600">
                  {image ? (
                    <Image
                      src={image}
                      alt={ngo.organizationName}
                      width={96}
                      height={96}
                      className="object-cover"
                      unoptimized
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-white font-bold text-2xl">
                      {ngo.organizationName
                        .split(" ")
                        .map((word) => word[0])
                        .join("")
                        .toUpperCase()
                        .slice(0, 2)}
                    </div>
                  )}
                </div>
                <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-emerald-500 rounded-full border-4 border-white flex items-center justify-center">
                  <CheckCircle className="w-4 h-4 text-white" />
                </div>
              </div>

              {/* Profile Info */}
              <div className="flex-1 pt-2">
                <div>
                  <div className="flex items-center gap-3 flex-wrap">
                    <h1 className="text-2xl font-bold text-white">
                      {ngo.organizationName}
                    </h1>
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700 border border-emerald-200">
                      <BadgeCheck className="w-3 h-3" />
                      {ngo.isVerified ? "Verified NGO" : "Pending Verification"}
                    </div>
                  </div>
                  <p className="text-emerald-500 font-semibold mt-1">{ngo.email}</p>
                  <div className="flex items-center gap-4 mt-2 text-sm text-slate-500 flex-wrap">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-slate-400" />
                      {ngo.address || "Location not specified"}
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-slate-400" />
                      Member since{" "}
                      {ngo.createdAt
                        ? new Date(ngo.createdAt).toLocaleDateString(
                            undefined,
                            {
                              month: "long",
                              day: "numeric",
                              year: "numeric",
                            },
                          )
                        : "—"}
                    </div>
                    <button
                      onClick={handleToggleVerify}
                      className="ml-4 px-4 py-2 rounded-xl bg-emerald-50 text-emerald-700 text-sm font-semibold hover:bg-emerald-100 transition-all border border-emerald-100"
                    >
                      {verifying
                        ? "Updating..."
                        : ngo.isVerified
                          ? "Unverify"
                          : "Verify"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* SUMMARY CARDS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {/* Total Claimed */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 hover:shadow-md transition-shadow">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center">
                <Package className="w-5 h-5 text-emerald-600" />
              </div>
              <span className="text-sm font-semibold text-slate-600">Total Claimed</span>
            </div>
            <p className="text-3xl font-bold text-slate-900 mb-1">
              {statistics?.totalClaimed || 0}
            </p>
            <div className="flex items-center gap-4 mt-3">
              <div className="flex-1 p-3 rounded-lg">
                <p className="text-xs text-slate-500 mb-1">Completed</p>
                <p className="text-lg font-bold text-emerald-600">{statistics?.completedPickups || 0}</p>
              </div>
              <div className="flex-1 p-3 rounded-lg">
                <p className="text-xs text-slate-500 mb-1">In Progress</p>
                <p className="text-lg font-bold text-amber-600">{statistics?.inProgress || 0}</p>
              </div>
            </div>
          </div>

          {/* Available Donations */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 hover:shadow-md transition-shadow">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                <Building2 className="w-5 h-5 text-blue-600" />
              </div>
              <span className="text-sm font-semibold text-slate-600">Available</span>
            </div>
            <p className="text-3xl font-bold text-slate-900 mb-1">
              {statistics?.availableDonations || 0}
            </p>
            <div className="mt-3 p-3 rounded-lg">
              <p className="text-xs font-semibold text-slate-600">
                Donations available to claim
              </p>
            </div>
          </div>

          {/* Organization Details */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 hover:shadow-md transition-shadow">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                <Hash className="w-5 h-5 text-purple-600" />
              </div>
              <span className="text-sm font-semibold text-slate-600">Registration</span>
            </div>
            <p className="text-lg font-bold text-slate-900 mb-1">
              {ngo.registrationNumber}
            </p>
            <div className="mt-3 p-3 rounded-lg">
              <p className="text-xs font-semibold text-slate-600">
                Established {ngo.yearEstablished}
              </p>
            </div>
          </div>
        </div>

        {/* PERSONAL DETAILS */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Building2 className="w-5 h-5 text-emerald-600" />
              NGO Information
            </h3>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Organization Name */}
              <div className="flex items-start gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100">
                <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center flex-shrink-0">
                  <Building2 className="w-5 h-5 text-emerald-600" />
                </div>
                <div className="flex-1">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Organization Name</p>
                  <p className="text-sm font-semibold text-slate-800">{ngo.organizationName}</p>
                </div>
              </div>

              {/* Email */}
              <div className="flex items-start gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100">
                <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center flex-shrink-0">
                  <Mail className="w-5 h-5 text-emerald-600" />
                </div>
                <div className="flex-1">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Email Address</p>
                  <p className="text-sm font-semibold text-slate-800">{ngo.email}</p>
                </div>
              </div>

              {/* Contact Person */}
              <div className="flex items-start gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100">
                <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center flex-shrink-0">
                  <UserIcon className="w-5 h-5 text-emerald-600" />
                </div>
                <div className="flex-1">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Contact Person</p>
                  <p className="text-sm font-semibold text-slate-800">{ngo.contactPerson}</p>
                </div>
              </div>

              {/* Registration Number */}
              <div className="flex items-start gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100">
                <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center flex-shrink-0">
                  <Hash className="w-5 h-5 text-emerald-600" />
                </div>
                <div className="flex-1">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Registration Number</p>
                  <p className="text-sm font-semibold text-slate-800">{ngo.registrationNumber}</p>
                </div>
              </div>

              {/* Location */}
              <div className="flex items-start gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100">
                <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center flex-shrink-0">
                  <MapPin className="w-5 h-5 text-emerald-600" />
                </div>
                <div className="flex-1">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Office Address</p>
                  <p className="text-sm font-semibold text-slate-800">{ngo.address || "—"}</p>
                </div>
              </div>

              {/* Registration Date */}
              <div className="flex items-start gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100">
                <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center flex-shrink-0">
                  <Calendar className="w-5 h-5 text-emerald-600" />
                </div>
                <div className="flex-1">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Registration Date</p>
                  <p className="text-sm font-semibold text-slate-800">
                    {ngo.createdAt
                      ? new Date(ngo.createdAt).toLocaleDateString(
                          undefined,
                          {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          },
                        )
                      : "—"}
                  </p>
                </div>
              </div>
            </div>

            {/* Verification Documents */}
            {(ngo.registrationDocPath || ngo.panCardPath) && (
              <div className="mt-6 pt-6 border-t border-slate-200">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">
                  Verification Documents
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {ngo.registrationDocPath && (
                    <DocumentCard
                      title="Registration Document"
                      path={ngo.registrationDocPath}
                    />
                  )}
                  {ngo.panCardPath && (
                    <DocumentCard title="PAN Card" path={ngo.panCardPath} />
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RECENT DONATIONS */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-lg font-bold text-slate-900">Recent Donations</h3>
            <div className="flex items-center gap-4">
              <span className="text-sm text-slate-500">{recentDonations.length} Total Items</span>
              <button className="text-sm font-semibold text-emerald-600 hover:text-emerald-700 flex items-center gap-1">
                View All ({recentDonations.length})
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
          <div className="p-6">
            {recentDonations.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4">
                  <Package className="w-8 h-8 text-slate-400" />
                </div>
                <p className="text-slate-400 font-medium">No donations claimed yet</p>
                <p className="text-slate-300 text-sm mt-1">This NGO hasn't claimed any donations</p>
              </div>
            ) : (
              <div className={`space-y-4 ${recentDonations.length > 3 ? 'max-h-96 overflow-y-auto custom-scrollbar pr-2' : ''}`}>
                {recentDonations.map((donation) => (
                  <div
                    key={donation._id}
                    className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-200 hover:border-emerald-200 transition-all"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 rounded-lg overflow-hidden bg-slate-200 flex-shrink-0">
                        {donation.photos && donation.photos.length > 0 ? (
                          <Image
                            src={resolveUploadUrl("donations", donation.photos[0])}
                            alt={donation.title}
                            width={64}
                            height={64}
                            className="w-full h-full object-cover"
                            unoptimized
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-emerald-100">
                            <Package className="w-8 h-8 text-emerald-600" />
                          </div>
                        )}
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900">{donation.title}</p>
                        <p className="text-sm text-slate-500 mt-1">
                          {donation.category} • {donation.quantity} {donation.unit}
                        </p>
                        <p className="text-xs text-slate-400 mt-1">
                          Donor: {typeof donation.donorId === 'object' && donation.donorId ? donation.donorId.fullName : 'Deleted user'}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                          donation.status === 'Completed'
                            ? 'bg-emerald-100 text-emerald-700'
                            : donation.status === 'PickedUp'
                            ? 'bg-blue-100 text-blue-700'
                            : donation.status === 'Claimed'
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {donation.status}
                      </span>
                      <p className="text-xs text-slate-400 mt-1">
                        {new Date(donation.createdAt).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric'
                        })}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <DeleteConfirmationModal
        open={confirmDelete}
        title="Delete NGO?"
        message={
          <>
            Permanently remove{" "}
            <span className="font-bold text-red-600">
              {ngo.organizationName}
            </span>{" "}
            and its data?
          </>
        }
        deleting={deleting}
        onClose={() => setConfirmDelete(false)}
        onConfirm={handleDelete}
      />
    </div>
  );
}

function DocumentCard({ title, path }: { title: string; path: string }) {
  const documentPath = path.startsWith('http')
    ? path
    : `/uploads/documents/${path.split('/').pop()}`;

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden hover:border-emerald-300 transition-all duration-200">
      {/* Header */}
      <div className="p-4 border-b border-slate-100 flex items-center gap-3">
        <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
          <FileText size={18} />
        </div>
        <h3 className="text-sm font-semibold text-slate-800">{title}</h3>
      </div>

      {/* Preview Area */}
      <div className="h-40 bg-slate-50 flex items-center justify-center">
        <FileText className="w-16 h-16 text-slate-200" />
      </div>

      {/* Action Link */}
      <div className="p-4 bg-white border-t border-slate-100 flex items-center justify-between">
        <a
          href={documentPath}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-xs font-bold text-emerald-700 hover:text-emerald-800 transition-colors"
        >
          <ExternalLink size={14} />
          Open in New Tab
        </a>
        <a
          href={documentPath}
          download
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-slate-800 transition-colors"
        >
          <Download size={14} />
          Download
        </a>
      </div>
    </div>
  );
}
