"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";
import Button from "@/app/components/ui/button";
import TextLink from "@/app/components/ui/textLink";
import { loginDonorAction } from "@/app/lib/actions/donor.actions";
import { loginNGOAction } from "@/app/lib/actions/ngo.actions";
import donorImage from "@/app/assets/ngo-role-selection.png";
import { useAuth } from "@/app/lib/context/AuthContext";
import { useLanguage } from "@/app/contexts/LanguageContext";
import "@/app/contexts/translations/login";
import GoogleSignInButton from "@/app/components/auth/GoogleSignInButton";

export default function LoginForm() {
  const router = useRouter();
  const { checkAuth } = useAuth();
  const { t } = useLanguage();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // After "Continue with Google" (donor accounts only)
  const onGoogleSignedIn = (isNew: boolean) => {
    checkAuth();
    toast.success(t(isNew ? "login.successNewDonor" : "login.successDonor"));
    router.push("/donor");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setLoading(true);

    try {
      // Donor login covers both "donor" and "admin" accounts — they live in
      // the same Donor collection on the backend, distinguished only by role.
      const donorResult = await loginDonorAction({ email, password });

      if (donorResult.success) {
        checkAuth();
        setLoading(false);

        if (donorResult.data.role === "admin") {
          toast.success(t("login.successAdmin"));
          router.push("/admin");
        } else {
          toast.success(t("login.successDonor"));
          router.push("/donor");
        }
        return;
      }

      const ngoResult = await loginNGOAction({ email, password });
      setLoading(false);

      if (ngoResult.success) {
        checkAuth();
        toast.success(t("login.successNGO"));
        router.push("ngo");
        return;
      }

      setErrors(ngoResult.errors);
      toast.error(
        ngoResult.errors.root ||
          t("login.errorAuthFailed"),
      );
    } catch (error) {
      setLoading(false);
      toast.error(t("login.errorUnexpected"));
    }
  };

  const inputWrapperClass = (fieldKey: string) =>
    `flex items-center gap-3 w-full px-4 py-3 rounded-xl border bg-slate-50/50 transition-all duration-200
     focus-within:bg-white focus-within:ring-2 focus-within:ring-emerald-500/20 focus-within:border-emerald-500
     ${errors.root || errors[fieldKey] ? "border-red-400 bg-red-50/30 focus-within:ring-red-500/10 focus-within:border-red-400" : "border-slate-200"}`;

  return (
    <div className="min-h-screen mt-10 w-full flex flex-col items-center justify-center p-4 sm:p-6 md:p-8 text-slate-800">
      {/* Hero Section */}
      <div className="text-center mb-8 max-w-2xl">
        <p className="mb-4 text-xs font-extrabold uppercase tracking-[0.2em] text-emerald-700">
          {t("login.tagline")}
        </p>
        <p className="mt-4 text-base leading-7 text-gray-500  font-medium">
          {t("login.description")}
        </p>
      </div>

      {/* Central Split Card Wrapper */}
      <div className="w-full max-w-4xl bg-white rounded-2xl border border-slate-200 shadow-2xl shadow-slate-200 overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-140">
        {/* Left Column: Integrated Image Showcase Panel */}
        <div className="hidden md:flex md:col-span-5 relative flex-col justify-between p-8 overflow-hidden bg-emerald-950">
          {/* Decorative radial lighting gradient */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.15),transparent_50%)]" />

          {/* Cover Asset Background Layer */}
          <div className="absolute inset-0 z-0 opacity-70 mix-blend-luminosity">
            <Image
              src={donorImage}
              sizes="(min-width: 768px) 42vw, 1px"
              alt="Sahayog Ecosystem Interface"
              fill
              className="object-cover"
              priority
            />
          </div>
          <div className="absolute inset-0 bg-linear-to-t from-emerald-950 via-emerald-950/85 to-transparent z-10" />

          {/* Context content container overlay */}
          <div className="relative z-20 flex flex-col h-full justify-between">
            <Link
              href="/"
              className="inline-block active:scale-98 transition-transform"
            >
              <Image
                src="/sahayog4.png"
                alt="Sahayog Logo"
                width={125}
                height={40}
                className="brightness-0 invert object-contain"
              />
            </Link>

            <div className="space-y-2.5 mb-2">
              <h2 className="text-2xl font-bold text-white tracking-tight leading-tight">
                {t("login.panelTagline")}
              </h2>
              <p className="text-xs text-emerald-200/70 leading-relaxed max-w-xs">
                {t("login.panelDescription")}
              </p>
            </div>

            <div className="text-[10px] text-emerald-300/40 font-medium tracking-wide uppercase">
              {t("login.copyright").replace("{year}", new Date().getFullYear().toString())}
            </div>
          </div>
        </div>

        {/* Right Column: Authentication Credentials Control Form */}
        <div className="col-span-1 md:col-span-7 flex flex-col justify-center p-6 sm:p-10 md:p-12 lg:p-14">
          {/* Responsive Branding Badge for Mobile layout */}
          <div className="flex flex-col items-center mb-6 md:hidden text-center space-y-2">
            <Link href="/">
              <Image
                src="/sahayog4.png"
                alt="Sahayog Logo"
                width={110}
                height={35}
                className="object-contain dark:brightness-[1.8]"
              />
            </Link>
            <p className="text-[11px] text-slate-500 font-medium">
              {t("login.mobileDescription")}
            </p>
          </div>

          {/* Centered Welcome Header Component Area */}
          <div className="mb-6 text-center space-y-3">
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-emerald-700">
              {t("login.welcomeBack")}
            </p>

            <p className="text-sm text-slate-500 font-bold">
              {t("login.signInToAccount")}
            </p>
          </div>

          {errors.root && (
            <div className="mb-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium text-center animate-in fade-in duration-200">
              {errors.root}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Input Element: Email */}
            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider pl-0.5">
                {t("login.emailLabel")}
              </label>
              <div className={inputWrapperClass("email")}>
                <Mail className="text-emerald-700 w-4 h-4 shrink-0" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t("login.emailPlaceholder")}
                  className="w-full bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-500 font-medium"
                />
              </div>
            </div>

            {/* Input Element: Password */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center px-0.5">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  {t("login.passwordLabel")}
                </label>
                <Link
                  href="/forgot-password"
                  className="text-xs text-emerald-700 font-bold hover:underline transition"
                >
                  {t("login.forgotPassword")}
                </Link>
              </div>

              <div className={inputWrapperClass("password")}>
                <Lock className="text-emerald-700 w-4 h-4 shrink-0" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t("login.passwordPlaceholder")}
                  className="w-full bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-500 font-medium"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-slate-500 hover:text-emerald-600 transition p-1"
                >
                  {showPassword ? (
                    <Eye className="w-4 h-4" />
                  ) : (
                    <EyeOff className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Execution CTA Trigger */}
            <div className="pt-2">
              <Button
                type="submit"
                disabled={loading}
                variant="green"
                className="w-full font-bold py-3 rounded-xl shadow-md transition-all duration-200 active:scale-[0.99]"
              >
                {loading ? t("login.signingIn") : t("login.signIn")}
              </Button>
            </div>
          </form>

          {/* Continue with Google (renders only when configured) */}
          <GoogleSignInButton
            onSignedIn={onGoogleSignedIn}
            disabled={loading}
            divider={t("login.orContinueWith")}
            hint={t("login.googleHint")}
          />

          {/* Centered Footer Navigation Link */}
          <p className="text-sm mt-6 text-slate-500 font-medium text-center">
            {t("login.noAccount")}{" "}
            <TextLink
              href="/register/role_selection"
              variant="solid-green"
              className="font-extrabold text-emerald-700 hover:underline ml-0.5"
            >
              {t("login.signUpFree")}
            </TextLink>
          </p>
        </div>
      </div>
    </div>
  );
}
