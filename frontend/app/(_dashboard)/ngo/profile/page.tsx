"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { NGO, getNgoProfileApi } from "@/app/lib/api/ngo.api";
import {
  updateNgoProfileAction,
  changePasswordAction,
  deleteAccountAction,
} from "@/app/lib/actions/ngo.actions";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useLanguage } from "@/app/contexts/LanguageContext";
import "@/app/contexts/translations/profile";

import {
  Building2,
  Phone,
  MapPin,
  Mail,
  Camera,
  Circle,
  CheckCircle2,
  Lock,
  X,
  Eye,
  EyeOff,
  FileText,
  Calendar,
  Trash2,
} from "lucide-react";
import Button from "@/app/components/ui/button";
import { IMAGE_WIDTH, resolveUploadUrl } from "@/app/lib/utils/getImageUrl";
import DeleteAccountModal from "@/app/components/ui/DeleteAccountModal";
import ProfileSkeleton from "@/app/components/ui/ProfileSkeleton";
import { useAuth } from "@/app/lib/context/AuthContext";

function NGOProfilePageContent() {
  const searchParams = useSearchParams();
  const { language, t } = useLanguage();
  const { logout } = useAuth();
  const [user, setUser] = useState<NGO | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Profile data states
  const [organizationName, setOrganizationName] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [impactDescription, setImpactDescription] = useState("");
  const [address, setAddress] = useState("");

  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  // ── Change Password state
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [passwordErrors, setPasswordErrors] = useState<Record<string, string>>(
    {},
  );

  useEffect(() => {
    (async () => {
      try {
        const res = await getNgoProfileApi();
        const d = res.data;

        setUser(d);
        setOrganizationName(d.organizationName || "");
        setContactPerson(d.contactPerson || "");
        setImpactDescription(d.impactDescription || "");
        setAddress(d.address || "");
      } catch (err) {
        toast.error(t("profile.error.loadFailed"));
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // Check for password tab in URL and open modal
  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab === 'password') {
      setShowPasswordModal(true);
    } else if (tab === 'edit') {
      setIsEditing(true);
    }
  }, [searchParams]);

  const image =
    preview ||
    (user?.profileImage
      ? resolveUploadUrl("profile", user.profileImage, IMAGE_WIDTH.profile)
      : "/default.png");

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    const formData = new FormData();
    formData.append("organizationName", organizationName);
    formData.append("contactPerson", contactPerson);
    formData.append("impactDescription", impactDescription);
    formData.append("address", address);
    if (file) formData.append("image", file);

    try {
      const res = await updateNgoProfileAction(formData);

      if (res.success) {
        setUser(res.data!.ngo);
        setIsEditing(false);
        setFile(null);
        setPreview(null);
        toast.success(t("profile.success.updated"));
        window.dispatchEvent(new Event("profile-updated"));
      } else {
        const errorMsg = res.errors
          ? Object.values(res.errors)[0]
          : t("profile.error.updateFailed");
        toast.error(errorMsg);
      }
    } catch (error) {
      toast.error(t("profile.error.unexpected"));
    } finally {
      setIsSaving(false);
    }
  };

  const resetPasswordForm = () => {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmNewPassword("");
    setShowCurrentPw(false);
    setShowNewPw(false);
    setShowConfirmPw(false);
    setPasswordErrors({});
  };

  const closePasswordModal = () => {
    if (isChangingPassword) return;
    setShowPasswordModal(false);
    resetPasswordForm();
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordErrors({});
    setIsChangingPassword(true);

    try {
      const res = await changePasswordAction({
        currentPassword,
        newPassword,
        confirmPassword: confirmNewPassword,
      });

      if (res.success) {
        toast.success(t("profile.success.passwordChanged"));
        setShowPasswordModal(false);
        resetPasswordForm();
      } else {
        setPasswordErrors(res.errors || {});
        const errorMsg = res.errors
          ? Object.values(res.errors)[0]
          : t("profile.error.passwordFailed");
        toast.error(errorMsg);
      }
    } catch (error) {
      toast.error(t("profile.error.unexpected"));
    } finally {
      setIsChangingPassword(false);
    }
  };

  if (loading) {
    return <ProfileSkeleton label={t("profile.loading")} infoFields={6} withStatsBadge />;
  }

  return (
    <div className="w-full max-w-8xl mx-auto px-4 py-8 font-sans antialiased text-gray-800">
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
      />

      <div className="max-w-8xl mx-auto">
        {/* HEADER */}
        <div className="mb-10">
          <h1 className="text-3xl font-semibold tracking-tight text-emerald-700 font-serif">
            {t("profile.title")}
          </h1>
                  <p className="text-sm text-gray-500 mt-2">
            {t("profile.description")}
          </p>
        </div>

        {/* MAIN GRID */}
        <div className="grid md:grid-cols-3 gap-8 items-start">
          {/* LEFT PROFILE CARD */}
          <div className="space-y-6">
            <div className="bg-white border border-gray-100 rounded-2xl p-8 shadow-[0_8px_32px_0_rgba(0,0,0,0.04)] flex flex-col items-center text-center">
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-6">
                {t("profile.ngoProfile")}
              </p>

              {/* AVATAR CONTAINER */}
              <div className="relative group mb-6">
                <div className="w-40 h-40 rounded-full overflow-hidden ring-4 ring-green-500 shadow-inner bg-gray-100">
                  <img
                    src={image}
                    className="w-full h-full object-cover"
                    alt="profile"
                  />
                </div>

                {isEditing && (
                  <label className="absolute bottom-1 right-1 bg-white border border-gray-100 text-green-700 p-3 rounded-full cursor-pointer shadow-xl hover:scale-105 active:scale-95 transition duration-200 flex items-center justify-center">
                    <Camera size={18} />
                    <input
                      type="file"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        setFile(f);
                        setPreview(URL.createObjectURL(f));
                      }}
                    />
                  </label>
                )}
              </div>

              {/* NAME & EMAIL */}
              <h2 className="text-2xl font-medium text-gray-900 font-serif">
                {user?.organizationName || t("profile.anonymousNgo")}
              </h2>
              <p className="text-sm text-gray-500/90 mt-1.5">{user?.email}</p>

              {/* STATUS BADGE */}
              <span className="mt-4 inline-flex items-center gap-1.5 text-xs bg-green-50 border border-green-100 text-green-800 px-3 py-1 rounded-full font-medium">
                <Circle
                  size={6}
                  className={`fill-green-500 stroke-green-500 ${user?.isVerified ? "" : "animate-pulse"}`}
                />
                {user?.isVerified ? t("profile.verifiedNgo") : t("profile.pendingVerification")}
              </span>

              {/* DYNAMIC EDIT / CANCEL BUTTON */}
              <div className="mt-8 w-full">
                <Button
                  onClick={() => setIsEditing(!isEditing)}
                  disabled={isSaving}
                  variant={isEditing ? "secondary" : "green"}
                  className={`rounded-2xl ${
                    !isEditing ? "bg-green-500 hover:bg-green-400" : ""
                  }`}
                >
                  {isEditing ? t("profile.cancelEditing") : t("profile.editProfile")}
                </Button>
              </div>

              {/* CHANGE PASSWORD TRIGGER BUTTON */}
              <div className="mt-3 w-full">
                <Button
                  onClick={() => setShowPasswordModal(true)}
                  disabled={isSaving}
                  variant="secondary_outline"
                  className="rounded-2xl! flex items-center justify-center gap-2"
                >
                  <Lock size={16} />
                  {t("profile.changePassword")}
                </Button>
              </div>

              {/* DELETE ACCOUNT TRIGGER BUTTON */}
              <div className="mt-3 w-full">
                <Button
                  onClick={() => setShowDeleteModal(true)}
                  disabled={isSaving}
                  variant="secondary"
                  className="rounded-2xl! flex items-center justify-center gap-2 bg-red-50! text-red-700! border-2 border-red-200 hover:bg-red-100!"
                >
                  <Trash2 size={16} />
                  {t("profile.deleteAccount")}
                </Button>
              </div>
            </div>

            {/* LOWER STATS BADGE */}
            <div className="bg-white border border-gray-100 rounded-2xl p-4 flex items-center justify-between shadow-sm">
              <span className="text-sm text-gray-600 font-medium">
                {t("profile.accountStatus")}
              </span>
              <span className="text-xs bg-green-500/10 text-green-800 px-3 py-1 rounded-full font-semibold flex items-center gap-1">
                {t("profile.active")}
              </span>
            </div>
          </div>

          {/* RIGHT CONTENT CARD */}
          <div className="md:col-span-2">
            <div className="bg-white border border-gray-100 rounded-[2.5rem] p-8 md:p-10 shadow-[0_8px_32px_0_rgba(0,0,0,0.03)] min-h-112 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-8 pb-4 border-b border-gray-100">
                  <h3 className="text-xl font-semibold text-green-700 font-serif">
                    {t("profile.organizationInfo")}
                  </h3>
                </div>

                {!isEditing ? (
                  /* VIEW MODE */
                  <div className="space-y-6">
                    <div className="grid sm:grid-cols-2 gap-x-8 gap-y-6">
                      {/* ORGANIZATION NAME */}
                      <div className="flex items-start gap-4 p-2 rounded-xl hover:bg-gray-50/50 transition">
                        <div className="bg-green-50 text-green-700 p-2.5 rounded-xl mt-0.5">
                          <Building2 size={18} />
                        </div>
                        <div>
                          <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 block mb-0.5">
                            {t("profile.organizationName")}
                          </span>
                          <span className="text-base font-medium text-gray-900">
                            {organizationName || "—"}
                          </span>
                        </div>
                      </div>

                      {/* CONTACT PERSON */}
                      <div className="flex items-start gap-4 p-2 rounded-xl hover:bg-gray-50/50 transition">
                        <div className="bg-green-50 text-green-700 p-2.5 rounded-xl mt-0.5">
                          <Building2 size={18} />
                        </div>
                        <div>
                          <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 block mb-0.5">
                            {t("profile.contactPerson")}
                          </span>
                          <span className="text-base font-medium text-gray-900">
                            {contactPerson || "—"}
                          </span>
                        </div>
                      </div>

                      {/* REGISTRATION NUMBER */}
                      <div className="flex items-start gap-4 p-2 rounded-xl hover:bg-gray-50/50 transition">
                        <div className="bg-green-50 text-green-700 p-2.5 rounded-xl mt-0.5">
                          <FileText size={18} />
                        </div>
                        <div>
                          <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 block mb-0.5">
                            {t("profile.registrationNumber")}
                          </span>
                          <span className="text-base font-medium text-gray-800 tracking-wide">
                            {user?.registrationNumber || "—"}
                          </span>
                        </div>
                      </div>

                      {/* YEAR ESTABLISHED */}
                      <div className="flex items-start gap-4 p-2 rounded-xl hover:bg-gray-50/50 transition">
                        <div className="bg-green-50 text-green-700 p-2.5 rounded-xl mt-0.5">
                          <Calendar size={18} />
                        </div>
                        <div>
                          <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 block mb-0.5">
                            {t("profile.yearEstablished")}
                          </span>
                          <span className="text-base font-medium text-gray-800">
                            {user?.yearEstablished || "—"}
                          </span>
                        </div>
                      </div>

                      {/* ADDRESS */}
                      <div className="flex items-start gap-4 p-2 rounded-xl hover:bg-gray-50/50 transition">
                        <div className="bg-green-50 text-green-700 p-2.5 rounded-xl mt-0.5">
                          <MapPin size={18} />
                        </div>
                        <div>
                          <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 block mb-0.5">
                            {t("profile.address")}
                          </span>
                          <span className="text-base font-medium text-gray-800">
                            {address || "—"}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* IMPACT DESCRIPTION */}
                    <div className="mt-4 pt-4 border-t border-gray-100/70">
                      <div className="bg-gray-50/50 border border-gray-100 rounded-2xl p-4">
                        <div className="flex items-center gap-4 mb-2">
                          <div className="bg-white border border-gray-200/60 text-gray-500 p-3 rounded-xl shadow-sm">
                            <FileText size={18} />
                          </div>
                          <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                            {t("profile.impactDescription")}
                          </span>
                        </div>
                        <p className="text-sm text-gray-700 leading-relaxed pl-14">
                          {impactDescription || t("profile.noDescription")}
                        </p>
                      </div>
                    </div>

                    {/* EMAIL ADDRESS */}
                    <div className="mt-4 pt-4 border-t border-gray-100/70">
                      <div className="bg-gray-50/50 border border-gray-100 rounded-2xl p-4 flex items-center justify-between group hover:bg-gray-50 transition">
                        <div className="flex items-center gap-4">
                          <div className="bg-white border border-gray-200/60 text-gray-500 p-3 rounded-xl shadow-sm">
                            <Mail size={18} />
                          </div>
                          <div>
                            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 block mb-0.5">
                              {t("profile.emailAddress")}
                            </span>
                            <span className="text-sm md:text-base font-medium text-gray-900">
                              {user?.email || "—"}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* DOCUMENTS SECTION */}
                    <div className="mt-4 pt-4 border-t border-gray-100/70">
                      <div className="flex items-center gap-4 mb-4">
                        <div className="bg-white border border-gray-200/60 text-gray-500 p-3 rounded-xl shadow-sm">
                          <FileText size={18} />
                        </div>
                        <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                          {t("profile.documents")}
                        </span>
                      </div>
                      <div className="pl-14 grid sm:grid-cols-2 gap-4">
                        {/* Registration Document Card */}
                        <div className="bg-white border border-gray-200 rounded-2xl p-5 hover:border-green-300 hover:shadow-md transition-all duration-300 group">
                          <div className="flex items-start justify-between mb-3">
                            <div className="bg-linear-to-br from-green-50 to-emerald-50 text-green-700 p-3 rounded-xl">
                              <FileText size={20} />
                            </div>
                            {user?.registrationDocPath ? (
                              <span className="text-xs bg-green-100 text-green-800 px-2.5 py-1 rounded-full font-medium">
                                {t("profile.uploaded")}
                              </span>
                            ) : (
                              <span className="text-xs bg-gray-100 text-gray-600 px-2.5 py-1 rounded-full font-medium">
                                {t("profile.pending")}
                              </span>
                            )}
                          </div>
                          <h4 className="text-sm font-semibold text-gray-900 mb-1">
                            {t("profile.registrationDoc")}
                          </h4>
                          <p className="text-xs text-gray-500 mb-4">
                            {t("profile.registrationDocDesc")}
                          </p>
                          {user?.registrationDocPath ? (
                            <div className="flex gap-2">
                              <a
                                href={resolveUploadUrl("documents", user.registrationDocPath)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex-1 text-center text-sm bg-green-700 hover:bg-green-600 text-white py-2.5 rounded-xl font-medium transition-colors flex items-center justify-center gap-2"
                              >
                                <Eye size={14} />
                                {t("profile.view")}
                              </a>
                            </div>
                          ) : (
                            <div className="text-center py-2.5 bg-gray-50 rounded-xl">
                              <span className="text-xs text-gray-500">
                                {t("profile.documentNotUploaded")}
                              </span>
                            </div>
                          )}
                        </div>

                        {/* PAN Card Document Card */}
                        <div className="bg-white border border-gray-200 rounded-2xl p-5 hover:border-green-300 hover:shadow-md transition-all duration-300 group">
                          <div className="flex items-start justify-between mb-3">
                            <div className="bg-linear-to-br from-blue-50 to-indigo-50 text-blue-600 p-3 rounded-xl">
                              <FileText size={20} />
                            </div>
                            {user?.panCardPath ? (
                              <span className="text-xs bg-green-100 text-green-800 px-2.5 py-1 rounded-full font-medium">
                                {t("profile.uploaded")}
                              </span>
                            ) : (
                              <span className="text-xs bg-gray-100 text-gray-600 px-2.5 py-1 rounded-full font-medium">
                                {t("profile.pending")}
                              </span>
                            )}
                          </div>
                          <h4 className="text-sm font-semibold text-gray-900 mb-1">
                            {t("profile.panCard")}
                          </h4>
                          <p className="text-xs text-gray-500 mb-4">
                            {t("profile.panCardDesc")}
                          </p>
                          {user?.panCardPath ? (
                            <div className="flex gap-2">
                              <a
                                href={resolveUploadUrl("documents", user.panCardPath)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex-1 text-center text-sm bg-green-700 hover:bg-green-600 text-white py-2.5 rounded-xl font-medium transition-colors flex items-center justify-center gap-2"
                              >
                                <Eye size={14} />
                                {t("profile.view")}
                              </a>
                            </div>
                          ) : (
                            <div className="text-center py-2.5 bg-gray-50 rounded-xl">
                              <span className="text-xs text-gray-500">
                                {t("profile.documentNotUploaded")}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* EDIT MODE FORM */
                  <form
                    onSubmit={handleUpdate}
                    id="profileForm"
                    className="grid sm:grid-cols-2 gap-6"
                  >
                    {/* ORGANIZATION NAME */}
                    <div>
                      <label className="text-xs uppercase tracking-wider text-gray-500 font-semibold mb-2 block">
                        {t("profile.organizationName")}
                      </label>
                      <div className="relative flex items-center">
                        <div className="absolute left-4 text-gray-500 flex items-center justify-center">
                          <Building2 size={16} />
                        </div>
                        <input
                          type="text"
                          className="w-full bg-white border border-gray-200 text-gray-800 pl-11 pr-4 py-3.5 rounded-2xl text-sm font-medium shadow-sm focus:border-green-500 focus:ring-4 focus:ring-green-500/10 focus:outline-none transition duration-200"
                          value={organizationName}
                          onChange={(e) => setOrganizationName(e.target.value)}
                          placeholder={t("profile.organizationNamePlaceholder")}
                        />
                      </div>
                    </div>

                    {/* CONTACT PERSON */}
                    <div>
                      <label className="text-xs uppercase tracking-wider text-gray-500 font-semibold mb-2 block">
                        {t("profile.contactPerson")}
                      </label>
                      <div className="relative flex items-center">
                        <div className="absolute left-4 text-gray-500 flex items-center justify-center">
                          <Building2 size={16} />
                        </div>
                        <input
                          type="text"
                          className="w-full bg-white border border-gray-200 text-gray-800 pl-11 pr-4 py-3.5 rounded-2xl text-sm font-medium shadow-sm focus:border-green-500 focus:ring-4 focus:ring-green-500/10 focus:outline-none transition duration-200"
                          value={contactPerson}
                          onChange={(e) => setContactPerson(e.target.value)}
                          placeholder={t("profile.contactPersonPlaceholder")}
                        />
                      </div>
                    </div>

                    {/* REGISTRATION NUMBER (LOCKED) */}
                    <div>
                      <label className="text-xs uppercase tracking-wider text-gray-500 font-semibold mb-2 block">
                        {t("profile.registrationNumberLocked")}
                      </label>
                      <div className="relative flex items-center">
                        <div className="absolute left-4 text-gray-500 flex items-center justify-center">
                          <Lock size={16} />
                        </div>
                        <input
                          type="text"
                          disabled
                          className="w-full bg-gray-50 border border-gray-200 text-gray-400/80 pl-11 pr-4 py-3.5 rounded-2xl text-sm font-medium cursor-not-allowed select-none transition"
                          value={user?.registrationNumber || ""}
                        />
                      </div>
                    </div>

                    {/* YEAR ESTABLISHED (LOCKED) */}
                    <div>
                      <label className="text-xs uppercase tracking-wider text-gray-500 font-semibold mb-2 block">
                        {t("profile.yearEstablished")} ({t("profile.locked")})
                      </label>
                      <div className="relative flex items-center">
                        <div className="absolute left-4 text-gray-500 flex items-center justify-center">
                          <Lock size={16} />
                        </div>
                        <input
                          type="text"
                          disabled
                          className="w-full bg-gray-50 border border-gray-200 text-gray-400/80 pl-11 pr-4 py-3.5 rounded-2xl text-sm font-medium cursor-not-allowed select-none transition"
                          value={user?.yearEstablished || ""}
                        />
                      </div>
                    </div>

                    {/* ADDRESS */}
                    <div className="sm:col-span-2">
                      <label className="text-xs uppercase tracking-wider text-gray-500 font-semibold mb-2 block">
                        {t("profile.address")}
                      </label>
                      <div className="relative flex items-center">
                        <div className="absolute left-4 text-gray-500 flex items-center justify-center">
                          <MapPin size={16} />
                        </div>
                        <input
                          type="text"
                          className="w-full bg-white border border-gray-200 text-gray-800 pl-11 pr-4 py-3.5 rounded-2xl text-sm font-medium shadow-sm focus:border-green-500 focus:ring-4 focus:ring-green-500/10 focus:outline-none transition duration-200"
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          placeholder={t("profile.placeholder.address")}
                        />
                      </div>
                    </div>

                    {/* EMAIL ADDRESS (LOCKED) */}
                    <div className="sm:col-span-2">
                      <label className="text-xs uppercase tracking-wider text-gray-500 font-semibold mb-2 block">
                        {t("profile.emailLocked")}
                      </label>
                      <div className="relative flex items-center">
                        <div className="absolute left-4 text-gray-500 flex items-center justify-center">
                          <Lock size={16} />
                        </div>
                        <input
                          type="text"
                          disabled
                          className="w-full bg-gray-50 border border-gray-200 text-gray-400/80 pl-11 pr-4 py-3.5 rounded-2xl text-sm font-medium cursor-not-allowed select-none transition"
                          value={user?.email || ""}
                        />
                      </div>
                    </div>

                    {/* IMPACT DESCRIPTION */}
                    <div className="sm:col-span-2">
                      <label className="text-xs uppercase tracking-wider text-gray-500 font-semibold mb-2 block">
                        {t("profile.impactDescription")}
                      </label>
                      <textarea
                        className="w-full bg-white border border-gray-200 text-gray-800 px-4 py-3.5 rounded-2xl text-sm font-medium shadow-sm focus:border-green-500 focus:ring-4 focus:ring-green-500/10 focus:outline-none transition duration-200 min-h-32 resize-none"
                        value={impactDescription}
                        onChange={(e) => setImpactDescription(e.target.value)}
                        placeholder={t("profile.impactPlaceholder")}
                      />
                    </div>
                  </form>
                )}
              </div>

              {/* ACTION LOWER BAR */}
              <div className="mt-10 border-t border-gray-100 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-2.5 text-xs md:text-sm text-green-800 font-medium bg-green-50/60 border border-green-100/50 px-4 py-2.5 rounded-xl">
                  <CheckCircle2 size={16} className="text-green-700 shrink-0" />
                  {t("profile.availableForClaims")}
                </div>

                {isEditing && (
                  <div className="w-full sm:w-auto">
                    <Button
                      type="submit"
                      form="profileForm"
                      disabled={isSaving}
                      variant="green"
                      className="px-8! py-3.5! rounded-full! text-sm tracking-wide shadow-md shadow-green-600/10 bg-green-500 hover:bg-green-400"
                    >
                      {isSaving ? t("profile.saving") : t("profile.save")}
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* CHANGE PASSWORD MODAL */}
      {showPasswordModal && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="my-auto bg-white w-full max-w-md rounded-2xl shadow-[0_8px_32px_0_rgba(0,0,0,0.12)] overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              
              <h2 className="text-2xl font-semibold tracking-tight text-emerald-700 font-serif">
                {t("profile.passwordModal.title")}
              </h2>
              <button
                onClick={closePasswordModal}
                disabled={isChangingPassword}
                className="group flex h-9 w-9 items-center justify-center rounded-full bg-red-100 transition-colors hover:bg-red-600 disabled:opacity-50"
              >
                <X className="h-5 w-5 text-red-600 transition-colors group-hover:text-white" />
              </button>
            </div>

            <div className="p-6">

            <form
              onSubmit={handleChangePassword}
              className="flex flex-col gap-4"
            >
              <PasswordField
                label={t("profile.passwordModal.currentPassword")}
                value={currentPassword}
                setValue={setCurrentPassword}
                show={showCurrentPw}
                setShow={setShowCurrentPw}
                error={passwordErrors.currentPassword}
              />
              <PasswordField
                label={t("profile.passwordModal.newPassword")}
                value={newPassword}
                setValue={setNewPassword}
                show={showNewPw}
                setShow={setShowNewPw}
                error={passwordErrors.newPassword}
              />
              <PasswordField
                label={t("profile.passwordModal.confirmPassword")}
                value={confirmNewPassword}
                setValue={setConfirmNewPassword}
                show={showConfirmPw}
                setShow={setShowConfirmPw}
                error={passwordErrors.confirmPassword}
              />

              {passwordErrors.root && (
                <p className="text-xs text-red-600 font-medium -mt-1">
                  {passwordErrors.root}
                </p>
              )}

              <div className="flex gap-3 mt-2">
                <Button
                  type="button"
                  onClick={closePasswordModal}
                  disabled={isChangingPassword}
                  variant="secondary"
                  className="rounded-2xl!"
                >
                  {t("profile.passwordModal.cancel")}
                </Button>
                <Button
                  type="submit"
                  disabled={isChangingPassword}
                  variant="green"
                  className="rounded-2xl!"
                >
                  {isChangingPassword ? t("profile.passwordModal.updating") : t("profile.passwordModal.update")}
                </Button>
              </div>
            </form>
            </div>
          </div>
        </div>
      )}

      {/* DELETE ACCOUNT MODAL */}
      {showDeleteModal && (
        <DeleteAccountModal
          onClose={() => setShowDeleteModal(false)}
          onDelete={deleteAccountAction}
          onDeleted={() => {
            toast.success(t("profile.success.accountDeleted"));
            logout();
          }}
        />
      )}
    </div>
  );
}

export default function NGOProfilePage() {
  return (
    <Suspense fallback={<ProfileSkeleton infoFields={6} withStatsBadge />}>
      <NGOProfilePageContent />
    </Suspense>
  );
}

/* ---------- PASSWORDS INPUT INTERNAL FIELD ---------- */

function PasswordField({
  label,
  value,
  setValue,
  show,
  setShow,
  error,
}: {
  label: string;
  value: string;
  setValue: (v: string) => void;
  show: boolean;
  setShow: (v: boolean) => void;
  error?: string;
}) {
  return (
    <div className="flex flex-col">
      <label className="text-xs uppercase tracking-wider text-gray-500 font-semibold mb-2">
        {label}
      </label>
      <div className="relative flex items-center">
        <div className="absolute left-4 text-emerald-500 flex items-center justify-center">
          <Lock size={18} />
        </div>
        <input
          type={show ? "text" : "password"}
          className={`w-full bg-gray-50 border text-gray-700 pl-12 pr-12 py-3.5 rounded-2xl text-sm focus:ring-2 focus:bg-white focus:outline-none transition duration-200 ${
            error
              ? "border-red-300 focus:ring-red-200"
              : "border-gray-200/60 focus:ring-emerald-200"
          }`}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={`Enter ${label.toLowerCase()}`}
        />
        <button
          type="button"
          onClick={() => setShow(!show)}
          className="absolute right-4 text-gray-500 hover:text-gray-600 transition"
        >
          {show ? <Eye size={18} /> : <EyeOff size={18} />}
        </button>
      </div>
      {error && (
        <span className="text-xs text-red-600 font-medium mt-1.5">{error}</span>
      )}
    </div>
  );
}