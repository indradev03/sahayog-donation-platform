"use client";

import { useMemo, useState } from "react";
import "../../../globals.css";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import {
  User,
  Mail,
  Lock,
  MapPin,
  Phone,
  Eye,
  EyeOff,
  Check,
  AlertCircle,
} from "lucide-react";
import { registerDonorAction } from "@/app/lib/actions/donor.actions";
import { DonorRegisterInput } from "@/app/lib/schemas/donor-auth.schema";
import Button from "@/app/components/ui/button";
import { useLanguage } from "@/app/contexts/LanguageContext";
import "@/app/contexts/translations/donorRegistration";

type FormState = Omit<DonorRegisterInput, "terms"> & { terms: boolean };

export default function DonorRegister() {
  const router = useRouter();
  const { t } = useLanguage();

  const [form, setForm] = useState<FormState>({
    username: "",
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
    phoneNumber: "",
    gender: undefined,
    address: "",
    terms: false,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleGenderChange = (gender: "male" | "female" | "other") => {
    setForm((prev) => ({ ...prev, gender }));
    if (errors.gender) setErrors((prev) => ({ ...prev, gender: "" }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});

    const result = await registerDonorAction(form as DonorRegisterInput);
    setLoading(false);

    if (!result.success) {
      setErrors(result.errors);
      toast.error(result.errors.root || t("donor.registrationFailed"));
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    toast.success(t("donor.accountCreated"));
    router.push("/login");
  };

  const passwordsMismatch =
    form.confirmPassword.length > 0 && form.password !== form.confirmPassword;

  const sections = useMemo(
    () => [
      {
        id: "details",
        label: t("donor.yourDetails"),
        done: Boolean(
          form.fullName && form.username && form.email && form.phoneNumber && form.address,
        ),
      },
      {
        id: "about",
        label: t("donor.gender"),
        done: Boolean(form.gender),
      },
      {
        id: "password",
        label: t("donor.password"),
        done: Boolean(
          form.password &&
            form.confirmPassword &&
            form.password === form.confirmPassword,
        ),
      },
    ],
    [form, t],
  );

  const completed = sections.filter((s) => s.done).length;

  return (
    <div className="min-h-screen w-full bg-slate-50/60 px-4 pb-16 pt-28 text-slate-800 antialiased md:px-8">
      <div className="mx-auto w-full max-w-6xl">
        {/* Page Heading - Outside Card */}
        <div className="mb-8 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-green-700">
            {t("donor.badgeText")}
          </span>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">
            {t("donor.createAccount")}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-500">
            {t("donor.description")}
          </p>
        </div>

        {errors.root && (
          <div
            role="alert"
            className="mb-8 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <AlertCircle size={18} className="mt-0.5 shrink-0 text-red-600" />
            <p>{errors.root}</p>
          </div>
        )}

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[17rem_1fr]">
          {/* Sidebar: progress */}
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-sm font-semibold text-slate-900">
                {completed} / {sections.length}
              </p>
              <div
                className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={sections.length}
                aria-valuenow={completed}
              >
                <div
                  className="h-full rounded-full bg-emerald-600 transition-[width] duration-300"
                  style={{ width: `${(completed / sections.length) * 100}%` }}
                />
              </div>

              <ol className="mt-5 space-y-3">
                {sections.map((section, i) => (
                  <li
                    key={section.id}
                    className="flex items-center gap-3 text-sm"
                  >
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold ${
                        section.done
                          ? "border-emerald-600 bg-emerald-700 text-white"
                          : "border-slate-200 bg-white text-slate-500"
                      }`}
                    >
                      {section.done ? (
                        <Check size={13} strokeWidth={3} />
                      ) : (
                        i + 1
                      )}
                    </span>
                    <span
                      className={
                        section.done
                          ? "font-medium text-slate-900"
                          : "text-slate-500"
                      }
                    >
                      {section.label}
                    </span>
                  </li>
                ))}
              </ol>
            </div>

            <p className="mt-4 text-sm text-slate-600">
              {t("donor.hasAccount")}{" "}
              <Link
                href="/login"
                className="font-bold text-emerald-700 hover:underline"
              >
                {t("donor.login")}
              </Link>
            </p>
          </aside>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <FormPanel step={1} title={t("donor.yourDetails")}>
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <Field
                  name="fullName"
                  label={t("donor.fullName")}
                  placeholder={t("donor.fullNamePlaceholder")}
                  value={form.fullName}
                  onChange={handleChange}
                  error={errors.fullName}
                  autoComplete="name"
                  required
                  icon={<User className="h-4 w-4" />}
                />
                <Field
                  name="username"
                  label={t("donor.username")}
                  placeholder={t("donor.usernamePlaceholder")}
                  value={form.username}
                  onChange={handleChange}
                  error={errors.username}
                  autoComplete="username"
                  required
                  icon={
                    <span className="select-none text-sm font-bold">@</span>
                  }
                />
                <Field
                  name="email"
                  type="email"
                  label={t("donor.email")}
                  placeholder={t("donor.emailPlaceholder")}
                  value={form.email}
                  onChange={handleChange}
                  error={errors.email}
                  autoComplete="email"
                  required
                  icon={<Mail className="h-4 w-4" />}
                />
                <Field
                  name="phoneNumber"
                  type="tel"
                  inputMode="tel"
                  label={t("donor.phone")}
                  placeholder={t("donor.phonePlaceholder")}
                  value={form.phoneNumber}
                  onChange={handleChange}
                  error={errors.phoneNumber}
                  autoComplete="tel"
                  required
                  icon={<Phone className="h-4 w-4" />}
                />
                <div className="md:col-span-2 md:max-w-md">
                  <Field
                    name="address"
                    label={t("donor.address")}
                    placeholder={t("donor.addressPlaceholder")}
                    value={form.address ?? ""}
                    onChange={handleChange}
                    error={errors.address}
                    autoComplete="street-address"
                    icon={<MapPin className="h-4 w-4" />}
                  />
                </div>
              </div>
            </FormPanel>

            <FormPanel step={2} title={t("donor.gender")}>
              <div
                role="radiogroup"
                aria-label={t("donor.gender")}
                className="grid grid-cols-3 gap-3"
              >
                {(["male", "female", "other"] as const).map((g) => {
                  const isSelected = form.gender === g;
                  return (
                    <label
                      key={g}
                      className={`flex cursor-pointer select-none items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-emerald-500/40 ${
                        isSelected
                          ? "border-emerald-600 bg-emerald-50/50 text-emerald-700"
                          : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                      }`}
                    >
                      <input
                        type="radio"
                        name="gender"
                        value={g}
                        checked={isSelected}
                        onChange={() => handleGenderChange(g)}
                        className="sr-only"
                      />
                      <span
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                          isSelected
                            ? "border-emerald-600"
                            : "border-slate-300"
                        }`}
                      >
                        {isSelected && (
                          <span className="h-2 w-2 rounded-full bg-emerald-600" />
                        )}
                      </span>
                      {g === "male"
                        ? t("donor.male")
                        : g === "female"
                          ? t("donor.female")
                          : t("donor.other")}
                    </label>
                  );
                })}
              </div>
              {errors.gender && (
                <p
                  role="alert"
                  className="mt-2 text-xs font-medium text-red-600"
                >
                  {errors.gender}
                </p>
              )}
            </FormPanel>

            <FormPanel step={3} title={t("donor.password")}>
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <Field
                  name="password"
                  type={showPassword ? "text" : "password"}
                  label={t("donor.password")}
                  placeholder={t("donor.passwordPlaceholder")}
                  value={form.password}
                  onChange={handleChange}
                  error={errors.password}
                  autoComplete="new-password"
                  required
                  icon={<Lock className="h-4 w-4" />}
                  hint={t("donor.passwordHint")}
                  trailing={
                    <VisibilityToggle
                      shown={showPassword}
                      onClick={() => setShowPassword((v) => !v)}
                    />
                  }
                />
                <Field
                  name="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  label={t("donor.confirmPassword")}
                  placeholder={t("donor.confirmPasswordPlaceholder")}
                  value={form.confirmPassword}
                  onChange={handleChange}
                  error={errors.confirmPassword}
                  invalid={passwordsMismatch}
                  autoComplete="new-password"
                  required
                  icon={<Lock className="h-4 w-4" />}
                  trailing={
                    <VisibilityToggle
                      shown={showConfirmPassword}
                      onClick={() => setShowConfirmPassword((v) => !v)}
                    />
                  }
                />
              </div>
            </FormPanel>

            {/* Terms + submit */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <label className="group flex cursor-pointer select-none items-start gap-3">
                <input
                  type="checkbox"
                  name="terms"
                  checked={form.terms}
                  onChange={handleChange}
                  className="peer sr-only"
                />
                <span
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-emerald-500/40 ${
                    form.terms
                      ? "border-emerald-600 bg-emerald-700 text-white"
                      : "border-slate-300 bg-white group-hover:border-emerald-500"
                  }`}
                >
                  {form.terms && <Check size={13} strokeWidth={3} />}
                </span>
                <span className="text-sm leading-relaxed text-slate-600">
                  {t("donor.termsAgreement")}{" "}
                  <Link
                    href="/legal-support#terms-agreement"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-emerald-700 hover:underline"
                  >
                    {t("donor.termsOfService")}
                  </Link>{" "}
                  {t("donor.and")}{" "}
                  <Link
                    href="/legal-support#privacy-collect"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-emerald-700 hover:underline"
                  >
                    {t("donor.privacyPolicy")}
                  </Link>
                </span>
              </label>
              {errors.terms && (
                <p
                  role="alert"
                  className="mt-2 pl-8 text-xs font-medium text-red-600"
                >
                  {errors.terms}
                </p>
              )}

              <div className="mt-6 border-t border-slate-100 pt-6">
                <Button
                  type="submit"
                  disabled={loading || !form.terms}
                  variant="green"
                  className="w-full rounded-xl py-3.5 text-sm font-bold shadow-lg transition-all duration-200 active:scale-[0.99] sm:w-auto sm:px-10"
                >
                  {loading
                    ? t("donor.creatingButton")
                    : t("donor.createButton")}
                </Button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

/* ── Building blocks ─────────────────────────────────────────── */

function FormPanel({
  step,
  title,
  children,
}: {
  step: number;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 md:p-8">
      <div className="mb-6 flex items-center gap-3">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-sm font-bold text-emerald-700">
          {step}
        </span>
        <h2 className="text-lg font-bold tracking-tight text-slate-900">
          {title}
        </h2>
      </div>
      {children}
    </section>
  );
}

type FieldProps = React.InputHTMLAttributes<HTMLInputElement> & {
  name: string;
  label: string;
  icon: React.ReactNode;
  error?: string;
  invalid?: boolean;
  trailing?: React.ReactNode;
  hint?: string;
};

function Field({
  name,
  label,
  icon,
  error,
  invalid,
  trailing,
  hint,
  ...props
}: FieldProps) {
  const isInvalid = Boolean(error) || Boolean(invalid);

  return (
    <div>
      <label
        htmlFor={name}
        className="mb-2 block text-sm font-medium text-slate-700"
      >
        {label}
        {props.required && <span className="ml-1 text-emerald-700">*</span>}
      </label>
      <div
        className={`flex w-full items-center gap-3 rounded-xl border bg-slate-50/60 px-4 transition-colors focus-within:bg-white focus-within:ring-2 ${
          isInvalid
            ? "border-red-400 bg-red-50/30 focus-within:border-red-400 focus-within:ring-red-500/15"
            : "border-slate-200 focus-within:border-emerald-500 focus-within:ring-emerald-500/20"
        }`}
      >
        <span className="shrink-0 text-emerald-700">{icon}</span>
        <input
          id={name}
          name={name}
          aria-invalid={isInvalid}
          aria-describedby={error ? `${name}-error` : undefined}
          {...props}
          className="w-full bg-transparent py-3.5 text-base text-slate-800 outline-none placeholder:text-sm placeholder:text-slate-500"
        />
        {trailing}
      </div>
      {hint && !error && (
        <p className="mt-2 text-xs text-slate-500">
          {hint}
        </p>
      )}
      {error && (
        <p
          id={`${name}-error`}
          role="alert"
          className="mt-2 text-xs font-medium text-red-600"
        >
          {error}
        </p>
      )}
    </div>
  );
}

function VisibilityToggle({
  shown,
  onClick,
}: {
  shown: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={shown ? "Hide password" : "Show password"}
      className="rounded p-1 text-slate-500 transition-colors hover:text-emerald-600 focus-visible:ring-2 focus-visible:ring-emerald-500"
    >
      {shown ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
    </button>
  );
}