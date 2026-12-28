"use client";

import { useState } from "react";
import {
  X,
  MapPin,
  Calendar,
  Package,
  User,
  Mail,
  Phone,
  ChevronLeft,
  ChevronRight,
  Edit,
  Trash2,
  MessageCircle,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { Donation } from "@/app/lib/api/donation.api";
import StatusBadge from "@/app/components/ui/StatusBadge";
import Button from "@/app/components/ui/button";
import { useLanguage } from "@/app/contexts/LanguageContext";
import "@/app/contexts/translations/createDonation";
import "@/app/contexts/translations/common";
import "@/app/contexts/translations/chat";
import { IMAGE_WIDTH, resolveUploadUrl } from "@/app/lib/utils/getImageUrl";

interface DonationDetailsModalProps {
  open: boolean;
  donation: Donation | null;
  onClose: () => void;
  onEdit?: (donation: Donation) => void;
  onDelete?: (donation: Donation) => void;
}

export default function DonationDetailsModal({
  open,
  donation,
  onClose,
  onEdit,
  onDelete,
}: DonationDetailsModalProps) {
  const { t } = useLanguage();
  const router = useRouter();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  if (!open || !donation) return null;

  const photos = donation.photos || [];
  const hasPhotos = photos.length > 0;
  const currentPhoto = hasPhotos ? photos[currentImageIndex] : null;

  const nextImage = () => {
    if (hasPhotos) {
      setCurrentImageIndex((prev) => (prev + 1) % photos.length);
    }
  };

  const prevImage = () => {
    if (hasPhotos) {
      setCurrentImageIndex(
        (prev) => (prev - 1 + photos.length) % photos.length,
      );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-slate-900/40 px-4 overflow-y-auto py-8">
      <div className="my-auto w-full max-w-4xl rounded-2xl bg-white shadow-xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h2 className="text-2xl font-semibold tracking-tight text-emerald-700 font-serif">
            {t("donationDetails.title")}
          </h2>
          <button
            onClick={onClose}
            className="group flex h-9 w-9 items-center justify-center rounded-full bg-red-100 transition-colors hover:bg-red-600"
          >
            <X className="h-5 w-5 text-red-600 transition-colors group-hover:text-white" />
          </button>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Left Column - Images */}
            <div>
              {hasPhotos ? (
                <div className="relative">
                  <div className="aspect-square rounded-2xl overflow-hidden bg-gray-100">
                    <img
                      loading="lazy"
                      decoding="async"
                      src={resolveUploadUrl("donations", currentPhoto, IMAGE_WIDTH.full)}
                      alt={`Donation photo ${currentImageIndex + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {photos.length > 1 && (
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
                  {photos.length > 1 && (
                    <div className="flex gap-2 mt-4 overflow-x-auto pb-2">
                      {photos.map((photo, index) => (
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

                  {/* Action Buttons */}
                  <div className="flex gap-3 mt-4">
                    {donation.adminStatus === "Pending" && onEdit && (
                      <Button
                        onClick={() => onEdit(donation)}
                        variant="green"
                        className="flex-1 flex items-center justify-center gap-2"
                      >
                        <Edit size={16} />
                        {t("donationDetails.edit")}
                      </Button>
                    )}
                    {onDelete && (
                      <Button
                        onClick={() => onDelete(donation)}
                        variant="red"
                        className="flex-1 flex items-center justify-center gap-2"
                      >
                        <Trash2 size={16} />
                        {t("donationDetails.delete")}
                      </Button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="aspect-square rounded-2xl bg-gray-100 flex items-center justify-center">
                  <Package className="w-16 h-16 text-gray-500" />
                </div>
              )}
            </div>

            {/* Right Column - Details */}
            <div className="space-y-6">
              {/* Donation Information */}
              <div>
                <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">
                  {t("donationDetails.information")}
                </h4>
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900">
                        {donation.title}
                      </h2>
                      <div className="flex items-center gap-2 mt-2">
                        <StatusBadge status={donation.adminStatus} />
                        <span className="text-xs text-gray-500 uppercase tracking-wider font-semibold">
                          {donation.category === "Food" ? t("category.food") :
                           donation.category === "Clothes" ? t("category.clothes") :
                           t("category.others")}
                        </span>
                      </div>
                    </div>
                  </div>

                  <p className="text-gray-600 text-sm leading-relaxed">
                    {donation.description}
                  </p>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Package size={16} className="text-gray-500" />
                      <span>
                        {donation.quantity} {donation.unit}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Calendar size={16} className="text-gray-500" />
                      <span>
                        {new Date(donation.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start gap-2 text-sm text-gray-600">
                    <MapPin size={16} className="text-gray-500 mt-0.5" />
                    <span className="line-clamp-2">
                      {donation.pickupAddress}
                    </span>
                  </div>

                  {donation.adminRejectionReason && (
                    <div className="bg-red-50 border border-red-100 rounded-xl p-3">
                      <p className="text-xs font-semibold text-red-700 mb-1">
                        {t("donationDetails.rejectionReason")}
                      </p>
                      <p className="text-sm text-red-600">
                        {donation.adminRejectionReason}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* NGO Claim Information */}
              {donation.claimedByNgoId && (
                <div>
                  <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">
                    {t("donationDetails.ngoClaimInfo")}
                  </h4>
                  <div className="p-4 bg-blue-50 border border-blue-100 rounded-2xl space-y-3">
                    <div className="flex items-center gap-4">
                      {donation.claimedByNgoId.profileImage ? (
                        <img
                          loading="lazy"
                          decoding="async"
                          src={resolveUploadUrl("profile", donation.claimedByNgoId.profileImage, IMAGE_WIDTH.avatar)}
                          alt={donation.claimedByNgoId.organizationName}
                          className="w-12 h-12 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                          <User className="w-6 h-6 text-blue-600" />
                        </div>
                      )}
                      <div className="flex-1">
                        <p className="font-semibold text-gray-900">
                          {donation.claimedByNgoId.organizationName}
                        </p>
                        <div className="flex items-center gap-1 text-sm text-gray-500 mt-0.5">
                          <Mail size={14} />
                          <span>{donation.claimedByNgoId.email}</span>
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3 pt-2 border-t border-blue-200">
                      <div>
                        <p className="text-xs text-gray-500 mb-1">{t("donationDetails.status")}</p>
                        <StatusBadge status={donation.status} />
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 mb-1">{t("donationDetails.claimDate")}</p>
                        <p className="text-sm font-medium text-gray-900">
                          {donation.claimedAt
                            ? new Date(donation.claimedAt).toLocaleDateString()
                            : t("donationDetails.na")}
                        </p>
                      </div>
                      {donation.claimedByNgoId.contactPerson && (
                        <div>
                          <p className="text-xs text-gray-500 mb-1">
                            {t("donationDetails.contactPerson")}
                          </p>
                          <p className="text-sm font-medium text-gray-900">
                            {donation.claimedByNgoId.contactPerson}
                          </p>
                        </div>
                      )}
                      {donation.claimedByNgoId.address && (
                        <div>
                          <p className="text-xs text-gray-500 mb-1">{t("donationDetails.location")}</p>
                          <div className="flex items-start gap-1 text-sm text-gray-900">
                            <MapPin size={14} className="mt-0.5 shrink-0" />
                            <span className="line-clamp-2">
                              {donation.claimedByNgoId.address}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                    {donation.rewardPointsAwarded &&
                      donation.rewardPointsAwarded > 0 && (
                        <div className="pt-2 border-t border-blue-200">
                          <div className="flex items-center gap-2 text-sm text-emerald-700 font-medium bg-emerald-50 rounded-lg p-2">
                            <span className="text-lg">🎉</span>
                            <span>
                              {t("donationDetails.earnedPoints").replace("{points}", donation.rewardPointsAwarded.toString())}
                            </span>
                          </div>
                        </div>
                      )}

                    {/* Chat with the claiming NGO (available once claimed) */}
                    {["Claimed", "PickedUp", "Completed"].includes(donation.status) && (
                      <div className="pt-3 border-t border-blue-200">
                        <Button
                          type="button"
                          variant="secondary_outline"
                          onClick={() =>
                            router.push(`/donor/messages?donation=${donation._id}`)
                          }
                          className="flex items-center justify-center gap-2 py-2.5 text-sm"
                        >
                          <MessageCircle size={16} />
                          {t("chat.messageNgo")}
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
