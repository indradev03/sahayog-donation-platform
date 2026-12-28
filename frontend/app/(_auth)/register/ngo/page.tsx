"use client";

import "../../../globals.css";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Building2,
  Hash,
  Calendar,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  FileUp,
  MapPin,
  FileCheck,
  X,
  Check,
  AlertCircle,
} from "lucide-react";

import Button from "@/app/components/ui/button";
import {
  registerNGOAction,
  type NGORegisterInput,
} from "@/app/lib/actions/ngo.actions";
import { useLanguage } from "@/app/contexts/LanguageContext";
import "@/app/contexts/translations/ngoRegistration";

type FormState = NGORegisterInput;

type FileField = "registrationDocPath" | "panCardPath";

const MAX_FILE_BYTES = 5 * 1024 * 1024;

const ACCEPTED_TYPES = [
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/jpg",
];

export default function NGORegister() {
  const router = useRouter();
  const { t } = useLanguage();

  const [form, setForm] = useState<FormState>({
    organizationName: "",
    registrationNumber: "",
    yearEstablished: "",
    contactPerson: "",
    email: "",
    password: "",
    confirmPassword: "",
    impactDescription: "",
    address: "",
  });

  const [files, setFiles] = useState<
    Partial<Record<FileField, File>>
  >({});

  const [fileErrors, setFileErrors] = useState<
    Partial<Record<FileField, string>>
  >({});

  const [errors, setErrors] = useState<Record<string, string>>({});

  const [loading, setLoading] = useState(false);

  const [showPassword, setShowPassword] = useState(false);

  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [agreedToTerms, setAgreedToTerms] = useState(false);

  /* ---------------------------------------------------------
     Sections
  --------------------------------------------------------- */

  const SECTIONS = [
    {
      id: "organization",
      label: t("ngo.sections.organization"),
    },
    {
      id: "account",
      label: t("ngo.sections.account"),
    },
    {
      id: "documents",
      label: t("ngo.sections.documents"),
    },
    {
      id: "work",
      label: t("ngo.sections.work"),
    },
  ] as const;

  /* ---------------------------------------------------------
     Handle input changes
  --------------------------------------------------------- */

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  /* ---------------------------------------------------------
     Handle file upload
  --------------------------------------------------------- */

  const handleFile =
    (field: FileField) =>
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];

      if (!file) return;

      if (!ACCEPTED_TYPES.includes(file.type)) {
        setFileErrors((prev) => ({
          ...prev,
          [field]: t("ngo.fileError"),
        }));

        e.target.value = "";
        return;
      }

      if (file.size > MAX_FILE_BYTES) {
        setFileErrors((prev) => ({
          ...prev,
          [field]: t("ngo.fileTooLarge"),
        }));

        e.target.value = "";
        return;
      }

      setFileErrors((prev) => ({
        ...prev,
        [field]: "",
      }));

      setFiles((prev) => ({
        ...prev,
        [field]: file,
      }));
    };

  /* ---------------------------------------------------------
     Clear file
  --------------------------------------------------------- */

  const clearFile = (
    field: FileField,
    e: React.MouseEvent,
  ) => {
    e.preventDefault();
    e.stopPropagation();

    setFiles((prev) => {
      const updated = { ...prev };

      delete updated[field];

      return updated;
    });

    setFileErrors((prev) => ({
      ...prev,
      [field]: "",
    }));
  };

  /* ---------------------------------------------------------
     Password validation
  --------------------------------------------------------- */

  const passwordsMismatch =
    form.confirmPassword.length > 0 &&
    form.password !== form.confirmPassword;

  /* ---------------------------------------------------------
     Progress
  --------------------------------------------------------- */

  const progress = useMemo(() => {
    const done: Record<string, boolean> = {
      organization: Boolean(
        form.organizationName &&
          form.registrationNumber &&
          form.yearEstablished,
      ),

      account: Boolean(
        form.contactPerson &&
          form.email &&
          form.password &&
          form.confirmPassword &&
          form.password === form.confirmPassword,
      ),

      documents: Boolean(
        files.registrationDocPath &&
          files.panCardPath,
      ),

      work:
        form.impactDescription.trim().length > 0,
    };

    return {
      done,
      count: Object.values(done).filter(Boolean).length,
      total: SECTIONS.length,
    };
  }, [form, files, SECTIONS.length]);

  /* ---------------------------------------------------------
     Submit
  --------------------------------------------------------- */

  const handleSubmit = async (
    e: React.FormEvent,
  ) => {
    e.preventDefault();

    if (!agreedToTerms) {
      return;
    }

    setErrors({});
    setLoading(true);

    const result = await registerNGOAction({
      ...form,
      registrationDoc:
        files.registrationDocPath,
      panCard: files.panCardPath,
    });

    setLoading(false);

    if (!result.success) {
      setErrors(result.errors);

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });

      return;
    }

    router.push("/login");
  };

  /* ---------------------------------------------------------
     UI
  --------------------------------------------------------- */

  return (
    <div className="min-h-screen w-full bg-slate-50/60 px-4 pt-28 pb-16 text-slate-800 antialiased md:px-8">
      <div className="mx-auto w-full max-w-6xl">

        {/* Page Header */}
        <header className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-green-700">
            {t("ngo.tagline")}
          </span>

          <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">
            {t("ngo.title")}
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-slate-500 md:text-base">
            {t("ngo.description")}
          </p>
        </header>

        {/* Root Error */}
        {errors.root && (
          <div
            role="alert"
            className="mt-8 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <AlertCircle
              size={18}
              className="mt-0.5 shrink-0 text-red-600"
            />

            <div>
              <p className="font-semibold">
                {t("ngo.errorSubmit")}
              </p>

              <p className="mt-0.5 text-red-600">
                {errors.root}
              </p>
            </div>
          </div>
        )}

        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-[17rem_1fr]">

          {/* --------------------------------------------------
              Sidebar
          -------------------------------------------------- */}

          <aside className="lg:sticky lg:top-24 lg:self-start">

            {/* Progress */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5">

              <p className="text-sm font-semibold text-slate-900">
                {progress.count} {t("ngo.progressReady")}{" "}
                {t("ngo.sections.account") === "Account"
                  ? `of ${progress.total}`
                  : `/ ${progress.total}`}
              </p>

              <div
                className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={progress.total}
                aria-valuenow={progress.count}
                aria-label="Registration progress"
              >
                <div
                  className="h-full rounded-full bg-green-600 transition-[width] duration-300"
                  style={{
                    width: `${
                      (progress.count /
                        progress.total) *
                      100
                    }%`,
                  }}
                />
              </div>

              <ol className="mt-5 space-y-3">
                {SECTIONS.map(
                  (section, i) => {
                    const done =
                      progress.done[
                        section.id
                      ];

                    return (
                      <li
                        key={section.id}
                        className="flex items-center gap-3 text-sm"
                      >
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold ${
                            done
                              ? "border-green-600 bg-green-700 text-white"
                              : "border-slate-200 bg-white text-slate-500"
                          }`}
                        >
                          {done ? (
                            <Check
                              size={13}
                              strokeWidth={3}
                            />
                          ) : (
                            i + 1
                          )}
                        </span>

                        <span
                          className={
                            done
                              ? "font-medium text-slate-900"
                              : "text-slate-500"
                          }
                        >
                          {section.label}
                        </span>
                      </li>
                    );
                  },
                )}
              </ol>
            </div>

            {/* After Submit */}
            <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-5">

              <p className="text-sm font-semibold text-slate-900">
                {t("ngo.afterSubmit")}
              </p>

              <p className="mt-2 text-sm leading-relaxed text-slate-500">
                {t("ngo.afterSubmitDescription")}
              </p>
            </div>

            {/* Login */}
            <p className="mt-4 text-sm text-slate-600">
              {t("ngo.hasAccount")}{" "}

              <Link
                href="/login"
                className="font-bold text-green-700 hover:underline"
              >
                {t("ngo.login")}
              </Link>
            </p>
          </aside>

          {/* --------------------------------------------------
              Form
          -------------------------------------------------- */}

          <form
            onSubmit={handleSubmit}
            className="space-y-6"
          >

            {/* =================================================
                STEP 1 — ORGANIZATION
            ================================================= */}

            <FormPanel
              step={1}
              title={t(
                "ngo.sections.organization",
              )}
              description={t(
                "ngo.organizationDescription",
              )}
            >
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                <Field
                  icon={<Building2 size={17} />}
                  label={t(
                    "ngo.organizationName",
                  )}
                  name="organizationName"
                  placeholder={t(
                    "ngo.organizationNamePlaceholder",
                  )}
                  value={
                    form.organizationName
                  }
                  onChange={handleChange}
                  required
                  error={
                    errors.organizationName
                  }
                />

                <Field
                  icon={<Hash size={17} />}
                  label={t(
                    "ngo.registrationNumber",
                  )}
                  name="registrationNumber"
                  placeholder={t(
                    "ngo.registrationNumberPlaceholder",
                  )}
                  value={
                    form.registrationNumber
                  }
                  onChange={handleChange}
                  required
                  error={
                    errors.registrationNumber
                  }
                />

                {/* Year */}
                <div className="space-y-1.5">

                  <Label
                    htmlFor="yearEstablished"
                    required
                  >
                    {t(
                      "ngo.yearEstablished",
                    )}
                  </Label>

                  <div
                    className={`flex items-center gap-2 rounded-xl border bg-white px-3 transition-colors focus-within:ring-2 ${
                      errors.yearEstablished
                        ? "border-red-300 focus-within:border-red-400 focus-within:ring-red-100"
                        : "border-slate-200 focus-within:border-green-500 focus-within:ring-green-100"
                    }`}
                  >
                    <Calendar
                      size={17}
                      className="shrink-0 text-green-700"
                    />

                    <select
                      id="yearEstablished"
                      name="yearEstablished"
                      value={
                        form.yearEstablished
                      }
                      onChange={handleChange}
                      required
                      aria-invalid={Boolean(
                        errors.yearEstablished,
                      )}
                      className="w-full cursor-pointer bg-transparent py-3 text-sm text-slate-800 outline-none"
                    >
                      <option value="">
                        {t(
                          "ngo.selectYear",
                        )}
                      </option>

                      {Array.from({
                        length: 40,
                      }).map((_, i) => {
                        const year =
                          2026 - i;

                        return (
                          <option
                            key={year}
                            value={String(
                              year,
                            )}
                          >
                            {year}
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  <FieldError id="yearEstablished-error">
                    {errors.yearEstablished}
                  </FieldError>
                </div>

                {/* Address */}
                <Field
                  icon={<MapPin size={17} />}
                  label={t("ngo.address")}
                  optional
                  name="address"
                  placeholder={t(
                    "ngo.addressPlaceholder",
                  )}
                  value={form.address || ""}
                  onChange={handleChange}
                  error={errors.address}
                />

              </div>
            </FormPanel>

            {/* =================================================
                STEP 2 — ACCOUNT
            ================================================= */}

            <FormPanel
              step={2}
              title={t("ngo.sections.account")}
              description={t(
                "ngo.accountDescription",
              )}
            >
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                {/* Contact Person */}
                <Field
                  icon={<User size={17} />}
                  label={t(
                    "ngo.contactPerson",
                  )}
                  name="contactPerson"
                  placeholder={t(
                    "ngo.contactPersonPlaceholder",
                  )}
                  value={
                    form.contactPerson
                  }
                  onChange={handleChange}
                  required
                  error={
                    errors.contactPerson
                  }
                />

                {/* Email */}
                <Field
                  icon={<Mail size={17} />}
                  label={t(
                    "ngo.workEmail",
                  )}
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder={t(
                    "ngo.workEmailPlaceholder",
                  )}
                  value={form.email}
                  onChange={handleChange}
                  required
                  error={errors.email}
                />

                {/* Password */}
                <Field
                  icon={<Lock size={17} />}
                  label={t("ngo.password")}
                  name="password"
                  type={
                    showPassword
                      ? "text"
                      : "password"
                  }
                  autoComplete="new-password"
                  placeholder={t(
                    "ngo.passwordPlaceholder",
                  )}
                  value={form.password}
                  onChange={handleChange}
                  required
                  error={errors.password}
                  hint={t(
                    "ngo.passwordHint",
                  )}
                  trailing={
                    <ToggleVisibility
                      shown={showPassword}
                      onClick={() =>
                        setShowPassword(
                          (v) => !v,
                        )
                      }
                      label={t(
                        "ngo.password",
                      )}
                    />
                  }
                />

                {/* Confirm Password */}
                <Field
                  icon={<Lock size={17} />}
                  label={t(
                    "ngo.confirmPassword",
                  )}
                  name="confirmPassword"
                  type={
                    showConfirmPassword
                      ? "text"
                      : "password"
                  }
                  autoComplete="new-password"
                  placeholder={t(
                    "ngo.confirmPasswordPlaceholder",
                  )}
                  value={
                    form.confirmPassword
                  }
                  onChange={handleChange}
                  required
                  error={
                    errors.confirmPassword ||
                    (passwordsMismatch
                      ? t(
                          "ngo.passwordMismatch",
                        )
                      : "")
                  }
                  trailing={
                    <ToggleVisibility
                      shown={
                        showConfirmPassword
                      }
                      onClick={() =>
                        setShowConfirmPassword(
                          (v) => !v,
                        )
                      }
                      label={t(
                        "ngo.confirmPassword",
                      )}
                    />
                  }
                />

              </div>
            </FormPanel>

            {/* =================================================
                STEP 3 — DOCUMENTS
            ================================================= */}

            <FormPanel
              step={3}
              title={t(
                "ngo.sections.documents",
              )}
              description={t(
                "ngo.documentsDescription",
              )}
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                <UploadBox
                  id="registrationDoc"
                  label={t(
                    "ngo.registrationCert",
                  )}
                  file={
                    files.registrationDocPath
                  }
                  error={
                    fileErrors.registrationDocPath
                  }
                  onChange={handleFile(
                    "registrationDocPath",
                  )}
                  onClear={(e) =>
                    clearFile(
                      "registrationDocPath",
                      e,
                    )
                  }
                />

                <UploadBox
                  id="panCard"
                  label={t("ngo.panCert")}
                  file={
                    files.panCardPath
                  }
                  error={
                    fileErrors.panCardPath
                  }
                  onChange={handleFile(
                    "panCardPath",
                  )}
                  onClear={(e) =>
                    clearFile(
                      "panCardPath",
                      e,
                    )
                  }
                />

              </div>
            </FormPanel>

            {/* =================================================
                STEP 4 — YOUR WORK
            ================================================= */}

            <FormPanel
              step={4}
              title={t("ngo.sections.work")}
              description={t(
                "ngo.workDescription",
              )}
            >
              <div className="space-y-1.5">

                <Label
                  htmlFor="impactDescription"
                  required
                >
                  {t("ngo.workLabel")}
                </Label>

                <textarea
                  id="impactDescription"
                  name="impactDescription"
                  rows={6}
                  value={
                    form.impactDescription
                  }
                  placeholder={t(
                    "ngo.workPlaceholder",
                  )}
                  onChange={handleChange}
                  required
                  maxLength={1200}
                  aria-invalid={Boolean(
                    errors.impactDescription,
                  )}
                  className={`w-full resize-none rounded-xl border bg-white p-4 text-sm leading-relaxed text-slate-800 outline-none transition-colors focus:ring-2 ${
                    errors.impactDescription
                      ? "border-red-300 focus:border-red-400 focus:ring-red-100"
                      : "border-slate-200 focus:border-green-500 focus:ring-green-100"
                  }`}
                />

                <div className="flex items-center justify-between">

                  <FieldError id="impactDescription-error">
                    {errors.impactDescription}
                  </FieldError>

                  <span className="ml-auto text-xs text-slate-500">
                    {form.impactDescription.length}
                    {t(
                      "ngo.characterCount",
                    )}
                  </span>

                </div>
              </div>
            </FormPanel>

            {/* =================================================
                TERMS + SUBMIT
            ================================================= */}

            <div className="rounded-2xl border border-slate-200 bg-white p-6">

              <div className="flex items-start gap-3">

                {/* Checkbox */}
                <span className="relative mt-0.5 flex h-5 w-5 shrink-0 items-center">

                  <input
                    id="legalAccord"
                    type="checkbox"
                    checked={
                      agreedToTerms
                    }
                    onChange={(e) =>
                      setAgreedToTerms(
                        e.target.checked,
                      )
                    }
                    className="peer h-5 w-5 cursor-pointer appearance-none rounded border-2 border-slate-300 bg-white transition-colors checked:border-transparent checked:bg-green-600 focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2"
                  />

                  <Check
                    size={12}
                    strokeWidth={3}
                    className="pointer-events-none absolute left-1 hidden text-white peer-checked:block"
                  />

                </span>

                {/* Terms */}
                <label
                  htmlFor="legalAccord"
                  className="cursor-pointer select-none text-sm leading-relaxed text-slate-600"
                >
                  {t(
                    "ngo.termsAgreement",
                  )}{" "}

                  <Link
                    href="/legal-support#terms-agreement"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-green-700 hover:underline"
                  >
                    {t(
                      "ngo.termsOfService",
                    )}
                  </Link>{" "}

                  {t("ngo.andAgree")}{" "}

                  <Link
                    href="/legal-support#privacy-collect"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-green-700 hover:underline"
                  >
                    {t("ngo.privacyPolicy")}
                  </Link>
                </label>

              </div>

              {/* Submit */}
              <div className="mt-6 flex flex-col gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:items-center sm:justify-between">

                <p className="text-xs text-slate-500">
                  {agreedToTerms
                    ? t("ngo.termsEdit")
                    : t("ngo.termsAccept")}
                </p>

                <Button
                  type="submit"
                  variant="green"
                  disabled={
                    loading ||
                    !agreedToTerms
                  }
                  className={`w-full rounded-xl px-8 py-3.5 text-sm font-bold tracking-wide shadow-lg shadow-green-600/10 transition-all duration-200 sm:w-auto ${
                    !agreedToTerms
                      ? "cursor-not-allowed border-transparent bg-slate-200 text-slate-500 shadow-none hover:bg-slate-200"
                      : "transform bg-green-700 text-white hover:bg-green-800 active:scale-[0.99]"
                  }`}
                >
                  {loading
                    ? t(
                        "ngo.submitting",
                      )
                    : t("ngo.submit")}
                </Button>

              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   FORM PANEL
============================================================ */

function FormPanel({
  step,
  title,
  description,
  children,
}: {
  step: number;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 md:p-8">

      <div className="mb-6 flex items-start gap-3">

        <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-green-50 text-sm font-bold text-green-700">
          {step}
        </span>

        <div>
          <h2 className="text-lg font-bold tracking-tight text-slate-900">
            {title}
          </h2>

          <p className="mt-1 max-w-xl text-sm leading-relaxed text-slate-500">
            {description}
          </p>
        </div>

      </div>

      {children}
    </section>
  );
}

/* ============================================================
   LABEL
============================================================ */

function Label({
  htmlFor,
  required,
  optional,
  children,
}: {
  htmlFor: string;
  required?: boolean;
  optional?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className="flex items-center gap-1.5 text-sm font-semibold text-slate-700"
    >
      {children}

      {required && (
        <span className="text-green-700">
          *
        </span>
      )}

      {optional && (
        <span className="text-xs font-normal text-slate-500">
          optional
        </span>
      )}
    </label>
  );
}

/* ============================================================
   FIELD ERROR
============================================================ */

function FieldError({
  id,
  children,
}: {
  id: string;
  children?: React.ReactNode;
}) {
  if (!children) return null;

  return (
    <p
      id={id}
      role="alert"
      className="text-xs font-medium text-red-600"
    >
      {children}
    </p>
  );
}

/* ============================================================
   INPUT FIELD
============================================================ */

type FieldProps =
  React.InputHTMLAttributes<HTMLInputElement> & {
    icon: React.ReactNode;
    label: string;
    name: string;
    error?: string;
    hint?: string;
    optional?: boolean;
    trailing?: React.ReactNode;
  };

function Field({
  icon,
  label,
  name,
  error,
  hint,
  optional,
  trailing,
  ...props
}: FieldProps) {
  const describedBy = error
    ? `${name}-error`
    : hint
      ? `${name}-hint`
      : undefined;

  return (
    <div className="space-y-1.5">

      <Label
        htmlFor={name}
        required={props.required}
        optional={optional}
      >
        {label}
      </Label>

      <div
        className={`flex items-center gap-2 rounded-xl border bg-white px-3 transition-colors focus-within:ring-2 ${
          error
            ? "border-red-300 focus-within:border-red-400 focus-within:ring-red-100"
            : "border-slate-200 focus-within:border-green-500 focus-within:ring-green-100"
        }`}
      >

        <span className="shrink-0 text-green-700">
          {icon}
        </span>

        <input
          id={name}
          name={name}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          {...props}
          className="w-full bg-transparent py-3 text-sm text-slate-800 outline-none placeholder:text-slate-500"
        />

        {trailing}
      </div>

      {error ? (
        <FieldError id={`${name}-error`}>
          {error}
        </FieldError>
      ) : hint ? (
        <p
          id={`${name}-hint`}
          className="text-xs text-slate-500"
        >
          {hint}
        </p>
      ) : null}
    </div>
  );
}

/* ============================================================
   PASSWORD VISIBILITY
============================================================ */

function ToggleVisibility({
  shown,
  onClick,
  label,
}: {
  shown: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${shown ? "Hide" : "Show"} ${label}`}
      className="rounded p-1 text-slate-500 transition-colors hover:text-green-600 focus-visible:ring-2 focus-visible:ring-green-500"
    >
      {shown ? (
        <EyeOff size={17} />
      ) : (
        <Eye size={17} />
      )}
    </button>
  );
}

/* ============================================================
   FILE UPLOAD BOX
============================================================ */

function UploadBox({
  id,
  label,
  file,
  error,
  onChange,
  onClear,
}: {
  id: string;
  label: string;
  file?: File;
  error?: string;
  onChange: (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => void;
  onClear: (
    e: React.MouseEvent,
  ) => void;
}) {
  const { t } = useLanguage();

  return (
    <div className="space-y-1.5">

      <div className="relative">

        <label
          htmlFor={id}
          className={`flex min-h-36 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition-colors ${
            error
              ? "border-red-300 bg-red-50/40"
              : file
                ? "border-green-500 bg-green-50/40"
                : "border-slate-200 bg-white hover:border-green-400 hover:bg-slate-50/60"
          }`}
        >

          {/* Icon */}
          <span
            className={`mb-2.5 flex h-10 w-10 items-center justify-center rounded-full ${
              file
                ? "bg-green-100 text-green-800"
                : "bg-slate-100 text-green-700"
            }`}
          >
            {file ? (
              <FileCheck size={19} />
            ) : (
              <FileUp size={18} />
            )}
          </span>

          {/* Label */}
          <span className="text-sm font-semibold text-slate-800">
            {label}
          </span>

          {/* File name */}
          <span
            className={`mt-1 max-w-60 truncate px-2 text-xs ${
              file
                ? "font-medium text-green-700"
                : "text-slate-500"
            }`}
          >
            {file
              ? `${file.name} · ${(
                  file.size /
                  1024 /
                  1024
                ).toFixed(1)} MB`
              : t(
                  "ngo.clickToChoose",
                )}
          </span>

          {/* File input */}
          <input
            id={id}
            type="file"
            accept=".pdf,.png,.jpg,.jpeg"
            hidden
            onChange={onChange}
          />
        </label>

        {/* Remove file */}
        {file && (
          <button
            type="button"
            onClick={onClear}
            aria-label={`Remove ${label}`}
            className="absolute right-3 top-3 rounded-full border border-slate-200 bg-white p-1.5 text-slate-500 transition-colors hover:bg-red-50 hover:text-red-600"
          >
            <X
              size={13}
              strokeWidth={2.5}
            />
          </button>
        )}
      </div>

      <FieldError id={`${id}-error`}>
        {error}
      </FieldError>
    </div>
  );
}