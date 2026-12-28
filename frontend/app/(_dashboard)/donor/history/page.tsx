"use client";

import { JSX, useEffect, useState } from "react";
import {
  getMyDonationsAction,
  deleteDonationAction,
} from "@/app/lib/actions/donation.actions";
import { Donation } from "@/app/lib/api/donation.api";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  Package,
  MapPin,
  XCircle,
  AlertCircle,
  CheckCircle,
  Clock,
  Mail,
  User,
  Edit,
  Trash2,
} from "lucide-react";
import Button from "@/app/components/ui/button";
import DeleteConfirmationModal from "@/app/(_dashboard)/admin/components/donation/DeleteConfirmationModal";
import DonationDetailsModal from "@/app/(_dashboard)/donor/components/DonationDetailsModal";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/app/contexts/LanguageContext";
import "@/app/contexts/translations/createDonation";
import "@/app/contexts/translations/common";
import { IMAGE_WIDTH, resolveUploadUrl } from "@/app/lib/utils/getImageUrl";
import { SkeletonCardGrid, SkeletonRegion } from "@/app/components/ui/Skeleton";

export default function DonationHistory() {
  const { t } = useLanguage();
  const [donations, setDonations] = useState<Donation[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [donationToDelete, setDonationToDelete] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [selectedDonation, setSelectedDonation] = useState<Donation | null>(
    null,
  );
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const router = useRouter();

  useEffect(() => {
    fetchDonations();
  }, []);

  const fetchDonations = async () => {
    setLoading(true);
    try {
      const res = await getMyDonationsAction();
      if (res.success) setDonations(res.data!.donations);
      else toast.error(t("donationHistory.error.fetchFailed"));
    } catch {
      toast.error(t("donationHistory.error.unexpected"));
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!donationToDelete) return;
    setDeleting(true);
    try {
      const res = await deleteDonationAction(donationToDelete);
      if (res.success) {
        toast.success(t("donationHistory.success.deleted"));
        setDonations(donations.filter((d) => d._id !== donationToDelete));
        setDeleteModalOpen(false);
      } else toast.error(res.errors?.root || t("donationHistory.error.deleteFailed"));
    } finally {
      setDeleting(false);
    }
  };

  const handleViewDetails = (donation: Donation) => {
    setSelectedDonation(donation);
    setDetailsModalOpen(true);
  };

  const closeDetailsModal = () => {
    setDetailsModalOpen(false);
    setSelectedDonation(null);
  };

  const filteredDonations = donations.filter((d) => {
    if (statusFilter === "All") return true;
    if (statusFilter === "Rejected") return d.adminStatus === "Rejected";
    if (statusFilter === "Available")
      return d.status === "Available" && d.adminStatus !== "Rejected";
    return d.status === statusFilter;
  });

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      Food: "bg-orange-50 text-orange-700 border-orange-200",
      Clothes: "bg-blue-50 text-blue-700 border-blue-200",
      Others: "bg-purple-50 text-purple-700 border-purple-200",
    };
    return colors[category] || "bg-slate-100 text-slate-600 border-slate-200";
  };

  const getCategoryLabel = (category: string) => {
    const labels: Record<string, string> = {
      Food: t("category.food"),
      Clothes: t("category.clothes"),
      Others: t("category.others"),
    };
    return labels[category] || category;
  };

  const filterOptions = [
    { label: t("donationHistory.filter.all"), value: "All" },
    { label: t("status.available"), value: "Available" },
    { label: t("status.claimed"), value: "Claimed" },
    { label: t("status.pickedUp"), value: "PickedUp" },
    { label: t("status.completed"), value: "Completed" },
    { label: t("status.rejected"), value: "Rejected" },
  ];

  const StatusBadge = ({
    admin,
    status,
  }: {
    admin: string;
    status: string;
  }) => {
    const getStatusLabel = (status: string) => {
      const labels: Record<string, string> = {
        Rejected: t("status.rejected"),
        Pending: t("status.pending"),
        Available: t("status.available"),
        Claimed: t("status.claimed"),
        PickedUp: t("status.pickedUp"),
        Completed: t("status.completed"),
      };
      return labels[status] || t("status.available");
    };

    const configs: Record<
      string,
      { color: string; icon: JSX.Element; label: string }
    > = {
      Rejected: {
        color: "bg-red-50 text-red-700 border-red-100",
        icon: <XCircle size={14} />,
        label: getStatusLabel(admin === "Rejected" ? "Rejected" : status),
      },
      Pending: {
        color: "bg-amber-50 text-amber-700 border-amber-100",
        icon: <AlertCircle size={14} />,
        label: getStatusLabel(admin === "Pending" ? "Pending" : status),
      },
      Available: {
        color: "bg-emerald-50 text-emerald-700 border-emerald-100",
        icon: <CheckCircle size={14} />,
        label: getStatusLabel(admin === "Available" ? "Available" : status),
      },
      Claimed: {
        color: "bg-blue-50 text-blue-700 border-blue-100",
        icon: <Clock size={14} />,
        label: getStatusLabel(admin === "Claimed" ? "Claimed" : status),
      },
      PickedUp: {
        color: "bg-amber-50 text-amber-700 border-amber-100",
        icon: <Package size={14} />,
        label: getStatusLabel(admin === "PickedUp" ? "PickedUp" : status),
      },
      Completed: {
        color: "bg-purple-50 text-purple-700 border-purple-100",
        icon: <CheckCircle size={14} />,
        label: getStatusLabel(admin === "Completed" ? "Completed" : status),
      },
    };
    const statusToUse = admin && configs[admin] ? admin : status;
    const c = configs[statusToUse] || {
        color: "bg-slate-100 text-slate-700 border-slate-200",
        icon: <CheckCircle size={14} />,
        label: getStatusLabel(status),
      };
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${c.color}`}
      >
        {c.icon} {c.label}
      </span>
    );
  };

  return (
    <div className="w-full max-w-8xl mx-auto h-screen flex flex-col py-8 px-2">
      <ToastContainer position="top-right" />
      
      {/* Sticky Header */}
      <div className="flex-shrink-0 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-emerald-700  font-serif">
              {t("donationHistory.title")}
            </h1>
            <p className="text-gray-500  mt-2">
              {t("donationHistory.description")}
            </p>
          </div>
          <div className="flex items-center">
            <Button
              onClick={() => router.push("/donor/create-donation")}
              variant="green"
              className="px-8 py-3 shadow-lg hover:shadow-emerald-200 transition-all"
            >
              {t("donationHistory.createButton")}
            </Button>
          </div>
        </div>

        {/* Status Filter (swipeable on small screens) */}
        <div className="flex items-center gap-3 overflow-x-auto pb-2 -mx-1 px-1">
          {filterOptions.map((filter) => (
            <button
              key={filter.value}
              onClick={() => setStatusFilter(filter.value)}
              className={`shrink-0 whitespace-nowrap px-4 sm:px-6 py-2.5 rounded-xl text-sm font-medium transition-all ${
                statusFilter === filter.value
                  ? "bg-linear-to-r bg-green-700 text-white shadow-md"
                  : "bg-white  border border-slate-200  text-slate-600  hover:border-emerald-300  hover:bg-emerald-50 "
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      {/* Scrollable Donations Grid */}
      <div className="flex-1 overflow-y-auto custom-scrollbar mt-6">
        {loading ? (
          <SkeletonRegion label={t("donationHistory.loading")}>
            <SkeletonCardGrid imageClassName="h-32" footer="none" />
          </SkeletonRegion>
        ) : filteredDonations.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
            <Package className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-slate-900 mb-2">
              {donations.length === 0
                ? t("donationHistory.noDonations")
                : t("donationHistory.noFilteredDonations")}
            </h3>
            <p className="text-sm text-slate-500">
              {donations.length === 0
                ? t("donationHistory.noDonationsDesc")
                : t("donationHistory.noFilteredDesc")}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 pb-4">
            {filteredDonations.map((d) => (
              <div
                key={d._id}
                onClick={() => handleViewDetails(d)}
                className="bg-white rounded-2xl border border-slate-200 transition-all duration-300 overflow-hidden flex flex-col cursor-pointer"
              >
                {/* Image */}
                {d.photos && d.photos.length > 0 ? (
                  <div className="relative h-32 bg-slate-100">
                    <img
                      loading="lazy"
                      decoding="async"
                      src={resolveUploadUrl("donations", d.photos[0], IMAGE_WIDTH.card)}
                      alt={d.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 right-3">
                      <StatusBadge admin={d.adminStatus} status={d.status} />
                    </div>
                  </div>
                ) : (
                  <div className="relative h-32 bg-slate-100 flex items-center justify-center">
                    <Package className="w-10 h-10 text-slate-300" />
                    <div className="absolute top-3 right-3">
                      <StatusBadge admin={d.adminStatus} status={d.status} />
                    </div>
                  </div>
                )}

                {/* Content */}
                <div className="p-3 space-y-2 flex-1 flex flex-col">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border ${getCategoryColor(d.category)}`}>
                        {getCategoryLabel(d.category)}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900 line-clamp-2">
                      {d.title}
                    </h3>
                    <p className="text-xs text-slate-500 line-clamp-2">
                      {d.description}
                    </p>
                  </div>

                  {/* Status-specific Alerts */}
                  {d.adminRejectionReason && (
                    <div className="p-2 bg-red-50 border border-red-100 rounded-xl">
                      <p className="text-xs text-red-700 font-medium">
                        {t("donationHistory.rejectionReason")}
                      </p>
                      <p className="text-xs text-red-600 line-clamp-1">
                        {d.adminRejectionReason}
                      </p>
                    </div>
                  )}

                  {/* NGO Claim Information */}
                  {d.claimedByNgoId && (
                    <div className="p-2 bg-blue-50 border border-blue-100 rounded-xl">
                      <div className="flex items-center gap-2">
                        {d.claimedByNgoId.profileImage ? (
                          <img
                            loading="lazy"
                            decoding="async"
                            src={resolveUploadUrl("profile", d.claimedByNgoId.profileImage, IMAGE_WIDTH.avatar)}
                            alt={d.claimedByNgoId.organizationName}
                            className="w-6 h-6 rounded-full object-cover"
                          />
                        ) : (
                          <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center">
                            <User className="w-3 h-3 text-blue-600" />
                          </div>
                        )}
                        <div className="flex-1">
                          <p className="text-xs text-blue-700 font-semibold flex items-center gap-1">
                            <CheckCircle size={10} />
                            {t("donationHistory.claimedBy")} {d.claimedByNgoId.organizationName}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Reward Points */}
                  {d.rewardPointsAwarded && d.rewardPointsAwarded > 0 && (
                    <div className="p-2 bg-emerald-50 border border-emerald-100 rounded-xl">
                      <p className="text-xs text-emerald-700 font-medium flex items-center gap-1">
                        <span className="text-sm">🎉</span>
                        {t("donationHistory.points").replace("{points}", d.rewardPointsAwarded.toString())}
                      </p>
                    </div>
                  )}

                  <div className="space-y-2 pt-2 border-t border-slate-100 mt-auto">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <Package className="w-3.5 h-3.5" />
                      <span>
                        {d.quantity} {d.unit}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <MapPin className="w-3.5 h-3.5" />
                      <span className="line-clamp-1">
                        {d.pickupAddress}
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2 border-t border-slate-100">
                    {d.adminStatus === "Pending" && (
                      <Button
                        onClick={(e) => {
                          e.stopPropagation();
                          router.push(`/donor/history/${d._id}`);
                        }}
                        variant="green"
                        className="flex-1 text-xs py-2 flex items-center justify-center gap-1"
                      >
                        <Edit size={12} />
                        {t("donationHistory.edit")}
                      </Button>
                    )}
                    <Button
                      onClick={(e) => {
                        e.stopPropagation();
                        setDonationToDelete(d._id);
                        setDeleteModalOpen(true);
                      }}
                      variant="red"
                      className="flex-1 text-xs py-2 flex items-center justify-center gap-1"
                    >
                      <Trash2 size={12} />
                      {t("donationHistory.delete")}
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <DeleteConfirmationModal
        open={deleteModalOpen}
        onClose={() => {
          setDeleteModalOpen(false);
          setDonationToDelete(null);
        }}
        onConfirm={handleDelete}
        deleting={deleting}
        title={t("donationHistory.deleteTitle")}
        message={t("donationHistory.deleteMessage")}
      />

      <DonationDetailsModal
        open={detailsModalOpen}
        donation={selectedDonation}
        onClose={closeDetailsModal}
        onEdit={(donation) => {
          closeDetailsModal();
          router.push(`/donor/history/${donation._id}`);
        }}
        onDelete={(donation) => {
          closeDetailsModal();
          setDonationToDelete(donation._id);
          setDeleteModalOpen(true);
        }}
      />
    </div>
  );
}
