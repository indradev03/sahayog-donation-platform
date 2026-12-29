"use client";

import { useState, useEffect } from "react";
import {
  Package,
  MapPin,
  Calendar,
  User,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Search,
  Filter,
  ArrowRight,
  X,
} from "lucide-react";
import {
  getAvailableDonationsApi,
  claimDonationApi,
  type Donation,
} from "@/app/lib/api/donation.api";
import Button from "@/app/components/ui/button";
import StatusBadge from "@/app/components/ui/StatusBadge";
import DonationDetailsModal from "../components/DonationDetailsModal";
import { useLanguage } from "@/app/contexts/LanguageContext";
import "@/app/contexts/translations/ngoDonations";
import "@/app/contexts/translations/common";
import "@/app/contexts/translations/createDonation";
import { convertToNepaliNumerals } from "@/app/lib/utils/numberConverter";
import { IMAGE_WIDTH, resolveUploadUrl } from "@/app/lib/utils/getImageUrl";
import {
  Skeleton,
  SkeletonCardGrid,
  SkeletonRegion,
} from "@/app/components/ui/Skeleton";

export default function NGODonationsPage() {
  const { t, language } = useLanguage();
  const [donations, setDonations] = useState<Donation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [claimingId, setClaimingId] = useState<string | null>(null);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedDonation, setSelectedDonation] = useState<Donation | null>(
    null,
  );

  // Search and filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [showFilterPanel, setShowFilterPanel] = useState(false);
  const [filters, setFilters] = useState({
    category: "",
    title: "",
    pickupAddress: "",
    minQuantity: "",
    maxQuantity: "",
    unit: "",
  });

  useEffect(() => {
    fetchDonations();
  }, []);

  const fetchDonations = async (searchParams?: any) => {
    try {
      setLoading(true);
      const res = await getAvailableDonationsApi(searchParams);
      setDonations(res.data);
    } catch (err: any) {
      setError(err.message || "Failed to fetch donations");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const searchParams: any = {};
    if (searchQuery.trim()) {
      searchParams.title = searchQuery.trim();
    }
    if (filters.category) searchParams.category = filters.category;
    if (filters.pickupAddress)
      searchParams.pickupAddress = filters.pickupAddress;
    if (filters.minQuantity)
      searchParams.minQuantity = parseInt(filters.minQuantity);
    if (filters.maxQuantity)
      searchParams.maxQuantity = parseInt(filters.maxQuantity);
    if (filters.unit) searchParams.unit = filters.unit;

    fetchDonations(
      Object.keys(searchParams).length > 0 ? searchParams : undefined,
    );
  };

  const handleClearFilters = () => {
    setSearchQuery("");
    setFilters({
      category: "",
      title: "",
      pickupAddress: "",
      minQuantity: "",
      maxQuantity: "",
      unit: "",
    });
    fetchDonations();
  };

  const handleClaimClick = (donation: Donation) => {
    setSelectedDonation(donation);
    setShowConfirmDialog(true);
  };

  const handleViewDetails = (donation: Donation) => {
    setSelectedDonation(donation);
    setShowDetailsModal(true);
  };

  const handleConfirmClaim = async () => {
    if (!selectedDonation) return;

    try {
      setClaimingId(selectedDonation._id);
      console.log("Claiming donation:", selectedDonation._id);
      const response = await claimDonationApi(selectedDonation._id);
      console.log("Claim response:", response);
      setShowConfirmDialog(false);
      setSelectedDonation(null);
      await fetchDonations();
    } catch (err: any) {
      console.error("Claim error:", err);
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to claim donation",
      );
    } finally {
      setClaimingId(null);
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

  const getCategoryIcon = (category: string) => {
    return <Package className="w-5 h-5" />;
  };

  if (loading) {
    return (
      <SkeletonRegion
        label={t("ngoDonations.loading")}
        className="w-full max-w-8xl mx-auto h-screen flex flex-col py-8 px-2"
      >
        <div className="shrink-0 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="space-y-2">
              <Skeleton className="h-9 w-64" />
              <Skeleton className="h-3 w-80 max-w-full" />
            </div>
            <div className="flex items-center gap-3">
              <Skeleton className="h-10 w-64 max-w-full rounded-xl" />
              <Skeleton className="h-10 w-28 rounded-2xl" />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="bg-white rounded-2xl border border-slate-200 p-3 flex items-center gap-3"
              >
                <Skeleton className="w-8 h-8 rounded-lg" />
                <div className="space-y-1.5">
                  <Skeleton className="h-5 w-10" />
                  <Skeleton className="h-3 w-24" />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="flex-1 overflow-hidden mt-6">
          <SkeletonCardGrid imageClassName="h-40" footer="meta" actions />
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
            {t("ngoDonations.error.tryAgain")}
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
              {t("ngoDonations.title")}
            </h1>
            <p className="text-gray-500 mt-2 text-xs">
              {t("ngoDonations.subtitle")}
            </p>
          </div>
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <form onSubmit={handleSearch} className="flex-1 min-w-0 max-w-2xl">
              <div className="relative group">
                <div className="relative flex items-center h-10 bg-white border border-slate-200 rounded-xl overflow-hidden focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-500/20 transition-all duration-300">
                  <div className="pl-4 pr-3">
                    <Search className="w-4 h-4 text-slate-500 group-focus-within:text-emerald-500 transition-colors duration-300" />
                  </div>
                  <input
                    type="text"
                    placeholder={t("ngoDonations.search.placeholder")}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="flex-1 min-w-0 px-2 text-sm text-slate-700 placeholder:text-slate-500 focus:outline-none bg-transparent"
                  />
                  <Button
                    type="submit"
                    className="m-1.5 h-8 w-auto! py-0! shrink-0 bg-emerald-700 hover:bg-emerald-600 text-white px-4 rounded-lg text-sm font-medium flex items-center justify-center transition-all duration-300"
                  >
                    {t("ngoDonations.search.button")}
                  </Button>
                </div>
              </div>
            </form>
            <div className="flex items-center gap-2">
              <Button
                onClick={() => setShowFilterPanel(!showFilterPanel)}
                variant="secondary"
                className={`relative px-5 py-3 rounded-2xl border text-sm font-medium transition-all duration-300 ${
                  showFilterPanel
                    ? "bg-linear-to-br from-emerald-700 to-green-700 border-emerald-500 text-white"
                    : "bg-white border-slate-200 text-slate-600 hover:border-emerald-300 hover:bg-emerald-50"
                }`}
              >
                <Filter className="w-4 h-4" />
                {(filters.category ||
                  filters.pickupAddress ||
                  filters.minQuantity ||
                  filters.maxQuantity ||
                  filters.unit) && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-linear-to-r from-emerald-500 to-green-500 rounded-full border-2 border-white flex items-center justify-center">
                    <span className="text-[10px] text-white font-bold">!</span>
                  </span>
                )}
              </Button>
            </div>
          </div>
        </div>

        {/* Filter Panel */}
        {showFilterPanel && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">
              {t("ngoDonations.filter.title")}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  {t("ngoDonations.filter.category")}
                </label>
                <select
                  value={filters.category}
                  onChange={(e) =>
                    setFilters({ ...filters, category: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  <option value="">{t("ngoDonations.filter.allCategories")}</option>
                  <option value="Food">{t("category.food")}</option>
                  <option value="Clothes">{t("category.clothes")}</option>
                  <option value="Others">{t("category.others")}</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  {t("ngoDonations.filter.pickupAddress")}
                </label>
                <input
                  type="text"
                  placeholder={t("ngoDonations.filter.addressPlaceholder")}
                  value={filters.pickupAddress}
                  onChange={(e) =>
                    setFilters({ ...filters, pickupAddress: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                {t("ngoDonations.filter.unit")}
              </label>
              <select
                value={filters.unit}
                onChange={(e) =>
                  setFilters({ ...filters, unit: e.target.value })
                }
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                <option value="">{t("ngoDonations.filter.allUnits")}</option>
                <option value="Pieces">{t("createDonation.unit.pieces")}</option>
                <option value="Kgs">{t("createDonation.unit.kgs")}</option>
                <option value="Packets">{t("createDonation.unit.packets")}</option>
                <option value="Liters">{t("createDonation.unit.liters")}</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                {t("ngoDonations.filter.minQuantity")}
              </label>
              <input
                type="number"
                placeholder={t("ngoDonations.filter.minimum")}
                value={filters.minQuantity}
                onChange={(e) =>
                  setFilters({ ...filters, minQuantity: e.target.value })
                }
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                {t("ngoDonations.filter.maxQuantity")}
              </label>
              <input
                type="number"
                placeholder={t("ngoDonations.filter.maximum")}
                value={filters.maxQuantity}
                onChange={(e) =>
                  setFilters({ ...filters, maxQuantity: e.target.value })
                }
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
          </div>
          <div className="flex gap-3 mt-4">
            <Button
              onClick={handleSearch}
              className="bg-green-700 hover:bg-green-600 text-white"
            >
              {t("ngoDonations.filter.apply")}
            </Button>
            <Button
              onClick={handleClearFilters}
              variant="secondary"
              className="px-5 py-3 rounded-2xl text-sm font-medium border border-slate-200 hover:border-red-300 hover:bg-red-50 hover:text-red-600 transition-all duration-300"
            >
              {t("ngoDonations.filter.clear")}
            </Button>
          </div>
        </div>
      )}

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-3">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 flex items-center justify-center">
                <Package className="w-4 h-4 text-emerald-700" />
              </div>
              <div>
                <p className="text-xl font-bold text-slate-900">
                  {convertToNepaliNumerals(donations.length, language === "ne")}
                </p>
                <p className="text-xs text-slate-500">{t("ngoDonations.stats.totalAvailable")}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-3">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4 text-green-700" />
              </div>
              <div>
                <p className="text-xl font-bold text-slate-900">{convertToNepaliNumerals(0, language === "ne")}</p>
                <p className="text-xs text-slate-500">{t("ngoDonations.stats.yourClaims")}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-3">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 flex items-center justify-center">
                <Calendar className="w-4 h-4 text-amber-700" />
              </div>
              <div>
                <p className="text-lg font-bold text-slate-900">{t("ngoDonations.stats.today")}</p>
                <p className="text-xs text-slate-500">{t("ngoDonations.stats.lastUpdated")}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Scrollable Donations Grid */}
      <div className="flex-1 overflow-y-auto mt-6 custom-scrollbar">
        {donations.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
            <Package className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-slate-900 mb-2">
              {t("ngoDonations.empty.title")}
            </h3>
            <p className="text-sm text-slate-500">
              {t("ngoDonations.empty.description")}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 pb-4">
          {donations.map((donation) => (
            <div
              key={donation._id}
              className="bg-white rounded-2xl border border-slate-200 transition-all duration-300 overflow-hidden group cursor-pointer flex flex-col"
            >
              {/* Image */}
              {donation.photos && donation.photos.length > 0 ? (
                <div 
                  onClick={() => handleViewDetails(donation)}
                  className="relative h-40 bg-slate-100 cursor-pointer"
                >
                  <img
                    loading="lazy"
                    decoding="async"
                    src={resolveUploadUrl("donations", donation.photos[0], IMAGE_WIDTH.card)}
                    alt={donation.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
              ) : (
                <div 
                  onClick={() => handleViewDetails(donation)}
                  className="relative h-40 bg-slate-100 flex items-center justify-center cursor-pointer"
                >
                  <Package className="w-12 h-12 text-slate-300" />
                </div>
              )}

              {/* Content */}
              <div 
                onClick={() => handleViewDetails(donation)}
                className="p-4 space-y-3 cursor-pointer flex-1"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    {getCategoryIcon(donation.category)}
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border ${getCategoryColor(donation.category)}`}>
                      {donation.category === "Food" ? t("category.food") :
                       donation.category === "Clothes" ? t("category.clothes") :
                       t("category.others")}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 line-clamp-2">
                    {donation.title}
                  </h3>
                  <p className="text-xs text-slate-500 line-clamp-2">
                    {donation.description}
                  </p>
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Package className="w-3.5 h-3.5" />
                    <span>
                      {convertToNepaliNumerals(donation.quantity, language === "ne")} {donation.unit}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <MapPin className="w-3.5 h-3.5" />
                    <span className="line-clamp-1">
                      {donation.pickupAddress}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <User className="w-3.5 h-3.5" />
                    <span>{donation.donorId?.fullName ?? "Deleted user"}</span>
                  </div>
                </div>
              </div>

              {/* Claim Button */}
              <div className="px-4 pb-4">
                <Button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleClaimClick(donation);
                  }}
                  disabled={claimingId === donation._id}
                  className="w-full bg-emerald-700 hover:bg-emerald-600 text-white py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-2"
                >
                  {claimingId === donation._id ? (
                    <>
                      <div className="theme-fixed w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      {t("ngoDonations.card.claiming")}
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={14} />
                      {t("ngoDonations.card.claim")}
                    </>
                  )}
                </Button>
              </div>
            </div>
          ))}
        </div>
        )}
      </div>

      {/* Confirmation Dialog */}
      {showConfirmDialog && selectedDonation && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-start justify-center z-50 p-4 overflow-y-auto">
          <div className="my-auto bg-white rounded-3xl p-6 max-w-md w-full space-y-4">
            <div className="flex items-center gap-3 text-green-700">
              <CheckCircle2 className="w-8 h-8" />
              <h3 className="text-lg font-bold">{t("ngoDonations.confirm.title")}</h3>
            </div>
            <p className="text-sm text-slate-600">
              {t("ngoDonations.confirm.message")} <strong>{selectedDonation.title}</strong>?
            </p>
            <p className="text-xs text-slate-500">
              {t("ngoDonations.confirm.agreement")}
            </p>
            <div className="flex gap-3 pt-2">
              <Button
                onClick={() => {
                  setShowConfirmDialog(false);
                  setSelectedDonation(null);
                }}
                variant="secondary"
                className="flex-1"
              >
                {t("ngoDonations.confirm.cancel")}
              </Button>
              <Button
                onClick={handleConfirmClaim}
                disabled={claimingId === selectedDonation._id}
                className="flex-1 bg-green-700 hover:bg-green-400 text-white"
              >
                {claimingId === selectedDonation._id
                  ? t("ngoDonations.confirm.claiming")
                  : t("ngoDonations.confirm.confirm")}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Details Modal */}
      <DonationDetailsModal
        open={showDetailsModal}
        donation={selectedDonation}
        onClose={() => {
          setShowDetailsModal(false);
          setSelectedDonation(null);
        }}
        onClaim={handleClaimClick}
        claimingId={claimingId}
      />
    </div>
  );
}
