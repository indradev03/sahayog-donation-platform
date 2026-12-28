"use client";

import { useState, useEffect } from "react";
import {
  Package,
  MapPin,
  Calendar,
  User,
  Truck,
  CheckCircle2,
  AlertCircle,
  Search,
  Filter,
  ArrowRight,
  X,
  ChevronLeft,
  ChevronRight,
  Phone,
  Mail,
  ShieldCheck,
  MessageCircle,
} from "lucide-react";
import { useRouter } from "next/navigation";
import {
  getNgoClaimedDonationsApi,
  pickupDonationApi,
  completeDonationApi,
  releaseClaimApi,
  deleteClaimedDonationApi,
  type Donation,
} from "@/app/lib/api/donation.api";
import Button from "@/app/components/ui/button";
import DeleteConfirmationModal from "@/app/(_dashboard)/admin/components/donation/DeleteConfirmationModal";
import StatusBadge from "@/app/components/ui/StatusBadge";
import { useLanguage } from "@/app/contexts/LanguageContext";
import "@/app/contexts/translations/common";
import "@/app/contexts/translations/ngoMyClaims";
import "@/app/contexts/translations/chat";
import { convertToNepaliNumerals } from "@/app/lib/utils/numberConverter";
import { IMAGE_WIDTH, resolveUploadUrl } from "@/app/lib/utils/getImageUrl";
import {
  Skeleton,
  SkeletonCardGrid,
  SkeletonRegion,
} from "@/app/components/ui/Skeleton";

