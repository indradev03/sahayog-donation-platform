"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Loader2, Mail, Phone, User, X } from "lucide-react";
import { useLanguage } from "@/app/contexts/LanguageContext";
import "@/app/contexts/translations/login";
import { googleSignupAction } from "@/app/lib/actions/auth.actions";
import type { GoogleNeedsProfile } from "@/app/lib/api/auth";

const PHONE_PATTERN = /^[0-9+\-\s()]{7,20}$/;

/**
 * Shown once, the first time someone continues with Google without an
 * account: confirms their name and adds the phone number donors need, then
 * creates the donor account and signs them in.
 */
export default function CompleteGoogleSignup({
  signupToken,
  profile,
  onCreated,
  onCancel,
}: {
  signupToken: string;
  profile: GoogleNeedsProfile["profile"];
  onCreated: () => void;
  onCancel: () => void;
}) {
  const { t } = useLanguage();
  const [fullName, setFullName] = useState(profile.name);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const phoneRef = useRef<HTMLInputElement>(null);
  const [photoBroken, setPhotoBroken] = useState(false);

  useEffect(() => {
    phoneRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !saving && onCancel();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onCancel, saving]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    // React events bubble through portals: keep this off any outer form
    e.stopPropagation();
    const next: Record<string, string> = {};
    if (!fullName.trim()) next.fullName = t("login.completeNameRequired");
    if (!PHONE_PATTERN.test(phoneNumber.trim())) next.phoneNumber = t("login.completePhoneInvalid");
    setErrors(next);
    if (Object.keys(next).length) return;

    setSaving(true);
    const result = await googleSignupAction({
      signupToken,
      fullName: fullName.trim(),
      phoneNumber: phoneNumber.trim(),
    });
    setSaving(false);
    if (result.success) onCreated();
    else setErrors({ root: result.errors.root });
  };

  const field = (hasError: boolean) =>
    `flex items-center gap-3 w-full px-4 py-3 rounded-xl border bg-slate-50/50 transition-all
     focus-within:bg-white focus-within:ring-2 focus-within:ring-emerald-500/20 focus-within:border-emerald-500
     ${hasError ? "border-red-400 bg-red-50/30" : "border-slate-200"}`;

  // Rendered into <body> so it never ends up inside another <form>
  return createPortal(
    <div className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center bg-slate-900/40 backdrop-blur-[1px] p-0 sm:p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="complete-signup-title"
        className="relative w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl p-6 sm:p-8 max-h-[95dvh] overflow-y-auto"
      >
        <button
          type="button"
          onClick={onCancel}
          disabled={saving}
          aria-label={t("login.completeCancel")}
          className="absolute right-4 top-4 w-9 h-9 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-slate-600"
        >
          <X size={18} />
        </button>

        <div className="flex flex-col items-center text-center">
          {profile.picture && !photoBroken ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={profile.picture}
              alt=""
              referrerPolicy="no-referrer"
              onError={() => setPhotoBroken(true)}
              className="w-16 h-16 rounded-full object-cover ring-4 ring-emerald-500/15"
            />
          ) : (
            <div className="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-semibold text-white bg-gradient-to-br from-emerald-700 to-green-700">
              {(fullName || profile.email).trim().charAt(0).toUpperCase()}
            </div>
          )}
          <h2 id="complete-signup-title" className="mt-4 text-lg font-bold text-slate-900">
            {t("login.completeTitle")}
          </h2>
          <p className="mt-1 text-sm text-slate-500">{t("login.completeSubtitle")}</p>
        </div>

        {errors.root && (
          <div className="mt-5 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium text-center">
            {errors.root}
          </div>
        )}

        <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
          <div className="space-y-1.5">
            <label htmlFor="google-signup-name" className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider pl-0.5">
              {t("login.completeName")}
            </label>
            <div className={field(!!errors.fullName)}>
              <User className="text-emerald-700 w-4 h-4 shrink-0" />
              <input
                id="google-signup-name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                maxLength={100}
                autoComplete="name"
                className="w-full bg-transparent text-sm text-slate-800 outline-none font-medium"
              />
            </div>
            {errors.fullName && <p className="text-xs text-red-600 pl-0.5">{errors.fullName}</p>}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="google-signup-email" className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider pl-0.5">
              {t("login.completeEmail")}
            </label>
            <div className={`${field(false)} bg-slate-100/70`}>
              <Mail className="text-slate-500 w-4 h-4 shrink-0" />
              <input
                id="google-signup-email"
                value={profile.email}
                readOnly
                className="w-full bg-transparent text-sm text-slate-500 outline-none font-medium"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="google-signup-phone" className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider pl-0.5">
              {t("login.completePhone")}
            </label>
            <div className={field(!!errors.phoneNumber)}>
              <Phone className="text-emerald-700 w-4 h-4 shrink-0" />
              <input
                id="google-signup-phone"
                ref={phoneRef}
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder={t("login.completePhonePlaceholder")}
                maxLength={20}
                className="w-full bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-500 font-medium"
              />
            </div>
            {errors.phoneNumber ? (
              <p className="text-xs text-red-600 pl-0.5">{errors.phoneNumber}</p>
            ) : (
              <p className="text-[11px] text-slate-500 pl-0.5">{t("login.completePhoneHint")}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-700 to-green-700 py-3 text-sm font-bold text-white shadow-md hover:from-emerald-700 hover:to-green-700 disabled:opacity-70"
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            {saving ? t("login.completeCreating") : t("login.completeSubmit")}
          </button>

          <p className="text-center text-[11px] text-slate-500">{t("login.completeNext")}</p>
          <p className="text-center text-[11px] text-slate-500">{t("login.completeTerms")}</p>
        </form>
      </div>
    </div>,
    document.body,
  );
}
