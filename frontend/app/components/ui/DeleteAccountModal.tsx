"use client";

import { useState } from "react";
import { AlertTriangle, Eye, EyeOff, Lock, X } from "lucide-react";
import Button from "@/app/components/ui/button";
import { useLanguage } from "@/app/contexts/LanguageContext";
import "@/app/contexts/translations/profile";

type ActionResult =
  | { success: true; data: void }
  | { success: false; errors: Record<string, string> };

/**
 * Password-confirmed account deletion dialog (shared by donor & NGO profiles).
 * `onDelete` must verify the password on the server and delete the account;
 * `onDeleted` runs after success (e.g. log the user out).
 */
export default function DeleteAccountModal({
  onClose,
  onDelete,
  onDeleted,
}: {
  onClose: () => void;
  onDelete: (password: string) => Promise<ActionResult>;
  onDeleted: () => void;
}) {
  const { t } = useLanguage();
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const close = () => {
    if (isDeleting) return;
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setIsDeleting(true);

    try {
      const res = await onDelete(password);

      if (res.success) {
        onDeleted();
        return;
      }

      setErrors(res.errors);
    } catch {
      setErrors({ root: t("profile.error.deleteFailed") });
    }

    setIsDeleting(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="my-auto bg-white w-full max-w-md rounded-2xl shadow-[0_8px_32px_0_rgba(0,0,0,0.12)] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h2 className="text-2xl font-semibold tracking-tight text-red-600 font-serif">
            {t("profile.deleteModal.title")}
          </h2>
          <button
            onClick={close}
            disabled={isDeleting}
            className="group flex h-9 w-9 items-center justify-center rounded-full bg-red-100 transition-colors hover:bg-red-600 disabled:opacity-50"
          >
            <X className="h-5 w-5 text-red-600 transition-colors group-hover:text-white" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4">
          <div className="flex gap-3 rounded-2xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
            <AlertTriangle size={20} className="shrink-0 mt-0.5" />
            <p>{t("profile.deleteModal.warning")}</p>
          </div>

          <div className="flex flex-col">
            <label className="text-xs uppercase tracking-wider text-gray-500 font-semibold mb-2">
              {t("profile.deleteModal.prompt")}
            </label>
            <div className="relative flex items-center">
              <div className="absolute left-4 text-red-600 flex items-center justify-center">
                <Lock size={18} />
              </div>
              <input
                type={showPassword ? "text" : "password"}
                autoFocus
                autoComplete="current-password"
                className={`w-full bg-gray-50 border text-gray-700 pl-12 pr-12 py-3.5 rounded-2xl text-sm focus:ring-2 focus:bg-white focus:outline-none transition duration-200 ${
                  errors.password
                    ? "border-red-300"
                    : "border-gray-200/60 focus:ring-red-500"
                }`}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t("profile.deleteModal.password")}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 text-gray-500 hover:text-red-600 transition"
              >
                {showPassword ? <Eye size={18} /> : <EyeOff size={18} />}
              </button>
            </div>
            {errors.password && (
              <span className="text-xs text-red-600 font-medium mt-1.5">
                {errors.password}
              </span>
            )}
          </div>

          {errors.root && (
            <p className="text-xs text-red-600 font-medium -mt-1">
              {errors.root}
            </p>
          )}

          <div className="flex gap-3 mt-2">
            <Button
              type="button"
              onClick={close}
              disabled={isDeleting}
              variant="secondary"
              className="rounded-2xl"
            >
              {t("profile.passwordModal.cancel")}
            </Button>
            <Button
              type="submit"
              disabled={isDeleting || !password}
              variant="red"
              className="rounded-2xl"
            >
              {isDeleting
                ? t("profile.deleteModal.deleting")
                : t("profile.deleteModal.confirm")}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
