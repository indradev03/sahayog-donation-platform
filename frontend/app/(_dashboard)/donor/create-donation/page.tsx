"use client";

import { useState } from "react";
import { createDonationAction } from "@/app/lib/actions/donation.actions";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Package, MapPin, Upload, Sparkles, Loader2, ImageIcon, X } from "lucide-react";
import Button from "@/app/components/ui/button";
import { generateDonationItemApi } from "@/app/lib/api/ai.api";
import dynamic from "next/dynamic";
import { useLanguage } from "@/app/contexts/LanguageContext";
import "@/app/contexts/translations/createDonation";
import "@/app/contexts/translations/common";

const MapPicker = dynamic(
  () => import("@/app/components/MapPicker"),
  {
    ssr: false,
  }
);

export default function CreateDonation() {
  const { t } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [aiAnalyzing, setAiAnalyzing] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [formData, setFormData] = useState({
    category: "Food" as "Food" | "Clothes" | "Others",
    title: "",
    description: "",
    quantity: "",
    unit: "Kgs" as "Pieces" | "Kgs" | "Packets" | "Liters",
    pickupAddress: "",
  });
  const [photos, setPhotos] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length + photos.length > 5) {
      toast.error(t("createDonation.error.maxPhotos"));
      return;
    }

    const newFiles = [...photos, ...files];
    const newPreviews = [
      ...previews,
      ...files.map((file) => URL.createObjectURL(file)),
    ];

    setPhotos(newFiles);
    setPreviews(newPreviews);
  };

  const removePhoto = (index: number) => {
    const newPhotos = photos.filter((_, i) => i !== index);
    const newPreviews = previews.filter((_, i) => i !== index);
    setPhotos(newPhotos);
    setPreviews(newPreviews);
  };

  const handleAIAnalysis = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setAiAnalyzing(true);
    try {
      const res = await generateDonationItemApi(file);

      if (res.success) {
        setFormData({
          ...formData,
          category: res.data.category,
          title: res.data.title,
          description: res.data.description,
          quantity: res.data.quantity.toString(),
          unit: res.data.unit,
        });

        toast.success(t("createDonation.success.aiAnalyzed").replace("{confidence}", res.data.confidence.toString()));

        const newFiles = [...photos, file];
        const newPreviews = [
          ...previews,
          URL.createObjectURL(file),
        ];
        setPhotos(newFiles);
        setPreviews(newPreviews);
      } else {
        toast.error(res.message || t("createDonation.error.aiFailed"));
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || t("createDonation.error.aiFailed"));
    } finally {
      setAiAnalyzing(false);
      e.target.value = "";
    }
  };

  const handleLocationSelect = async (location: { latitude: number; longitude: number; address?: string }) => {
    setSelectedLocation(location);
    
    // If address is provided from search, use it directly
    if (location.address) {
      setFormData({
        ...formData,
        pickupAddress: location.address,
      });
      return;
    }
    
    // Otherwise use reverse geocoding for clicked locations
    try {
      const response = await fetch(
        `/api/geocoding?type=reverse&lat=${location.latitude}&lon=${location.longitude}`
      );
      
      if (response.ok) {
        const data = await response.json();
        
        if (data.display_name) {
          setFormData({
            ...formData,
            pickupAddress: data.display_name,
          });
          return;
        }
      }
    } catch (error) {
      // Silently fail and fallback to coordinates
    }
    
    // Fallback to coordinates
    setFormData({
      ...formData,
      pickupAddress: `${location.latitude.toFixed(6)}, ${location.longitude.toFixed(6)}`,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const data = new FormData();
    data.append("category", formData.category);
    data.append("title", formData.title);
    data.append("description", formData.description);
    data.append("quantity", formData.quantity);
    data.append("unit", formData.unit);
    data.append("pickupAddress", formData.pickupAddress);

    photos.forEach((photo) => {
      data.append("photos", photo);
    });

    try {
      const res = await createDonationAction(data);

      if (res.success) {
        toast.success(t("createDonation.success.created"));
        setFormData({
          category: "Food",
          title: "",
          description: "",
          quantity: "",
          unit: "Kgs",
          pickupAddress: "",
        });
        setPhotos([]);
        setPreviews([]);
        setSelectedLocation(null);
      } else {
        const errorMsg = res.errors
          ? Object.values(res.errors)[0]
          : t("createDonation.error.createFailed");
        toast.error(errorMsg);
      }
    } catch (error) {
      toast.error(t("createDonation.error.unexpected"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-[1400px] mx-auto px-6 py-12 font-sans antialiased text-gray-900">
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} />

      {/* Document header */}
      <div className="mb-10 pb-6 border-b-2 border-emerald-600">
        <h1 className="text-3xl font-serif font-semibold text-emerald-700">
          {t("createDonation.title")}
        </h1>
        <p className="text-sm text-gray-500 mt-2">
          {t("createDonation.description")}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-10">

        {/* AI-assist strip */}
        <section className="border border-emerald-200 bg-emerald-50 px-6 py-5 rounded-lg">
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                {t("createDonation.ai.title")}
              </h2>
              <p className="text-xs text-gray-500 mt-1">
                {t("createDonation.ai.description")}
              </p>
            </div>
            <input
              type="file"
              accept="image/*"
              onChange={handleAIAnalysis}
              disabled={aiAnalyzing}
              className="hidden"
              id="ai-upload"
            />
            <label
              htmlFor="ai-upload"
              className={`shrink-0 inline-flex items-center gap-2 border px-5 py-2.5 text-xs font-semibold uppercase tracking-wider cursor-pointer transition rounded-lg
                ${
                  aiAnalyzing
                    ? "border-emerald-300 text-emerald-400 cursor-not-allowed"
                    : "border-emerald-600 text-emerald-700 hover:bg-emerald-600 hover:text-white"
                }`}
            >
              {aiAnalyzing ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  {t("createDonation.ai.analyzing")}
                </>
              ) : (
                <>
                  <Upload size={14} />
                  {t("createDonation.ai.uploadButton")}
                </>
              )}
            </label>
          </div>
        </section>

        {/* Section 1 — two-column layout: fields left, photos right */}
        <section>
          <div className="flex items-baseline gap-3 mb-6">
            <span className="text-xs font-mono text-emerald-700">01</span>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-800 border-b border-emerald-200 pb-2 flex-1">
              {t("createDonation.section.itemDetails")}
            </h2>
          </div>

          <div className="grid lg:grid-cols-3 gap-10">
            {/* Left: main fields, spans 2 cols */}
            <div className="lg:col-span-2 space-y-6">
              <div className="grid sm:grid-cols-2 gap-6">
                {/* Category */}
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-gray-600 mb-2 block">
                    {t("createDonation.label.category")} <span className="text-gray-500">{t("createDonation.hint.required")}</span>
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(["Food", "Clothes", "Others"] as const).map((cat) => (
                      <label
                        key={cat}
                        className={`flex items-center justify-center gap-2 py-3 px-4 text-sm font-medium cursor-pointer transition-all select-none rounded-lg border
                          ${
                            formData.category === cat
                              ? "bg-emerald-700 text-white border-emerald-600"
                              : "bg-white text-gray-600 border-gray-300 hover:bg-emerald-50"
                          }`}
                      >
                        <input
                          type="radio"
                          name="category"
                          value={cat}
                          checked={formData.category === cat}
                          onChange={(e) =>
                            setFormData({ ...formData, category: e.target.value as any })
                          }
                          className="hidden"
                        />
                        {cat === "Food" ? t("category.food") :
                         cat === "Clothes" ? t("category.clothes") :
                         t("category.others")}
                      </label>
                    ))}
                  </div>
                </div>

                {/* Title */}
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-gray-600 mb-2 block">
                    {t("createDonation.label.title")} <span className="text-gray-500">{t("createDonation.hint.required")}</span>
                  </label>
                  <div className="relative flex items-center">
                    <div className="absolute left-3 text-emerald-700">
                      <Package size={16} />
                    </div>
                    <input
                      type="text"
                      className="w-full bg-white border border-gray-300 text-gray-900 pl-10 pr-4 py-3 text-sm focus:outline-none transition rounded-lg"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      placeholder={t("createDonation.placeholder.title")}
                      required
                    />
                  </div>
                </div>

                {/* Quantity */}
                <div>
                  <label className="text-xs font-semibold text-gray-600 mb-2 block">
                    {t("createDonation.label.quantity")} <span className="text-gray-500">{t("createDonation.hint.required")}</span>
                  </label>
                  <input
                    type="number"
                    className="w-full bg-white border border-gray-300 text-gray-900 px-4 py-3 text-sm focus:outline-none transition rounded-lg"
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                    placeholder={t("createDonation.placeholder.quantity")}
                    min="1"
                    required
                  />
                </div>

                {/* Unit */}
                <div>
                  <label className="text-xs font-semibold text-gray-600 mb-2 block">
                    {t("createDonation.label.unit")} <span className="text-gray-500">{t("createDonation.hint.required")}</span>
                  </label>
                  <select
                    className="w-full bg-white border border-gray-300 text-gray-900 px-4 py-3 text-sm focus:outline-none transition rounded-lg"
                    value={formData.unit}
                    onChange={(e) => setFormData({ ...formData, unit: e.target.value as any })}
                    required
                  >
                    <option value="Pieces">{t("createDonation.unit.pieces")}</option>
                    <option value="Kgs">{t("createDonation.unit.kgs")}</option>
                    <option value="Packets">{t("createDonation.unit.packets")}</option>
                    <option value="Liters">{t("createDonation.unit.liters")}</option>
                  </select>
                </div>

                {/* Description */}
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-gray-600 mb-2 block">
                    {t("createDonation.label.description")} <span className="text-gray-500">{t("createDonation.hint.requiredMinChars")}</span>
                  </label>
                  <textarea
                    className="w-full bg-white border border-gray-300 text-gray-900 px-4 py-3 text-sm focus:outline-none transition resize-none rounded-lg"
                    rows={5}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder={t("createDonation.placeholder.description")}
                    required
                    minLength={10}
                    maxLength={200}
                  />
                  <p className="text-xs text-gray-500 mt-1 text-right font-mono">
                    {t("createDonation.charCount").replace("{current}", formData.description.length.toString())}
                  </p>
                </div>
              </div>
            </div>

            {/* Right: photos, 1 col */}
            <div>
              <label className="text-xs font-semibold text-gray-600 mb-2 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <ImageIcon size={14} className="text-emerald-700" />
                  {t("createDonation.label.photographs")}
                </span>
                <span className="text-gray-500 font-normal">{t("createDonation.hint.optionalMaxPhotos")}</span>
              </label>

              <div className="border border-dashed border-emerald-300 p-6 hover:border-emerald-500 transition rounded-lg">
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                  id="photo-upload"
                />
                <label htmlFor="photo-upload" className="flex flex-col items-center justify-center cursor-pointer">
                  <Upload size={20} className="text-emerald-400 mb-2" />
                  <span className="text-xs text-gray-600 font-medium text-center">{t("createDonation.hint.clickToUpload")}</span>
                  <span className="text-xs text-gray-500 mt-1">{t("createDonation.hint.fileTypes")}</span>
                </label>
              </div>

              {previews.length > 0 && (
                <div className="grid grid-cols-2 gap-3 mt-3">
                  {previews.map((preview, index) => (
                    <div key={index} className="relative group border border-emerald-300 rounded-lg overflow-hidden">
                      <img
                        src={preview}
                        alt={`Preview ${index + 1}`}
                        className="w-full h-32 object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => removePhoto(index)}
                        className="absolute -top-2 -right-2 bg-red-600 text-white p-2 opacity-0 group-hover:opacity-100 transition rounded-full shadow-md"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Section 2 */}
        <section>
          <div className="flex items-baseline gap-3 mb-6">
            <span className="text-xs font-mono text-emerald-700">02</span>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-800 border-b border-emerald-200 pb-2 flex-1">
              {t("createDonation.section.collectionAddress")}
            </h2>
          </div>
          <div className="lg:w-2/3">
            <div className="relative flex items-center">
              <div className="absolute left-3 text-emerald-700">
                <MapPin size={16} />
              </div>
              <input
                type="text"
                className="w-full bg-white border border-gray-300 text-gray-900 pl-10 pr-4 py-3 text-sm focus:outline-none transition rounded-lg"
                value={formData.pickupAddress}
                onChange={(e) => setFormData({ ...formData, pickupAddress: e.target.value })}
                placeholder={t("createDonation.placeholder.address")}
                required
                minLength={5}
              />
            </div>

            <div className="mt-4">
              <p className="text-xs text-gray-500 mb-2">
                {t("createDonation.hint.selectOnMap")}
              </p>
              <MapPicker onLocationSelect={handleLocationSelect} />
            </div>
          </div>
        </section>

        {/* Certification / submit */}
        <div className="pt-8 border-t-2 border-emerald-600">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <p className="text-xs text-gray-500 max-w-md leading-relaxed">
              {t("createDonation.certification")}
            </p>
            <button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto shrink-0 px-6 py-3 text-xs font-bold uppercase tracking-wider bg-gradient-to-r from-emerald-700 to-green-700 text-white rounded-xl shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 size={14} className="animate-spin" />
                  {t("createDonation.button.submitting")}
                </span>
              ) : (
                t("createDonation.button.submit")
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}