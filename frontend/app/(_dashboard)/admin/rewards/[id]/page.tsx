"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Gift, Loader2, ArrowLeft, ImagePlus, X } from "lucide-react";

import { getRewardById, Reward, updateReward, DiscountType } from "@/app/lib/api/rewards.api";
import { getImageUrl } from "@/app/lib/utils/getImageUrl";
import FormPageSkeleton from "@/app/components/ui/FormPageSkeleton";

const toDateInputValue = (date?: string) => {
  if (!date) return "";
  const d = new Date(date);
  if (isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
};

export default function EditRewardPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const [reward, setReward] = useState<Reward | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    partnerName: "",
    description: "",
    promoCode: "",
    discountType: "percentage" as DiscountType,
    discountValue: "",
    requiredPoints: "",
    expiryDate: "",
    terms: "",
  });
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await getRewardById(params.id);
        setReward(res.data);
        const r = res.data;
        setFormData({
          title: r.title,
          partnerName: r.partnerName,
          description: r.description,
          promoCode: r.promoCode,
          discountType: r.discountType,
          discountValue: String(r.discountValue),
          requiredPoints: String(r.requiredPoints),
          expiryDate: toDateInputValue(r.expiryDate),
          terms: r.terms || "",
        });
        if (r.image) {
          setPreview(getImageUrl("rewards", r.image));
        }
      } catch (err) {
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    })();
  }, [params.id]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const removeFile = () => {
    setFile(null);
    if (reward?.image) {
      setPreview(getImageUrl("rewards", reward.image));
    } else {
      setPreview(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const data = new FormData();
    data.append("title", formData.title);
    data.append("partnerName", formData.partnerName);
    data.append("description", formData.description);
    data.append("promoCode", formData.promoCode);
    data.append("discountType", formData.discountType);
    data.append(
      "discountValue",
      formData.discountType === "freebie" ? "0" : String(Number(formData.discountValue)),
    );
    data.append("requiredPoints", String(Number(formData.requiredPoints)));
    if (formData.terms) data.append("terms", formData.terms);
    data.append("expiryDate", new Date(formData.expiryDate).toISOString());
    if (file) data.append("image", file);

    try {
      const res = await updateReward(params.id, data);

      if (res.success) {
        toast.success("Reward updated successfully");
        router.push("/admin/rewards");
      } else {
        toast.error(res.message || "Failed to update reward");
      }
    } catch (error) {
      toast.error("An unexpected error occurred");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <FormPageSkeleton />;
  }

  if (notFound || !reward) {
    return (
      <div className="text-center py-20">
        <h2 className="text-xl font-bold text-slate-800">Reward not found</h2>
        <button
          onClick={() => router.push("/admin/rewards")}
          className="mt-4 text-emerald-600 underline"
        >
          Return to list
        </button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[1400px] mx-auto px-6 py-12 font-sans antialiased text-gray-900">
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} />

      {/* Document header */}
      <div className="mb-10 pb-6 border-b-2 border-emerald-600">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-serif font-semibold text-emerald-600">
              Edit Reward
            </h1>
            <p className="text-sm text-gray-500 mt-2">
              Update the details of this reward
            </p>
          </div>
          <button
            onClick={() => router.back()}
            className="group flex items-center gap-2 text-emerald-600 hover:text-emerald-700 transition-colors font-medium text-sm"
          >
            <div className="p-2 bg-emerald-50 rounded-full group-hover:bg-emerald-100 transition-colors">
              <ArrowLeft size={18} />
            </div>
            Back to Rewards
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-10">

        {/* Section 1 — two-column layout: fields left, image right */}
        <section>
          <div className="flex items-baseline gap-3 mb-6">
            <span className="text-xs font-mono text-emerald-600">01</span>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-800 border-b border-emerald-200 pb-2 flex-1">
              Reward Details
            </h2>
          </div>

          <div className="grid lg:grid-cols-3 gap-10">
            {/* Left: main fields, spans 2 cols */}
            <div className="lg:col-span-2 space-y-6">
              <div className="grid sm:grid-cols-2 gap-6">
                {/* Title */}
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-gray-600 mb-2 block">
                    Reward Title <span className="text-gray-400">(required)</span>
                  </label>
                  <div className="relative flex items-center">
                    <div className="absolute left-3 text-emerald-600">
                      <Gift size={16} />
                    </div>
                    <input
                      type="text"
                      className="w-full bg-white border border-gray-300 text-gray-900 pl-10 pr-4 py-3 text-sm focus:outline-none transition rounded-lg"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      placeholder="Enter reward title"
                      required
                    />
                  </div>
                </div>

                {/* Partner Name */}
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-gray-600 mb-2 block">
                    Partner Name <span className="text-gray-400">(required)</span>
                  </label>
                  <input
                    type="text"
                    className="w-full bg-white border border-gray-300 text-gray-900 px-4 py-3 text-sm focus:outline-none transition rounded-lg"
                    value={formData.partnerName}
                    onChange={(e) => setFormData({ ...formData, partnerName: e.target.value })}
                    placeholder="Enter partner company name"
                    required
                  />
                </div>

                {/* Promo Code */}
                <div>
                  <label className="text-xs font-semibold text-gray-600 mb-2 block">
                    Promo Code <span className="text-gray-400">(required)</span>
                  </label>
                  <input
                    type="text"
                    className="w-full bg-white border border-gray-300 text-gray-900 px-4 py-3 text-sm focus:outline-none transition rounded-lg font-mono uppercase"
                    value={formData.promoCode}
                    onChange={(e) => setFormData({ ...formData, promoCode: e.target.value.toUpperCase() })}
                    placeholder="PROMO123"
                    required
                  />
                </div>

                {/* Description */}
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-gray-600 mb-2 block">
                    Description <span className="text-gray-400">(required, min 10 chars)</span>
                  </label>
                  <textarea
                    className="w-full bg-white border border-gray-300 text-gray-900 px-4 py-3 text-sm focus:outline-none transition resize-none rounded-lg"
                    rows={4}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Describe the reward and its benefits"
                    required
                    minLength={10}
                    maxLength={200}
                  />
                  <p className="text-xs text-gray-400 mt-1 text-right font-mono">
                    {formData.description.length}/200
                  </p>
                </div>
              </div>
            </div>

            {/* Right: image, 1 col */}
            <div>
              <label className="text-xs font-semibold text-gray-600 mb-2 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <ImagePlus size={14} className="text-emerald-600" />
                  Reward Image
                </span>
                <span className="text-gray-400 font-normal">(optional)</span>
              </label>

              <div className="border border-dashed border-emerald-300 p-6 hover:border-emerald-500 transition rounded-lg">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                  id="reward-image-upload"
                />
                <label htmlFor="reward-image-upload" className="flex flex-col items-center justify-center cursor-pointer">
                  <ImagePlus size={20} className="text-emerald-400 mb-2" />
                  <span className="text-xs text-gray-600 font-medium text-center">Click to upload image</span>
                  <span className="text-xs text-gray-400 mt-1">PNG, JPG up to 5MB</span>
                </label>
              </div>

              {preview && (
                <div className="mt-3 relative group border border-emerald-300 rounded-lg overflow-hidden">
                  <img
                    src={preview}
                    alt="Reward preview"
                    className="w-full h-40 object-cover"
                  />
                  <button
                    type="button"
                    onClick={removeFile}
                    className="absolute -top-2 -right-2 bg-red-600 text-white p-2 opacity-0 group-hover:opacity-100 transition rounded-full shadow-md"
                  >
                    <X size={16} />
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Section 2 */}
        <section>
          <div className="flex items-baseline gap-3 mb-6">
            <span className="text-xs font-mono text-emerald-600">02</span>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-800 border-b border-emerald-200 pb-2 flex-1">
              Reward Configuration
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Discount Type */}
            <div>
              <label className="text-xs font-semibold text-gray-600 mb-2 block">
                Discount Type <span className="text-gray-400">(required)</span>
              </label>
              <select
                value={formData.discountType}
                onChange={(e) => {
                  const v = e.target.value as DiscountType;
                  setFormData({ ...formData, discountType: v });
                  if (v === "freebie") setFormData({ ...formData, discountValue: "0" });
                }}
                className="w-full bg-white border border-gray-300 text-gray-900 px-4 py-3 text-sm focus:outline-none transition rounded-lg"
                required
              >
                <option value="percentage">Percentage</option>
                <option value="fixed">Fixed Amount</option>
                <option value="freebie">Freebie</option>
              </select>
            </div>

            {/* Discount Value */}
            <div>
              <label className="text-xs font-semibold text-gray-600 mb-2 block">
                Discount Value <span className="text-gray-400">(required)</span>
              </label>
              <input
                type="number"
                min="0"
                disabled={formData.discountType === "freebie"}
                value={formData.discountType === "freebie" ? 0 : formData.discountValue}
                onChange={(e) => setFormData({ ...formData, discountValue: e.target.value })}
                className="w-full bg-white border border-gray-300 text-gray-900 px-4 py-3 text-sm focus:outline-none transition rounded-lg disabled:bg-slate-50"
                required
              />
            </div>

            {/* Required Points */}
            <div>
              <label className="text-xs font-semibold text-gray-600 mb-2 block">
                Required Points <span className="text-gray-400">(required)</span>
              </label>
              <input
                type="number"
                min="0"
                value={formData.requiredPoints}
                onChange={(e) => setFormData({ ...formData, requiredPoints: e.target.value })}
                className="w-full bg-white border border-gray-300 text-gray-900 px-4 py-3 text-sm focus:outline-none transition rounded-lg"
                placeholder="0"
                required
              />
            </div>

            {/* Expiry Date */}
            <div>
              <label className="text-xs font-semibold text-gray-600 mb-2 block">
                Expiry Date <span className="text-gray-400">(required)</span>
              </label>
              <input
                type="date"
                value={formData.expiryDate}
                onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                className="w-full bg-white border border-gray-300 text-gray-900 px-4 py-3 text-sm focus:outline-none transition rounded-lg"
                required
              />
            </div>
          </div>

          {/* Terms */}
          <div className="mt-6">
            <label className="text-xs font-semibold text-gray-600 mb-2 block">
              Terms & Conditions <span className="text-gray-400">(optional)</span>
            </label>
            <textarea
              className="w-full bg-white border border-gray-300 text-gray-900 px-4 py-3 text-sm focus:outline-none transition resize-none rounded-lg"
              rows={3}
              value={formData.terms}
              onChange={(e) => setFormData({ ...formData, terms: e.target.value })}
              placeholder="Enter terms and conditions for this reward"
              maxLength={500}
            />
            <p className="text-xs text-gray-400 mt-1 text-right font-mono">
              {formData.terms.length}/500
            </p>
          </div>
        </section>

        {/* Certification / submit */}
        <div className="pt-8 border-t-2 border-emerald-600">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <p className="text-xs text-gray-500 max-w-md leading-relaxed">
              Rewards will be visible to donors based on their impact points. Make sure to provide accurate information.
            </p>
            <div className="flex w-full sm:w-auto sm:shrink-0 items-center gap-3">
              <button
                type="button"
                onClick={() => router.push("/admin/rewards")}
                className="flex-1 sm:flex-none px-6 py-3 text-xs font-bold uppercase tracking-wider bg-white text-slate-600 border border-slate-300 rounded-xl hover:bg-slate-50 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="flex-1 sm:flex-none shrink-0 px-6 py-3 text-xs font-bold uppercase tracking-wider bg-gradient-to-r from-emerald-600 to-green-600 text-white rounded-xl shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {saving ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader2 size={14} className="animate-spin" />
                    Updating...
                  </span>
                ) : (
                  "Update Reward"
                )}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
