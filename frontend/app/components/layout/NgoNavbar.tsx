"use client";

import Link from "next/link";
import Image from "next/image";
import { Settings, Lock, User, Info, LogOut, Menu } from "lucide-react";
import { getNgoProfileApi } from "@/app/lib/api/ngo.api";
import { useEffect, useState, useRef } from "react";
import { useAuth } from "@/app/lib/context/AuthContext";
import { useLanguage } from "@/app/contexts/LanguageContext";
import "@/app/contexts/translations/common";
import LanguageToggle from "@/app/components/ui/LanguageToggle";
import ThemeToggle from "@/app/components/ui/ThemeToggle";
import { IMAGE_WIDTH, resolveUploadUrl } from "@/app/lib/utils/getImageUrl";

type User = {
  organizationName?: string;
  email?: string;
  profileImage?: string;
  role?: string;
};

const NgoNavbar = () => {
  const { logout } = useAuth();
  const { t } = useLanguage();
  const [user, setUser] = useState<User | null>(null);
  const [settingsDropdownOpen, setSettingsDropdownOpen] = useState(false);
  const settingsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await getNgoProfileApi();
        setUser(res.data);
      } catch (err) {
        console.log("Failed to load user in navbar", err);
      }
    };

    fetchUser();

    const handleProfileUpdate = () => fetchUser();
    window.addEventListener("profile-updated", handleProfileUpdate);

    return () => {
      window.removeEventListener("profile-updated", handleProfileUpdate);
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (settingsRef.current && !settingsRef.current.contains(event.target as Node)) {
        setSettingsDropdownOpen(false);
      }
    };

    if (settingsDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [settingsDropdownOpen]);

  const image = user?.profileImage
    ? resolveUploadUrl("profile", user.profileImage, IMAGE_WIDTH.avatar)
    : "/default.png";

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 bg-white">
        <div className="flex items-center justify-between gap-2 px-3 sm:px-6 lg:pl-4 lg:pr-12 py-3">
          <div className="flex items-center gap-1 sm:gap-2 min-w-0">
            {/* Sidebar menu (the sidebar is a drawer below lg) */}
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event("sidebar:open"))}
              aria-label="Open menu"
              className="lg:hidden flex items-center justify-center w-10 h-10 -ml-1 rounded-xl text-gray-700 hover:bg-gray-100 active:bg-gray-200 transition-colors"
            >
              <Menu size={22} />
            </button>

            {/* Logo */}
            <Link href="/ngo" className="flex items-center">
              <Image
                src="/sahayog4.png"
                alt="Sahayog Logo"
                width={128}
                height={28}
                loading="eager"
                className="h-auto w-24 sm:w-32 dark:brightness-[1.8]"
              />
            </Link>
          </div>

          {/* Right side - Profile and actions */}
          <div className="flex items-center gap-1.5 sm:gap-[15px] shrink-0">
            <LanguageToggle />
            {/* Phones have no room for it here, so it is in the settings menu */}
            <div className="hidden sm:block">
              <ThemeToggle />
            </div>

            {/* Settings */}
            <div className="relative" ref={settingsRef}>
              <button
                onClick={() => setSettingsDropdownOpen(!settingsDropdownOpen)}
                className="p-2 rounded-full hover:bg-gray-100 transition-colors"
              >
                <Settings size={20} className="text-gray-600" />
              </button>

              {settingsDropdownOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-200 py-2 z-50">
                  <Link
                    href="/ngo/profile?tab=password"
                    className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                    onClick={() => setSettingsDropdownOpen(false)}
                  >
                    <Lock size={16} className="text-gray-500" />
                    {t("navbar.changePassword")}
                  </Link>
                  <Link
                    href="/ngo/profile?tab=edit"
                    className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                    onClick={() => setSettingsDropdownOpen(false)}
                  >
                    <User size={16} className="text-gray-500" />
                    {t("navbar.editProfile")}
                  </Link>
                  <Link
                    href="/ngo/about"
                    className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                    onClick={() => setSettingsDropdownOpen(false)}
                  >
                    <Info size={16} className="text-gray-500" />
                    {t("navbar.about")}
                  </Link>
                  <div className="sm:hidden">
                    <ThemeToggle label={t("navbar.theme")} />
                  </div>
                  <button
                    onClick={() => {
                      logout();
                      setSettingsDropdownOpen(false);
                    }}
                    className="flex items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors w-full"
                  >
                    <LogOut size={16} className="text-red-600" />
                    {t("navbar.logout")}
                  </button>
                </div>
              )}
            </div>

            {/* User Profile */}
            <Link href="/ngo/profile" className="flex items-center gap-3 pl-4 cursor-pointer">
              <div className="text-right hidden sm:block">
                <p className="font-semibold text-sm text-gray-800">
                  {user?.organizationName || "Loading..."}
                </p>
                <p className="text-xs text-gray-500">{user?.role || "NGO"}</p>
              </div>
              <div className="relative w-10 h-10 rounded-full overflow-hidden bg-gradient-to-br from-emerald-100 to-emerald-200 ring-2 ring-emerald-500/20">
                <Image
                  src={image}
                  alt="profile"
                  fill
                  sizes="40px"
                  className="object-cover"
                  unoptimized
                />
              </div>
            </Link>
          </div>
        </div>
      </header>
    </>
  );
};

export default NgoNavbar;
