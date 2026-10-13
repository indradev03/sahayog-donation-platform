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
  ShieldCheck,
  User as UserIcon,
  Loader2,
  CheckCircle,
  TrendingUp,
  Award,
  Building2,
  Lock,
  Package,
  Truck,
  ChevronRight,
} from "lucide-react";

import { getDonorByIdApi, AdminDonorRow, getDonorStatisticsByIdApi, getDonorDonationsByIdApi } from "@/app/lib/api/admin.api";
import { deleteDonorAction } from "@/app/lib/actions/admin.actions";
import { getImageUrl } from "@/app/lib/utils/getImageUrl";
import DeleteConfirmationModal from "@/app/(_dashboard)/admin/components/donation/DeleteConfirmationModal";
import { DonorStatistics, Donation } from "@/app/lib/api/donor.api";

export default function AdminDonorDetailPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params.id;

  const [donor, setDonor] = useState<AdminDonorRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [statistics, setStatistics] = useState<DonorStatistics | null>(null);
  const [recentDonations, setRecentDonations] = useState<Donation[]>([]);

  const fetchDonor = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const res = await getDonorByIdApi(id);
      setDonor(res.data);
    } catch (err) {
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  }, [id]);

  const fetchStatistics = useCallback(async () => {
    if (!id) return;
    try {
      const res = await getDonorStatisticsByIdApi(id);
      setStatistics(res.data);
    } catch (err) {
      console.error("Failed to fetch statistics:", err);
    }
  }, [id]);

  const fetchRecentDonations = useCallback(async () => {
    if (!id) return;
    try {
      const res = await getDonorDonationsByIdApi(id, 5);
      setRecentDonations(res.data);
    } catch (err) {
      console.error("Failed to fetch recent donations:", err);
    }
  }, [id]);

  useEffect(() => {
    fetchDonor();
    fetchStatistics();
    fetchRecentDonations();
  }, [fetchDonor, fetchStatistics, fetchRecentDonations]);

  const handleDelete = async () => {
    setDeleting(true);
    const res = await deleteDonorAction(id);
    setDeleting(false);

    if (res.success) {
      toast.success("Donor deleted successfully.");
      router.push("/admin/donors");
    } else {
      toast.error(res.errors?.root || "Failed to delete donor.");
      setConfirmDelete(false);
    }
  };

  const image = donor?.profileImage
    ? `${getImageUrl("profile", donor.profileImage)}?t=${Date.now()}`
    : null;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
      </div>
    );
  }

  if (notFound || !donor) {
    return (
      <div className="text-center py-20">
        <h2 className="text-xl font-bold text-slate-800">Donor not found</h2>
        <button
          onClick={() => router.push("/admin/donors")}
          className="mt-4 text-emerald-600 underline"
        >
          Return to list
        </button>
      </div>
    );
  }

  return (
    <div className="p-1">
      <ToastContainer position="top-right" autoClose={3000} />

      {/* MAIN CONTAINER */}
      <div className="w-full space-y-6 py-8 px-2 max-w-8xl mx-auto">
        {/* PAGE HEADER */}
        <div className="mb-6">
          <h1 className="text-4xl font-extrabold tracking-tight text-emerald-900">Donor Profile</h1>
          <p className="text-sm text-slate-500 mt-1">View and manage donor information and donation history</p>
        </div>

        {/* NAVIGATION */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <button
            onClick={() => router.push("/admin/donors")}
            className="inline-flex items-center gap-2 text-emerald-600 hover:text-emerald-700 transition-colors font-medium text-sm group"
          >
            <div className="p-2 rounded-lg bg-emerald-50 group-hover:bg-emerald-100 transition-colors">
              <ArrowLeft className="w-4 h-4" />
            </div>
            Back to Donors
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
                      alt={donor.fullName}
                      width={96}
                      height={96}
                      className="object-cover"
                      unoptimized
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-white font-bold text-2xl">
                      {donor.fullName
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
                <div className="flex items-center gap-3 flex-wrap">
                  <h1 className="text-2xl font-bold text-white">
                    {donor.fullName}
                  </h1>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700 border border-emerald-200">
                    <ShieldCheck className="w-3 h-3" />
                    Sahayog Verified Donor
                  </div>
                </div>
                <p className="text-emerald-500 font-semibold mt-1">@{donor.username}</p>
                <div className="flex items-center gap-4 mt-2 text-sm text-slate-500">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-slate-400" />
                    {donor.address || "Location not specified"}, Bagmati Province
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-slate-400" />
                    Member since{" "}
                    {donor.createdAt
                      ? new Date(donor.createdAt).toLocaleDateString(
                          undefined,
                          {
                            month: "long",
                            day: "numeric",
                            year: "numeric",
                          },
                        )
                      : "—"}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* SUMMARY CARDS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {/* Total Donations */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 hover:shadow-md transition-shadow">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center">
                <Package className="w-5 h-5 text-emerald-600" />
              </div>
              <span className="text-sm font-semibold text-slate-600">Total Donations</span>
            </div>
            <p className="text-3xl font-bold text-slate-900 mb-1">
              {statistics?.totalDonations || 0}
            </p>
            <div className="flex items-center gap-4 mt-3">
              <div className="flex-1 p-3 rounded-lg">
                <p className="text-xs text-slate-500 mb-1">Completed</p>
                <p className="text-lg font-bold text-emerald-600">{statistics?.completedDonations || 0}</p>
              </div>
              <div className="flex-1 p-3 rounded-lg">
                <p className="text-xs text-slate-500 mb-1">In Progress</p>
                <p className="text-lg font-bold text-amber-600">{(statistics?.totalDonations || 0) - (statistics?.completedDonations || 0)}</p>
              </div>
            </div>
          </div>

          {/* Impact Points */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                {(() => {
                  const points = statistics?.totalRewardPoints || donor?.rewardPoints || 0;
                  if (points >= 1000) {
                    return (
                      <>
                        <div className="w-10 h-10 rounded-lg bg-yellow-100 flex items-center justify-center">
                          <Award className="w-5 h-5 text-yellow-600" />
                        </div>
                        <span className="text-sm font-semibold text-slate-600">Impact Points</span>
                      </>
                    );
                  } else if (points >= 500) {
                    return (
                      <>
                        <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center">
                          <Award className="w-5 h-5 text-indigo-600" />
                        </div>
                        <span className="text-sm font-semibold text-slate-600">Impact Points</span>
                      </>
                    );
                  } else {
                    return (
                      <>
                        <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
                          <Award className="w-5 h-5 text-amber-600" />
                        </div>
                        <span className="text-sm font-semibold text-slate-600">Impact Points</span>
                      </>
                    );
                  }
                })()}
              </div>
              {(() => {
                const points = statistics?.totalRewardPoints || donor?.rewardPoints || 0;
                if (points >= 1000) {
                  return (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-yellow-600 bg-yellow-50 px-2 py-1 rounded-full border border-yellow-200">
                      Gold Tier
                    </span>
                  );
                } else if (points >= 500) {
                  return (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-full border border-indigo-200">
                      Silver Tier
                    </span>
                  );
                } else {
                  return (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600 bg-amber-50 px-2 py-1 rounded-full border border-amber-200">
                      Bronze Tier
                    </span>
                  );
                }
              })()}
            </div>
            <p className="text-3xl font-bold text-slate-900 mb-1">
              {statistics?.totalRewardPoints || donor?.rewardPoints || 0}
            </p>
            <div className="mt-3 p-3 rounded-lg">
              <p className="text-xs font-semibold text-slate-600">
                {(() => {
                  const points = statistics?.totalRewardPoints || donor?.rewardPoints || 0;
                  if (points >= 1000) {
                    return "🎉 Outstanding achievement!";
                  } else if (points >= 500) {
                    return `📈 ${1000 - points} points to Gold Tier`;
                  } else {
                    return `📈 ${500 - points} points to Silver Tier`;
                  }
                })()}
              </p>
            </div>
          </div>

          {/* NGOs Supported */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                  <Building2 className="w-5 h-5 text-blue-600" />
                </div>
                <span className="text-sm font-semibold text-slate-600">NGOs Supported</span>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-1 rounded-full">
                <CheckCircle className="w-3 h-3" />
                Verified
              </span>
            </div>
            <p className="text-3xl font-bold text-slate-900 mb-1">
              {(() => {
                const uniqueNgos = new Set<string>();
                recentDonations.forEach(d => {
                  if (d.claimedByNgoId) {
                    const ngoId = typeof d.claimedByNgoId === 'object' ? d.claimedByNgoId._id : d.claimedByNgoId;
                    uniqueNgos.add(ngoId);
                  }
                });
                return uniqueNgos.size;
              })()}
            </p>
            <div className="mt-3 p-3 rounded-lg">
              <p className="text-xs font-semibold text-slate-600">
                {(() => {
                  const ngoNames = new Set<string>();
                  recentDonations.forEach(d => {
                    if (d.claimedByNgoId && typeof d.claimedByNgoId === 'object') {
                      ngoNames.add(d.claimedByNgoId.organizationName);
                    }
                  });
                  const names = Array.from(ngoNames);
                  if (names.length === 0) return "No NGOs supported yet";
                  if (names.length <= 2) return names.join(", ");
                  return `${names.slice(0, 2).join(", ")} +${names.length - 2} more`;
                })()}
              </p>
            </div>
          </div>
        </div>

        {/* PERSONAL DETAILS */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <UserIcon className="w-5 h-5 text-emerald-600" />
              Personal Details
            </h3>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Email */}
              <div className="flex items-start gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100">
                <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center flex-shrink-0">
                  <Mail className="w-5 h-5 text-emerald-600" />
                </div>
                <div className="flex-1">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Email Address</p>
                  <p className="text-sm font-semibold text-slate-800">{donor.email}</p>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold text-emerald-600 bg-emerald-50 border border-emerald-200 mt-2">
                    <CheckCircle className="w-3 h-3" />
                    Verified
                  </span>
                </div>
              </div>

              {/* Phone */}
              <div className="flex items-start gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100">
                <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center flex-shrink-0">
                  <Phone className="w-5 h-5 text-emerald-600" />
                </div>
                <div className="flex-1">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Phone Number</p>
                  <p className="text-sm font-semibold text-slate-800">{donor.phoneNumber}</p>
                  <span className="text-xs text-slate-400 mt-2">NTC Nepal</span>
                </div>
              </div>

              {/* Gender */}
              <div className="flex items-start gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100">
                <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center flex-shrink-0">
                  <UserIcon className="w-5 h-5 text-emerald-600" />
                </div>
                <div className="flex-1">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Gender</p>
                  <p className="text-sm font-semibold text-slate-800">{donor.gender || "—"}</p>
                </div>
              </div>

              {/* Location */}
              <div className="flex items-start gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100">
                <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center flex-shrink-0">
                  <MapPin className="w-5 h-5 text-emerald-600" />
                </div>
                <div className="flex-1">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Primary Location</p>
                  <p className="text-sm font-semibold text-slate-800">{donor.address || "—"}</p>
                  <p className="text-xs text-slate-400 mt-2">Bagmati Province</p>
                </div>
              </div>

              {/* Registration Date */}
              <div className="flex items-start gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100 md:col-span-2">
                <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center flex-shrink-0">
                  <Calendar className="w-5 h-5 text-emerald-600" />
                </div>
                <div className="flex-1">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Registration Date</p>
                  <div className="flex items-center gap-4">
                    <p className="text-sm font-semibold text-slate-800">
                      {donor.createdAt
                        ? new Date(donor.createdAt).toLocaleDateString(
                            undefined,
                            {
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                            },
                          )
                        : "—"}
                    </p>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold text-emerald-600 bg-emerald-50 border border-emerald-200">
                      <TrendingUp className="w-3 h-3" />
                      Active for {donor.createdAt
                        ? Math.floor((Date.now() - new Date(donor.createdAt).getTime()) / (1000 * 60 * 60 * 24 * 30))
                        : 0} months
                    </span>
                  </div>
                </div>
              </div>
            </div>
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
                <p className="text-slate-400 font-medium">No donations yet</p>
                <p className="text-slate-300 text-sm mt-1">This donor hasn't made any donations</p>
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
                            src={donation.photos[0].startsWith('http') ? donation.photos[0] : `/uploads/donations/${donation.photos[0]}`}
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
                        {donation.claimedByNgoId && (
                          <p className="text-xs text-slate-400 mt-1">
                            Claimed by {typeof donation.claimedByNgoId === 'object'
                              ? donation.claimedByNgoId.organizationName
                              : 'NGO'}
                          </p>
                        )}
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
        title="Delete donor?"
        message={
          <>
            This will permanently remove{" "}
            <span className="font-bold text-red-600">{donor.fullName}</span>'s
            account.
          </>
        }
        deleting={deleting}
        onClose={() => setConfirmDelete(false)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
