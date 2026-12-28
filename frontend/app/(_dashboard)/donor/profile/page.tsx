"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Donor, getDonorProfileApi } from "@/app/lib/api/donor.api";
import {
  updateDonorProfileAction,
  changePasswordAction,
  deleteAccountAction,
} from "@/app/lib/actions/donor.actions";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import {
  User,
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
  AtSign,
  Gift,
  Trash2,
} from "lucide-react";
import Button from "@/app/components/ui/button";
import { useLanguage } from "@/app/contexts/LanguageContext";
import "@/app/contexts/translations/profile";
import { IMAGE_WIDTH, resolveUploadUrl } from "@/app/lib/utils/getImageUrl";
import DeleteAccountModal from "@/app/components/ui/DeleteAccountModal";
import ProfileSkeleton from "@/app/components/ui/ProfileSkeleton";
import { useAuth } from "@/app/lib/context/AuthContext";

function ProfilePageContent() {
  const { t } = useLanguage();
  const { logout } = useAuth();
  const searchParams = useSearchParams();
  const [user, setUser] = useState<Donor | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Profile data states
  const [username, setUsername] = useState("");
  const [fullName, setFullName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [address, setAddress] = useState("");
  const [gender, setGender] = useState<"male" | "female" | "other" | "">("");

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
        const res = await getDonorProfileApi();
        const d = res.data;

        setUser(d);
        setUsername(d.username || "");
        setFullName(d.fullName || "");
        setPhoneNumber(d.phoneNumber || "");
        setAddress(d.address || "");
        setGender(d.gender || "");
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
    formData.append("fullName", fullName);
    formData.append("phoneNumber", phoneNumber);
    formData.append("address", address);
    if (gender) formData.append("gender", gender);
    if (file) formData.append("image", file);

    try {
      const res = await updateDonorProfileAction(formData);

      if (res.success) {
        setUser(res.data!.donor);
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
    return <ProfileSkeleton label={t("profile.loading")} infoFields={6} />;
  }

  return (
    <div className="w-full max-w-8xl mx-auto px-4 py-8 font-sans antialiased text-gray-800 ">
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
      />

      <div className="max-w-8xl mx-auto">
        {/* HEADER */}
        <div className="mb-10">
          <h1 className="text-3xl font-semibold tracking-tight text-emerald-700  font-serif">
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
            <div className="relative bg-white  border border-gray-100  rounded-2xl p-8 shadow-[0_8px_32px_0_rgba(0,0,0,0.04)] flex flex-col items-center text-center">
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-500  mb-6">
                {t("profile.donorProfile")}
              </p>

              {/* BACKGROUND IMAGE */}
              <div className="absolute top-0 left-0 right-0 h-32 bg-cover bg-center bg-no-repeat rounded-t-2xl" style={{ backgroundImage: 'url("/profileback.webp")' }}></div>

              {/* FLOATING AVATAR */}
              <div className="relative mb-4">
                <div className="relative w-40 h-40 rounded-full overflow-hidden border-4 border-white bg-gray-100 mx-auto">
                  <img
                    src={image}
                    className="w-full  object-cover"
                    alt="profile"
                  />
                </div>
                {isEditing && (
                  <label className="absolute bottom-1 right-1 bg-white border border-gray-100 text-emerald-700 p-3 rounded-full cursor-pointer shadow-xl hover:scale-105 active:scale-95 transition duration-200 flex items-center justify-center">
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
              <h2 className="text-2xl font-medium text-gray-900  font-serif">
                {user?.fullName || t("profile.anonymous")}
              </h2>
              <p className="text-xs font-medium text-emerald-700  bg-emerald-50  px-2 py-0.5 rounded-md mt-1">
                @{username}
              </p>
              <p className="text-sm text-gray-500/90  mt-1.5 max-w-full [overflow-wrap:anywhere]">{user?.email}</p>

              {/* REWARD POINTS */}
              <div className="mt-4 w-full p-4">
                <div className="flex items-center justify-center gap-2">
                  <Gift className="w-5 h-5 text-amber-700" />
                  <span className="text-sm font-semibold text-amber-800">
                    {t("profile.rewardPoints").replace("{points}", (user?.rewardPoints || 0).toString())}
                  </span>
                </div>
              </div>

              {/* DYNAMIC EDIT / CANCEL BUTTON */}
              <div className="mt-8 w-full">
                <Button
                  onClick={() => setIsEditing(!isEditing)}
                  disabled={isSaving}
                  variant={isEditing ? "secondary" : "green"}
                  className="rounded-2xl! flex items-center justify-center gap-2"
                >
                  {isEditing ? t("profile.cancelEditing") : (
                    <>
                      <Camera size={16} />
                      {t("profile.editProfile")}
                    </>
                  )}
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

          </div>

          {/* RIGHT CONTENT CARD */}
          <div className="md:col-span-2">
            <div className="bg-white  border border-gray-100  rounded-2xl p-5 sm:p-8 shadow-[0_8px_32px_0_rgba(0,0,0,0.03)] min-h-115] flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-8 pb-4 border-b border-gray-100 ">
                  <h3 className="text-xl font-semibold text-emerald-700  font-serif">
                    {t("profile.personalInfo")}
                  </h3>
                </div>

                {!isEditing ? (
                  /* ELEVATED VIEW MODE */
                  <div className="space-y-6">
                    <div className="grid sm:grid-cols-2 gap-x-8 gap-y-6">
                      {/* FULL NAME */}
                      <div className="flex items-start gap-4 p-2 rounded-2xl min-w-0 [overflow-wrap:anywhere] hover:bg-gray-50/50 /50 transition">
                        <div className="bg-emerald-50  text-emerald-700  p-2.5 rounded-2xl mt-0.5">
                          <User size={18} />
                        </div>
                        <div>
                          <span className="text-xs font-semibold uppercase tracking-wider text-gray-500  block mb-0.5">
                            {t("profile.fullName")}
                          </span>
                          <span className="text-base font-medium text-gray-900 ">
                            {fullName || "—"}
                          </span>
                        </div>
                      </div>

                      {/* USERNAME */}
                      <div className="flex items-start gap-4 p-2 rounded-2xl min-w-0 [overflow-wrap:anywhere] hover:bg-gray-50/50 /50 transition">
                        <div className="bg-emerald-50  text-emerald-700  p-2.5 rounded-2xl mt-0.5">
                          <AtSign size={18} />
                        </div>
                        <div>
                          <span className="text-xs font-semibold uppercase tracking-wider text-gray-500  block mb-1">
                            {t("profile.username")}
                          </span>
                          <span className="inline-flex items-center text-sm font-mono font-medium text-emerald-700  bg-emerald-50/60  px-2.5 py-0.5 rounded-md border border-emerald-100/50 /50">
                            @{username || "—"}
                          </span>
                        </div>
                      </div>

                      {/* PHONE NUMBER */}
                      <div className="flex items-start gap-4 p-2 rounded-2xl min-w-0 [overflow-wrap:anywhere] hover:bg-gray-50/50 /50 transition group">
                        <div className="bg-emerald-50  text-emerald-700  p-2.5 rounded-2xl mt-0.5">
                          <Phone size={18} />
                        </div>
                        <div className="flex-1">
                          <span className="text-xs font-semibold uppercase tracking-wider text-gray-500  block mb-0.5">
                            {t("profile.phoneNumber")}
                          </span>
                          <div className="flex items-center justify-between">
                            <span className="text-base font-medium text-gray-800  tracking-wide">
                              {phoneNumber || "—"}
                            </span>
                            {phoneNumber && (
                              <button
                                type="button"
                                onClick={() => {
                                  navigator.clipboard.writeText(phoneNumber);
                                  toast.info(t("profile.copiedPhone"));
                                }}
                                className="text-xs text-emerald-700  opacity-0 group-hover:opacity-100 transition px-2 py-0.5 bg-emerald-50  rounded hover:bg-emerald-100 "
                              >
                                {t("profile.copy")}
                              </button>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* ADDRESS */}
                      <div className="flex items-start gap-4 p-2 rounded-2xl min-w-0 [overflow-wrap:anywhere] hover:bg-gray-50/50 /50 transition">
                        <div className="bg-emerald-50  text-emerald-700  p-2.5 rounded-2xl mt-0.5">
                          <MapPin size={18} />
                        </div>
                        <div>
                          <span className="text-xs font-semibold uppercase tracking-wider text-gray-500  block mb-0.5">
                            {t("profile.address")}
                          </span>
                          <span className="text-base font-medium text-gray-800 ">
                            {address || "—"}
                          </span>
                        </div>
                      </div>

                      {/* GENDER */}
                      <div className="flex items-start gap-4 p-2 rounded-2xl min-w-0 [overflow-wrap:anywhere] hover:bg-gray-50/50 /50 transition">
                        <div className="bg-emerald-50  text-emerald-700  p-2.5 rounded-2xl mt-0.5">
                          <User size={18} />
                        </div>
                        <div>
                          <span className="text-xs font-semibold uppercase tracking-wider text-gray-500  block mb-1">
                            {t("profile.gender")}
                          </span>
                          {gender ? (
                            <span
                              className={`inline-flex items-center text-xs px-2.5 py-0.5 rounded-full font-medium border uppercase tracking-wider ${
                                gender === "male"
                                  ? "bg-blue-50  border-blue-100  text-blue-700 "
                                  : gender === "female"
                                    ? "bg-pink-50  border-pink-100  text-pink-700 "
                                    : "bg-purple-50  border-purple-100  text-purple-700 "
                              }`}
                            >
                              {gender === "male" ? t("profile.gender.male") :
                               gender === "female" ? t("profile.gender.female") :
                               t("profile.gender.other")}
                            </span>
                          ) : (
                            <span className="text-base font-medium text-gray-500 ">
                              —
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* EMAIL ADDRESS */}
                    <div className=" pt-2 ">
                      <div className=" rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 group hover:bg-gray-50  transition">
                        <div className="flex items-center gap-4 min-w-0 [overflow-wrap:anywhere]">
                          <div className="bg-emerald-50 text-green-700  p-3 rounded-2xl ">
                            <Mail size={18} />
                          </div>
                          <div>
                            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500  block mb-0.5">
                             {t("profile.emailAddress")}
                            </span>
                            <span className="text-sm md:text-base font-medium text-emerald-700 ">
                              {user?.email || "—"}
                            </span>
                          </div>
                        </div>
                        {user?.email && (
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard.writeText(user.email);
                              toast.info(t("profile.copiedEmail"));
                            }}
                            className="self-start sm:self-auto shrink-0 text-xs text-gray-600  bg-white  border border-gray-200  px-3 py-1.5 rounded-2xl hover:bg-gray-50  transition"
                          >
                            {t("profile.copyLink")}
                          </button>
                        )}
                      </div>
                    </div>
                                    <div className="flex items-center gap-2.5 text-xs md:text-sm text-emerald-800  font-medium bg-emerald-50/60  border border-emerald-100/50 /50 px-4 py-2.5 rounded-2xl">
                  <CheckCircle2
                    size={16}
                    className="text-emerald-700  shrink-0"
                  />
                  {t("profile.availableForDonations")}
                </div>
                  </div>
                ) : (
                  /* ELEVATED EDIT MODE FORM */
                  <form
                    onSubmit={handleUpdate}
                    id="profileForm"
                    className="grid sm:grid-cols-2 gap-6"
                  >
                    {/* USERNAME (LOCKED) */}
                    <div className="relative group">
                      <label className="text-xs uppercase tracking-wider text-gray-500  font-semibold mb-2 block">
                        Username 
                      </label>
                      <div className="relative flex items-center">
                        <div className="absolute left-4 text-emerald-700  flex items-center justify-center">
                          <Lock size={16} />
                        </div>
                        <input
                          type="text"
                          disabled
                          className="w-full bg-white   text-emerald-700 pl-11 pr-4 py-3.5 rounded-2xl text-sm font-mono cursor-not-allowed select-none transition"
                          value={username ? `@${username}` : ""}
                        />
                      </div>
                    </div>

                    {/* FULL NAME */}
                    <div>
                      <label className="text-xs uppercase tracking-wider text-gray-500  font-semibold mb-2 block">
                        Full Name
                      </label>
                      <div className="relative flex items-center">
                        <div className="absolute left-4 text-gray-500  flex items-center justify-center">
                          <User size={16} />
                        </div>
                        <input
                          type="text"
                          className="w-full bg-white  border border-gray-200  text-gray-800  pl-11 pr-4 py-3.5 rounded-2xl text-sm font-medium focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 focus:outline-none transition duration-200"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder={t("profile.placeholder.fullName")}
                        />
                      </div>
                    </div>

                    {/* PHONE NUMBER */}
                    <div>
                      <label className="text-xs uppercase tracking-wider text-gray-500  font-semibold mb-2 block">
                        Phone Number
                      </label>
                      <div className="relative flex items-center">
                        <div className="absolute left-4 text-gray-500  flex items-center justify-center">
                          <Phone size={16} />
                        </div>
                        <input
                          type="text"
                          className="w-full bg-white  border border-gray-200  text-gray-800  pl-11 pr-4 py-3.5 rounded-2xl text-sm font-medium focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 focus:outline-none transition duration-200"
                          value={phoneNumber}
                          onChange={(e) => setPhoneNumber(e.target.value)}
                          placeholder={t("profile.placeholder.phoneNumber")}
                        />
                      </div>
                    </div>

                    {/* ADDRESS */}
                    <div>
                      <label className="text-xs uppercase tracking-wider text-gray-500  font-semibold mb-2 block">
                        Address
                      </label>
                      <div className="relative flex items-center">
                        <div className="absolute left-4 text-gray-500  flex items-center justify-center">
                          <MapPin size={16} />
                        </div>
                        <input
                          type="text"
                          className="w-full bg-white  border border-gray-200  text-gray-800  pl-11 pr-4 py-3.5 rounded-2xl text-sm font-medium focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 focus:outline-none transition duration-200"
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          placeholder={t("profile.placeholder.address")}
                        />
                      </div>
                    </div>

                    {/* EMAIL ADDRESS (LOCKED) */}
                    <div className="sm:col-span-2">
                      <label className="text-xs uppercase tracking-wider text-gray-500  font-semibold mb-2 block">
                        Email Address 
                      </label>
                      <div className="relative flex items-center">
                        <div className="absolute left-4 text-emerald-700  flex items-center justify-center">
                          <Lock size={16} />
                        </div>
                        <input
                          type="text"
                          disabled
                          className="w-full  bg-white   text-emerald-700 pl-11 pr-4 py-3.5 rounded-2xl text-sm font-medium cursor-not-allowed select-none transition"
                          value={user?.email || ""}
                        />
                      </div>
                    </div>

                    {/* RADIO GENDER INPUTS (WITH ENHANCED CONTAINERS) */}
                    <div className="sm:col-span-2 flex flex-col ">
                      <label className="text-xs text-gray-500  font-semibold tracking-wide mb-3 uppercase">
                        {t("profile.gender")}
                      </label>
                      <div className="grid grid-cols-3 gap-4">
                        {(["male", "female", "other"] as const).map((g) => {
                          const isSelected = gender === g;
                          return (
                            <label
                              key={g}
                              className={`flex items-center gap-3 py-3.5 px-4 rounded-2xl text-xs font-semibold cursor-pointer transition-all border uppercase tracking-wider select-none
                                ${
                                  isSelected
                                    ? "bg-emerald-500/10  border-emerald-500 text-emerald-800  ring-1 ring-emerald-500 dark:ring-emerald-500"
                                    : "bg-white  border-gray-200  text-gray-600  hover:bg-gray-50"
                                }`}
                            >
                              <input
                                type="radio"
                                name="gender"
                                value={g}
                                checked={isSelected}
                                onChange={() => setGender(g)}
                                className="w-4 h-4 text-emerald-700 border-gray-300 dark:border-slate-500 focus:ring-emerald-500 focus:ring-offset-0 cursor-pointer"
                              />
                              {g === "male" ? t("profile.gender.male") :
                               g === "female" ? t("profile.gender.female") :
                               t("profile.gender.other")}
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  </form>
                )}
              </div>

              {/* ACTION LOWER BAR */}
              <div className="mt-6 flex flex-col sm:flex-row ">

                {isEditing && (
                  <div className="w-full sm:w-auto">
                    <Button
                      type="submit"
                      form="profileForm"
                      disabled={isSaving}
                      variant="green"
                      className="px-8! py-3.5! rounded-full! text-sm tracking-wide"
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
          <div className="my-auto bg-white  w-full max-w-md rounded-2xl shadow-[0_8px_32px_0_rgba(0,0,0,0.12)] dark:shadow-[0_8px_32px_0_rgba(0,0,0,0.4)] overflow-hidden">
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
                  className="rounded-2xl"
                >
                  {t("profile.passwordModal.cancel")}
                </Button>
                <Button
                  type="submit"
                  disabled={isChangingPassword}
                  variant="green"
                  className="rounded-2xl"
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

export default function ProfilePage() {
  return (
    <Suspense fallback={<ProfileSkeleton infoFields={6} />}>
      <ProfilePageContent />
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
      <label className="text-xs uppercase tracking-wider text-gray-500  font-semibold mb-2">
        {label}
      </label>
      <div className="relative flex items-center">
        <div className="absolute left-4 text-emerald-700 dark:text-emerald-700 flex items-center justify-center">
          <Lock size={18} />
        </div>
        <input
          type={show ? "text" : "password"}
          className={`w-full bg-gray-50  border text-gray-700  pl-12 pr-12 py-3.5 rounded-2xl text-sm focus:ring-2 focus:bg-white focus:outline-none transition duration-200 ${
            error
              ? "border-red-300 dark:border-red-700 "
              : "border-gray-200/60  focus:ring-emerald-600 "
          }`}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={`Enter ${label.toLowerCase()}`}
        />
        <button
          type="button"
          onClick={() => setShow(!show)}
          className="absolute right-4 text-gray-500  hover:text-emerald-700 dark:hover:text-emerald-600 transition"
        >
          {show ? <Eye size={18} /> : <EyeOff size={18} />}
        </button>
      </div>
      {error && (
        <span className="text-xs text-red-600 dark:text-red-400 font-medium mt-1.5">{error}</span>
      )}
    </div>
  );
}