export default function NGOMyClaimsPage() {
  const { t, language } = useLanguage();
  const router = useRouter();
  const [donations, setDonations] = useState<Donation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [donationToDelete, setDonationToDelete] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedDonation, setSelectedDonation] = useState<Donation | null>(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  useEffect(() => {
    fetchDonations();
  }, []);

  const fetchDonations = async () => {
    try {
      setLoading(true);
      const res = await getNgoClaimedDonationsApi();
      setDonations(res.data);
    } catch (err: any) {
      setError(err.message || "Failed to fetch claimed donations");
    } finally {
      setLoading(false);
    }
  };

  const handlePickup = async (id: string) => {
    try {
      setActionLoading(id);
      await pickupDonationApi(id);
      await fetchDonations();
    } catch (err: any) {
      setError(err.message || "Failed to mark as picked up");
    } finally {
      setActionLoading(null);
    }
  };

  const handleComplete = async (id: string) => {
    try {
      setActionLoading(id);
      await completeDonationApi(id);
      await fetchDonations();
    } catch (err: any) {
      setError(err.message || "Failed to mark as completed");
    } finally {
      setActionLoading(null);
    }
  };

  const handleRelease = async (id: string) => {
    try {
      setActionLoading(id);
      await releaseClaimApi(id);
      await fetchDonations();
    } catch (err: any) {
      setError(err.message || "Failed to release claim");
    } finally {
      setActionLoading(null);
    }
  };

  const handleDelete = async () => {
    if (!donationToDelete) return;

    setDeleting(true);

    try {
      await deleteClaimedDonationApi(donationToDelete);
      await fetchDonations();

      setDeleteModalOpen(false);
      setDonationToDelete(null);
    } catch (err: any) {
      setError(err.message || "Failed to delete donation");
    } finally {
      setDeleting(false);
    }
  };

  // Opens (or creates, for older claims) the chat with this donation's donor
  const openChat = (donationId: string) => {
    router.push(`/ngo/messages?donation=${donationId}`);
  };

  const handleViewDetails = (donation: Donation) => {
    setSelectedDonation(donation);
    setCurrentImageIndex(0);
    setShowDetailsModal(true);
  };

  const nextImage = () => {
    if (selectedDonation && selectedDonation.photos && selectedDonation.photos.length > 0) {
      setCurrentImageIndex((prev) => (prev + 1) % selectedDonation.photos.length);
    }
  };

  const prevImage = () => {
    if (selectedDonation && selectedDonation.photos && selectedDonation.photos.length > 0) {
      setCurrentImageIndex(
        (prev) => (prev - 1 + selectedDonation.photos.length) % selectedDonation.photos.length,
      );
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Available":
        return "text-emerald-700 bg-emerald-50/80 border-emerald-200/60";
      case "Claimed":
        return "text-green-700 bg-green-50/80 border-green-200/60";
      case "PickedUp":
        return "text-amber-700 bg-amber-50/80 border-amber-200/60";
      case "Completed":
        return "text-purple-700 bg-purple-50/80 border-purple-200/60";
      default:
        return "text-gray-700 bg-gray-50/80 border-gray-200/60";
    }
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      Food: "bg-orange-50 text-orange-700 border-orange-200",
      Clothes: "bg-blue-50 text-blue-700 border-blue-200",
      Others: "bg-purple-50 text-purple-700 border-purple-200",
    };
    return colors[category] || "bg-slate-100 text-slate-600 border-slate-200";
  };

  const getCategoryTranslation = (category: string) => {
    return category === "Food" ? t("category.food") :
           category === "Clothes" ? t("category.clothes") :
           t("category.others");
  };

  const getStatusTranslation = (status: string) => {
    return status === "Claimed" ? t("ngoMyClaims.filter.claimed") :
           status === "PickedUp" ? t("ngoMyClaims.filter.pickedUp") :
           status === "Completed" ? t("ngoMyClaims.filter.completed") :
           status;
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Claimed":
        return <CheckCircle2 className="w-5 h-5" />;
      case "PickedUp":
        return <Truck className="w-5 h-5" />;
      case "Completed":
        return <CheckCircle2 className="w-5 h-5" />;
      default:
        return <Package className="w-5 h-5" />;
    }
  };

  const filteredDonations =
    statusFilter === "all"
      ? donations
      : donations.filter((d) => d.status === statusFilter);

  const statusCounts = {
    all: donations.length,
    Claimed: donations.filter((d) => d.status === "Claimed").length,
    PickedUp: donations.filter((d) => d.status === "PickedUp").length,
    Completed: donations.filter((d) => d.status === "Completed").length,
  };

  if (loading) {
    return (
      <SkeletonRegion
        label={t("ngoMyClaims.loading")}
        className="w-full max-w-8xl mx-auto h-screen flex flex-col py-8 px-2"
      >
        <div className="shrink-0 space-y-4">
          <div className="space-y-2">
            <Skeleton className="h-9 w-56" />
            <Skeleton className="h-4 w-80 max-w-full" />
          </div>
          <div className="flex gap-2 overflow-hidden pb-2">
            {[20, 24, 24, 28, 24].map((w, i) => (
              <Skeleton
                key={i}
                className="h-10 rounded-xl shrink-0"
                style={{ width: `${w * 4}px` }}
              />
            ))}
          </div>
        </div>
        <div className="flex-1 overflow-hidden mt-4">
          <SkeletonCardGrid imageClassName="h-36" footer="details" actions />
        </div>
      </SkeletonRegion>
    );
  }

  if (error) {
    return (
      <div className="w-full py-12 flex items-center justify-center">
        <div className="text-center space-y-4 bg-red-50 border border-red-200 rounded-2xl p-8 max-w-md">
          <AlertCircle className="w-12 h-12 text-red-600 mx-auto" />
          <p className="text-sm text-red-700">{error}</p>
          <Button onClick={fetchDonations} className="w-full">
            {t("ngoMyClaims.error.tryAgain")}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-8xl mx-auto h-screen flex flex-col py-8 px-2">
      {/* Sticky Header */}
      <div className="flex-shrink-0 space-y-4">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-3xl font-semibold tracking-tight text-emerald-700 font-serif">
              {t("ngoMyClaims.title")}
            </h1>
            <p className="text-gray-500 mt-2">
              {t("ngoMyClaims.subtitle")}
            </p>
          </div>
        </div>

        {/* Status Filter Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-2">
          {["all", "Claimed", "PickedUp", "Completed"].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition ${
                statusFilter === status
                  ? "bg-green-700 text-white"
                  : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              {status === "all" ? t("ngoMyClaims.filter.all") : 
               status === "Claimed" ? t("ngoMyClaims.filter.claimed") :
               status === "PickedUp" ? t("ngoMyClaims.filter.pickedUp") :
               t("ngoMyClaims.filter.completed")} ({convertToNepaliNumerals(statusCounts[status as keyof typeof statusCounts], language === "ne")})
            </button>
          ))}
        </div>
      </div>

      {/* Scrollable Donations List */}
      <div className="flex-1 overflow-y-auto custom-scrollbar mt-4">
        {filteredDonations.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
            <Package className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-slate-900 mb-2">
              {t("ngoMyClaims.empty.title")}
            </h3>
            <p className="text-sm text-slate-500">
              {statusFilter === "all"
                ? t("ngoMyClaims.empty.all")
                : `${t("ngoMyClaims.empty.filtered")} "${statusFilter}"`}
            </p>
            {statusFilter === "all" && (
              <Button
                onClick={() => (window.location.href = "/ngo/donations")}
                className="mt-4"
              >
                {t("ngoMyClaims.empty.browse")}
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 pb-4">
          {filteredDonations.map((donation) => (
            <div
              key={donation._id}
              onClick={() => handleViewDetails(donation)}
              className="bg-white rounded-2xl border border-slate-200 transition-all duration-300 overflow-hidden flex flex-col cursor-pointer"
            >
              {/* Image */}
              {donation.photos && donation.photos.length > 0 ? (
                <div className="w-full h-36 bg-slate-100 overflow-hidden">
                  <img
                    loading="lazy"
                    decoding="async"
                    src={resolveUploadUrl("donations", donation.photos[0], IMAGE_WIDTH.card)}
                    alt={donation.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <div className="w-full h-36 bg-slate-100 flex items-center justify-center">
                  <Package className="w-10 h-10 text-slate-300" />
                </div>
              )}

              {/* Content */}
              <div className="p-3 flex-1 flex flex-col space-y-2">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border ${getCategoryColor(donation.category)}`}>
                      {getCategoryTranslation(donation.category)}
                    </span>
                    <span
                      className={`text-[10px] px-3 py-1 font-extrabold rounded-full border tracking-wider uppercase ${getStatusColor(
                        donation.status,
                      )}`}
                    >
                      {donation.status === "Claimed" ? t("ngoMyClaims.filter.claimed") :
                       donation.status === "PickedUp" ? t("ngoMyClaims.filter.pickedUp") :
                       donation.status === "Completed" ? t("ngoMyClaims.filter.completed") :
                       donation.status}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 line-clamp-1">
                    {donation.title}
                  </h3>
                  <p className="text-xs text-slate-500 line-clamp-2">
                    {donation.description}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                      {t("ngoMyClaims.card.quantity")}
                    </p>
                    <p className="text-xs font-medium text-slate-700">
                      {convertToNepaliNumerals(donation.quantity, language === "ne")} {donation.unit}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                      {t("ngoMyClaims.card.donor")}
                    </p>
                    <p className="text-xs font-medium text-slate-700 line-clamp-1">
                      {donation.donorId?.fullName ?? "Deleted user"}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                      {t("ngoMyClaims.card.pickupAddress")}
                    </p>
                    <p className="text-xs font-medium text-slate-700 line-clamp-1">
                      {donation.pickupAddress}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                      {t("ngoMyClaims.card.claimDate")}
                    </p>
                    <p className="text-xs font-medium text-slate-700">
                      {donation.claimedAt
                        ? new Date(donation.claimedAt).toLocaleDateString()
                        : t("ngoMyClaims.card.na")}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2 pt-2 border-t border-slate-100 mt-auto">
                  {/* CLAIMED: Two buttons */}
                  {donation.status === "Claimed" && (
                    <>
                      <Button
                        onClick={(e) => {
                          e.stopPropagation();
                          handlePickup(donation._id);
                        }}
                        disabled={actionLoading === donation._id}
                        className="flex-1 text-xs flex items-center justify-center gap-1 bg-amber-500 hover:bg-amber-400 py-2"
                      >
                        {actionLoading === donation._id ? (
                          t("ngoMyClaims.actions.updating")
                        ) : (
                          <>
                            <Truck className="w-3 h-3" /> {t("ngoMyClaims.actions.pickup")}
                          </>
                        )}
                      </Button>
                      <Button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRelease(donation._id);
                        }}
                        disabled={actionLoading === donation._id}
                        variant="red"
                        className="flex-1 text-xs flex items-center justify-center gap-1 py-2"
                      >
                        {actionLoading === donation._id
                          ? t("ngoMyClaims.actions.updating")
                          : t("ngoMyClaims.actions.release")}
                      </Button>
                    </>
                  )}

                  {/* PICKED UP: Indicator + Button */}
                  {donation.status === "PickedUp" && (
                    <>
                      <div className="flex-1 flex items-center justify-center gap-1 text-xs text-amber-700 bg-amber-50 border border-amber-200/60 rounded-xl font-medium py-2">
                        <Truck className="w-3 h-3" />
                        <span>{t("ngoMyClaims.status.pickedUp")}</span>
                      </div>
                      <Button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleComplete(donation._id);
                        }}
                        disabled={actionLoading === donation._id}
                        className="flex-1 text-xs flex items-center justify-center gap-1 py-2"
                      >
                        {actionLoading === donation._id ? (
                          t("ngoMyClaims.actions.updating")
                        ) : (
                          <>
                            <CheckCircle2 className="w-3 h-3" /> {t("ngoMyClaims.actions.complete")}
                          </>
                        )}
                      </Button>
                    </>
                  )}

                  {/* COMPLETED: Indicator + Delete Button */}
                  {donation.status === "Completed" && (
                    <>
                      <div className="flex-1 flex items-center justify-center gap-1 text-xs text-emerald-700 bg-emerald-50 border border-emerald-200/60 rounded-xl font-medium py-2">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>{t("ngoMyClaims.status.completed")}</span>
                      </div>
                      <Button
                        onClick={(e) => {
                          e.stopPropagation();
                          setDonationToDelete(donation._id);
                          setDeleteModalOpen(true);
                        }}
                        disabled={deleting}
                        variant="red"
                        className="flex-1 text-xs flex items-center justify-center gap-1 py-2"
                      >
                        {t("ngoMyClaims.actions.delete")}
                      </Button>
                    </>
                  )}

                  {/* Chat with the donor */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      openChat(donation._id);
                    }}
                    title={t("chat.messageDonor")}
                    aria-label={t("chat.messageDonor")}
                    className="shrink-0 w-9 flex items-center justify-center rounded-xl border-2 border-emerald-500 text-emerald-700 bg-white hover:bg-emerald-50 transition"
                  >
                    <MessageCircle className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
        )}
      </div>

      <DeleteConfirmationModal
        open={deleteModalOpen}
        title={t("ngoMyClaims.delete.title")}
        message={t("ngoMyClaims.delete.message")}
        deleting={deleting}
        onClose={() => {
          setDeleteModalOpen(false);
          setDonationToDelete(null);
        }}
        onConfirm={handleDelete}
      />

      {/* Donation Details Modal */}
      {showDetailsModal && selectedDonation && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-slate-900/40 px-4 overflow-y-auto py-8">
          <div className="my-auto w-full max-w-4xl rounded-2xl bg-white shadow-xl overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h2 className="text-3xl font-semibold tracking-tight text-emerald-700 font-serif">
                {t("ngoMyClaims.modal.title")}
              </h2>
              <button
                onClick={() => {
                  setShowDetailsModal(false);
                  setSelectedDonation(null);
                }}
                className="group flex h-9 w-9 items-center justify-center rounded-full bg-red-100 transition-colors hover:bg-red-600"
              >
                <X className="h-5 w-5 text-red-600 transition-colors group-hover:text-white" />
              </button>
            </div>

            <div className="p-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Left Column - Images */}
                <div>
                  {selectedDonation.photos && selectedDonation.photos.length > 0 ? (
                    <div className="relative">
                      <div className="aspect-square rounded-2xl overflow-hidden bg-gray-100">
                        <img
                          loading="lazy"
                          decoding="async"
                          src={resolveUploadUrl("donations", selectedDonation.photos[currentImageIndex], IMAGE_WIDTH.full)}
                          alt={`Donation photo ${currentImageIndex + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      {selectedDonation.photos.length > 1 && (
                        <>
                          <button
                            onClick={prevImage}
                            className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white rounded-full p-2 shadow-lg transition"
                          >
                            <ChevronLeft className="w-5 h-5 text-slate-700" />
                          </button>
                          <button
                            onClick={nextImage}
                            className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white rounded-full p-2 shadow-lg transition"
                          >
                            <ChevronRight className="w-5 h-5 text-slate-700" />
                          </button>
                        </>
                      )}

                      {/* Thumbnails */}
                      {selectedDonation.photos.length > 1 && (
                        <div className="flex gap-2 mt-4 overflow-x-auto pb-2">
                          {selectedDonation.photos.map((photo, index) => (
                            <button
                              key={index}
                              onClick={() => setCurrentImageIndex(index)}
                              className={`shrink-0 w-16 h-16 rounded-xl overflow-hidden border-2 transition ${
                                index === currentImageIndex
                                  ? "border-emerald-500"
                                  : "border-transparent hover:border-gray-300"
                              }`}
                            >
                              <img
                                loading="lazy"
                                decoding="async"
                                src={resolveUploadUrl("donations", photo, IMAGE_WIDTH.thumb)}
                                alt={`Thumbnail ${index + 1}`}
                                className="w-full h-full object-cover"
                              />
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="aspect-square rounded-2xl bg-gray-100 flex items-center justify-center">
                      <Package className="w-16 h-16 text-gray-500" />
                    </div>
                  )}

                  {/* Action Buttons based on status */}
                  {selectedDonation.status === "Claimed" && (
                    <div className="flex gap-3 mt-4">
                      <Button
                        onClick={() => {
                          handlePickup(selectedDonation._id);
                          setShowDetailsModal(false);
                        }}
                        disabled={actionLoading === selectedDonation._id}
                        className="flex-1 bg-amber-700 hover:bg-amber-400 text-white py-3 rounded-xl text-sm font-medium flex items-center justify-center gap-2"
                      >
                        {actionLoading === selectedDonation._id ? (
                          t("ngoMyClaims.actions.updating")
                        ) : (
                          <>
                            <Truck size={16} /> {t("ngoMyClaims.actions.markPickedUp")}
                          </>
                        )}
                      </Button>
                      <Button
                        onClick={() => {
                          handleRelease(selectedDonation._id);
                          setShowDetailsModal(false);
                        }}
                        disabled={actionLoading === selectedDonation._id}
                        variant="red"
                        className="flex-1 py-3 rounded-xl text-sm font-medium flex items-center justify-center gap-2"
                      >
                        {actionLoading === selectedDonation._id ? (
                          t("ngoMyClaims.actions.updating")
                        ) : (
                          t("ngoMyClaims.actions.releaseClaim")
                        )}
                      </Button>
                    </div>
                  )}

                  {selectedDonation.status === "PickedUp" && (
                    <Button
                      onClick={() => {
                        handleComplete(selectedDonation._id);
                        setShowDetailsModal(false);
                      }}
                      disabled={actionLoading === selectedDonation._id}
                      className="w-full bg-green-700 hover:bg-green-400 text-white py-3 rounded-xl text-sm font-medium flex items-center justify-center gap-2 mt-4"
                    >
                      {actionLoading === selectedDonation._id ? (
                        t("ngoMyClaims.actions.updating")
                      ) : (
                        <>
                          <CheckCircle2 size={16} /> {t("ngoMyClaims.actions.markCompleted")}
                        </>
                      )}
                    </Button>
                  )}

                  {selectedDonation.status === "Completed" && (
                    <Button
                      onClick={() => {
                        setDonationToDelete(selectedDonation._id);
                        setShowDetailsModal(false);
                        setDeleteModalOpen(true);
                      }}
                      disabled={deleting}
                      variant="red"
                      className="w-full py-3 rounded-xl text-sm font-medium flex items-center justify-center gap-2 mt-4"
                    >
                      {t("ngoMyClaims.actions.deleteDonation")}
                    </Button>
                  )}

                  <Button
                    type="button"
                    variant="secondary_outline"
                    onClick={() => openChat(selectedDonation._id)}
                    className="mt-3 py-3 rounded-xl text-sm font-medium flex items-center justify-center gap-2"
                  >
                    <MessageCircle size={16} /> {t("chat.messageDonor")}
                  </Button>
                </div>

                {/* Right Column - Details */}
                <div className="space-y-6">
                  {/* Donation Information */}
                  <div>
                    <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">
                      {t("ngoMyClaims.modal.information")}
                    </h4>
                    <div className="space-y-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <h2 className="text-2xl font-bold text-gray-900">
                            {selectedDonation.title}
                          </h2>
                          <div className="flex items-center gap-2 mt-2">
                            <StatusBadge status={selectedDonation.status} />
                            <span className={`text-xs uppercase tracking-wider font-semibold px-2 py-0.5 rounded-md border ${getCategoryColor(selectedDonation.category)}`}>
                              {getCategoryTranslation(selectedDonation.category)}
                            </span>
                          </div>
                        </div>
                      </div>

                      <p className="text-gray-600 text-sm leading-relaxed">
                        {selectedDonation.description}
                      </p>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Package size={16} className="text-gray-500" />
                          <span>
                            {convertToNepaliNumerals(selectedDonation.quantity, language === "ne")} {selectedDonation.unit}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Calendar size={16} className="text-gray-500" />
                          <span>
                            {new Date(selectedDonation.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-start gap-2 text-sm text-gray-600">
                        <MapPin size={16} className="text-gray-500 mt-0.5" />
                        <span className="line-clamp-2">
                          {selectedDonation.pickupAddress}
                        </span>
                      </div>

                      {selectedDonation.claimedAt && (
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Calendar size={16} className="text-gray-500" />
                          <span>
                            Claimed on {new Date(selectedDonation.claimedAt).toLocaleDateString()}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Donor Information */}
                  <div>
                    <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">
                      {t("ngoMyClaims.modal.donorInfo")}
                    </h4>
                    <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl space-y-3">
                      <div className="flex items-center gap-4">
                        {selectedDonation.donorId?.profileImage ? (
                          <img
                            loading="lazy"
                            decoding="async"
                            src={resolveUploadUrl("profile", selectedDonation.donorId.profileImage, IMAGE_WIDTH.avatar)}
                            alt={selectedDonation.donorId?.fullName ?? "Deleted user"}
                            className="w-12 h-12 rounded-full object-cover"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center">
                            <User className="w-6 h-6 text-emerald-700" />
                          </div>
                        )}
                        <div className="flex-1">
                          <p className="font-semibold text-gray-900">
                            {selectedDonation.donorId?.fullName ?? "Deleted user"}
                          </p>
                          <div className="flex items-center gap-1 text-sm text-gray-500 mt-0.5">
                            <Mail size={16} className="text-emerald-700" />
                            <span>{selectedDonation.donorId?.email ?? "—"}</span>
                          </div>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 gap-3 pt-2 border-t border-emerald-200">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Phone size={16} className="text-emerald-700" />
                          <span>{selectedDonation.donorId?.phoneNumber ?? "—"}</span>
                        </div>
                        <div className="flex items-start gap-2 text-sm text-gray-600">
                          <MapPin
                            size={16}
                            className="text-emerald-700 mt-0.5 shrink-0"
                          />
                          <span className="line-clamp-2">
                            {selectedDonation.pickupAddress}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Status */}
                  <div>
                    <div className="flex items-center gap-2 bg-blue-50 border border-blue-200 rounded-xl px-4 py-3 mt-3">
                      <ShieldCheck className="w-4 h-4 text-blue-600" />
                      <p className="text-xs text-blue-700 font-medium">
                        {t("ngoMyClaims.modal.handledByAdmin")}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
