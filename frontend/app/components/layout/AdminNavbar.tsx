"use client";

import Link from "next/link";
import Image from "next/image";
import { LogOut, ShieldCheck, Menu } from "lucide-react";
import { getDonorByIdApi } from "@/app/lib/api/admin.api";
import { useEffect, useState } from "react";
import ThemeToggle from "@/app/components/ui/ThemeToggle";
import { useAuth } from "@/app/lib/context/AuthContext";
import { getCookie } from "@/app/lib/cookies";
import { IMAGE_WIDTH, resolveUploadUrl } from "@/app/lib/utils/getImageUrl";

type User = {
  fullName?: string;
  email?: string;
  profileImage?: string;
  role?: string;
};

const AdminNavbar = () => {
  const { logout } = useAuth();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const userId = getCookie("userId");
        if (!userId) return;
        
        const res = await getDonorByIdApi(userId);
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
            <Link href="/admin" className="flex items-center">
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
            <ThemeToggle />

            {/* Logout */}
            <button
              onClick={logout}
              className="p-2 rounded-full hover:bg-gray-100 transition-colors"
              title="Logout"
            >
              <LogOut size={20} className="text-gray-600" />
            </button>

            {/* User Profile Display (not clickable) */}
            <div className="flex items-center gap-3 pl-4">
              <div className="text-right hidden sm:block">
                <p className="font-semibold text-sm text-gray-800">
                  {user?.fullName || "Admin"}
                </p>
                <p className="text-xs text-gray-500">{user?.role || "Admin"}</p>
              </div>
              <div className="relative w-10 h-10 rounded-full overflow-hidden bg-gradient-to-br from-emerald-100 to-emerald-200 ring-2 ring-emerald-500/20">
                {image && image !== "/default.png" ? (
                  <Image
                    src={image}
                    alt="profile"
                    fill
                    sizes="40px"
                    className="object-cover"
                    unoptimized
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <ShieldCheck size={20} className="text-emerald-700" />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>
    </>
  );
};

export default AdminNavbar;
