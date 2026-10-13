"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState, useCallback } from "react";
import {
  LayoutDashboard,
  Users,
  HeartHandshake,
  LogOut,
  X,
  Menu,
  ShieldCheck,
  Gift,
  Package,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { getDonorByIdApi } from "@/app/lib/api/admin.api";
import { getCookie } from "@/app/lib/cookies";
import { useAuth } from "@/app/lib/context/AuthContext";
import { resolveUploadUrl } from "@/app/lib/utils/getImageUrl";

type UserProfile = {
  fullName?: string;
  email?: string;
  profileImage?: string;
};

const AdminSidebar = () => {
  const pathname = usePathname();
  const { logout } = useAuth();

  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [user, setUser] = useState<UserProfile | null>(null);

  const [anyDropdownOpen, setAnyDropdownOpen] = useState(false);
  const [imageTimestamp, setImageTimestamp] = useState(Date.now());

  const fetchUser = useCallback(async () => {
    const userId = getCookie("userId");
    if (!userId) return;

    try {
      const res = await getDonorByIdApi(userId);
      setUser(res.data);
    } catch (err) {
      console.log("Failed to load user in sidebar", err);
    }
  }, []);

  /*
   * Tell the parent layout when sidebar width changes.
   */
  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent("sidebarCollapsed", {
        detail: collapsed,
      })
    );
  }, [collapsed]);

  /*
   * Load profile.
   */
  useEffect(() => {
    fetchUser();

    const handleProfileUpdate = () => {
      fetchUser();
      setImageTimestamp(Date.now());
    };

    window.addEventListener("profile-updated", handleProfileUpdate);

    return () => {
      window.removeEventListener("profile-updated", handleProfileUpdate);
    };
  }, [fetchUser]);

  const navLinks = [
    {
      name: "Dashboard",
      path: "/admin",
      icon: LayoutDashboard,
    },
    {
      name: "Donors",
      path: "/admin/donors",
      icon: Users,
    },
    {
      name: "NGOs",
      path: "/admin/ngos",
      icon: HeartHandshake,
    },
    {
      name: "Donations",
      path: "/admin/donations",
      icon: Package,
    },
    {
      name: "Rewards",
      path: "/admin/rewards",
      icon: Gift,
    },
  ];

  const isActive = (path: string) => {
    if (path.includes('#')) {
      // For hash links, never highlight by default since they all point to same path
      return false;
    }
    if (path.includes('?')) {
      const [basePath, queryString] = path.split('?');
      const currentQuery = pathname.includes('?') ? pathname.split('?')[1] : '';
      return pathname.startsWith(basePath) && currentQuery === queryString;
    }
    return pathname === path;
  };

  const handleLogout = () => {
    logout();
  };

  const handleCollapse = () => {
    /*
     * Close dropdowns when collapsing.
     * This prevents content from trying to animate
     * while the sidebar itself is shrinking.
     */
    if (!collapsed) {
      setAnyDropdownOpen(false);
    }

    setCollapsed((prev) => !prev);
  };

  const image = user?.profileImage
    ? `${resolveUploadUrl("profile", user.profileImage)}?t=${imageTimestamp}`
    : "/default.png";

  return (
    <>
      {/* =========================================================
          MOBILE OVERLAY
      ========================================================= */}
      <div
        className={`
          fixed inset-0
          bg-slate-900/40
          md:hidden
          z-40
          transition-opacity
          duration-300
          ease-out
          ${
            open
              ? "opacity-100 pointer-events-auto"
              : "opacity-0 pointer-events-none"
          }
        `}
        onClick={() => setOpen(false)}
      />

      {/* =========================================================
          SIDEBAR
      ========================================================= */}
      <aside
        className={`
          fixed
          left-0
          top-16
          h-[calc(100vh-4rem)]
          z-50

          bg-white
          border-r
          border-gray-200/70
          shadow-lg

          flex
          flex-col

          overflow-hidden

          transition-[width,transform]
          duration-300
          ease-[cubic-bezier(0.4,0,0.2,1)]

          ${
            collapsed
              ? "w-16"
              : "w-64"
          }

          ${
            open
              ? "translate-x-0"
              : "-translate-x-full md:translate-x-0"
          }
        `}
      >
        {/* =======================================================
            HEADER
        ======================================================= */}
        <div className="shrink-0 px-3 py-3 border-b border-gray-200/70">

          {/* MOBILE CLOSE */}
          <div className="md:hidden flex justify-end mb-3">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="
                flex
                items-center
                justify-center
                w-9
                h-9
                rounded-full
                bg-gray-100
                hover:bg-gray-200
                active:bg-gray-300
                transition-colors
                duration-200
              "
            >
              <X size={18} className="text-gray-700" />
            </button>
          </div>

          {/* PROFILE DISPLAY (not clickable) */}
          <div
            className={`
              flex
              items-center
              transition-colors
              duration-200
              ${
                collapsed
                  ? "justify-center"
                  : "gap-3"
              }
            `}
          >
            {/* PROFILE IMAGE */}
            <div
              className="
                relative
                w-9
                h-9
                shrink-0
                overflow-hidden
                rounded-full
                bg-gradient-to-br
                from-emerald-100
                to-emerald-200
                ring-2
                ring-emerald-500/20
                transition-colors
                duration-200
              "
            >
              {image && image !== "/default.png" ? (
                <Image
                  src={image}
                  alt="Profile"
                  fill
                  sizes="32px"
                  className="object-cover"
                  unoptimized
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center">
                  <ShieldCheck size={16} className="text-emerald-600" />
                </div>
              )}
            </div>

            {/* PROFILE TEXT */}
            <div
              className={`
                min-w-0
                overflow-hidden
                transition-[width,opacity]
                duration-300
                ease-out

                ${
                  collapsed
                    ? "w-0 opacity-0"
                    : "w-auto opacity-100"
                }
              `}
            >
              <p className="font-semibold text-[13px]text-gray-800 truncate whitespace-nowrap">
                {user?.fullName || "Admin"}
              </p>

              <p className="text-[11px] font-medium text-gray-500 truncate whitespace-nowrap">
                {user?.email || ""}
              </p>
            </div>
          </div>
        </div>

        {/* =======================================================
            NAVIGATION
        ======================================================= */}
        <nav
          className="
            flex-1
            min-h-0
            overflow-y-auto
            overflow-x-hidden
            px-2
            py-4
            space-y-1.5
          "
        >
          {/* =====================================================
              MAIN LINKS
          ===================================================== */}
          {navLinks.map(({ name, path, icon: Icon }) => {
            const active = isActive(path);

            return (
              <Link
                key={path}
                href={path}
                onClick={() => {
                  setOpen(false);
                  setAnyDropdownOpen(false);
                }}
                title={collapsed ? name : undefined}
                className={`
                  group
                  flex
                  items-center
                  h-10
                  rounded-xl
                  overflow-hidden

                  transition-colors
                  duration-200

                  ${
                    collapsed
                      ? "justify-center px-2"
                      : "px-3 gap-3"
                  }

                  ${
                    active
                      ? `
                        bg-gradient-to-r
                        from-emerald-500
                        to-emerald-600
                        text-white
                        shadow-md
                        shadow-emerald-500/20
                      `
                      : `
                        text-gray-600
                        hover:bg-gray-100
                        active:bg-gray-200
                        hover:text-gray-900
                      `
                  }
                `}
              >
                <Icon
                  size={collapsed ? 18 : 16}
                  className={`
                    shrink-0
                    transition-colors
                    duration-200
                    ${
                      active
                        ? "text-white"
                        : "text-gray-500 group-hover:text-gray-700"
                    }
                  `}
                />

                <span
                  className={`
                    text-sm
                    whitespace-nowrap
                    overflow-hidden
                    transition-[width,opacity]
                    duration-300
                    ease-out

                    ${
                      collapsed
                        ? "w-0 opacity-0"
                        : "w-auto opacity-100"
                    }
                  `}
                >
                  {name}
                </span>
              </Link>
            );
          })}

          {/* =====================================================
              LOGOUT
          ===================================================== */}
          <div className="pt-1">
            <button
              onClick={handleLogout}
              title={collapsed ? "Logout" : undefined}
              className={`
                group
                flex
                items-center
                h-10
                w-full
                rounded-xl
                overflow-hidden

                transition-colors
                duration-200

                ${
                  collapsed
                    ? "justify-center px-2"
                    : "px-3 gap-3"
                }

                text-red-600
                hover:bg-red-50
                active:bg-red-100
                hover:text-red-700
              `}
            >
              <LogOut
                size={collapsed ? 18 : 16}
                className="text-red-500 shrink-0 transition-colors duration-200"
              />

              <span
                className={`
                  text-sm
                  whitespace-nowrap
                  overflow-hidden
                  transition-[width,opacity]
                  duration-300
                  ease-out

                  ${
                    collapsed
                      ? "w-0 opacity-0"
                      : "w-auto opacity-100"
                  }
                `}
              >
                Logout
              </span>
            </button>
          </div>
        </nav>
      </aside>

      {/* =========================================================
          MOBILE MENU BUTTON
      ========================================================= */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="
          fixed
          top-20
          left-4
          z-30
          md:hidden

          flex
          items-center
          justify-center
          w-10
          h-10

          bg-white
          rounded-full
          shadow-md
          border
          border-gray-200

          hover:bg-gray-50
          active:bg-gray-100

          transition-colors
          duration-200
        "
      >
        <Menu size={20} className="text-gray-700" />
      </button>

      {/* =========================================================
          DESKTOP COLLAPSE BUTTON
      ========================================================= */}
      <button
        type="button"
        onClick={handleCollapse}
        aria-label={
          collapsed
            ? "Expand sidebar"
            : "Collapse sidebar"
        }
        className={`
          hidden
          md:flex

          fixed
          top-[4.5rem]
          z-[60]

          items-center
          justify-center

          w-6
          h-6

          rounded-full

          bg-gradient-to-r
          from-emerald-500
          to-emerald-600

          shadow-lg
          shadow-emerald-500/20

          hover:shadow-xl

          transition-[left,box-shadow]
          duration-300
          ease-out

          ${
            collapsed
              ? "left-[3.15rem]"
              : "left-[15.15rem]"
          }
        `}
      >
        {collapsed ? (
          <ChevronRight
            size={19}
            className="text-white transition-transform duration-200"
          />
        ) : (
          <ChevronLeft
            size={19}
            className="text-white transition-transform duration-200"
          />
        )}
      </button>
    </>
  );
};

export default AdminSidebar;
