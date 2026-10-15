"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState, useCallback } from "react";
import {
  Home,
  User,
  History,
  LogOut,
  X,
  HeartHandshake,
  Gift,
  Info,
  Menu,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  FileText,
  Mail,
  Settings,
  Lock,
  MessageCircle,
} from "lucide-react";

import { getDonorProfileApi } from "@/app/lib/api/donor.api";
import { useAuth } from "@/app/lib/context/AuthContext";
import { useChat } from "@/app/lib/context/ChatContext";
import { useLanguage } from "@/app/contexts/LanguageContext";
import { resolveUploadUrl } from "@/app/lib/utils/getImageUrl";

type UserProfile = {
  fullName?: string;
  email?: string;
  profileImage?: string;
};

const DonorSidebar = () => {
  const pathname = usePathname();
  const { logout } = useAuth();
  const { t } = useLanguage();
  const { unreadTotal } = useChat();

  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [user, setUser] = useState<UserProfile | null>(null);

  const [supportOpen, setSupportOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [anyDropdownOpen, setAnyDropdownOpen] = useState(false);
  const [imageTimestamp, setImageTimestamp] = useState(Date.now());

  const fetchUser = useCallback(async () => {
    try {
      const res = await getDonorProfileApi();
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

  const navLinks: {
    name: string;
    path: string;
    icon: typeof Home;
    badge?: number;
  }[] = [
    {
      name: t("sidebar.donor.home"),
      path: "/donor",
      icon: Home,
    },
    {
      name: t("sidebar.donor.createDonation"),
      path: "/donor/create-donation",
      icon: HeartHandshake,
    },
    {
      name: t("sidebar.donor.donationHistory"),
      path: "/donor/history",
      icon: History,
    },
    {
      name: t("sidebar.donor.rewards"),
      path: "/donor/rewards",
      icon: Gift,
    },
    {
      name: t("sidebar.donor.messages"),
      path: "/donor/messages",
      icon: MessageCircle,
      badge: unreadTotal,
    },
  ];

  const supportLinks = [
    {
      name: t("sidebar.donor.aboutUs"),
      path: "/donor/about#about",
      icon: Info,
    },
    {
      name: t("sidebar.donor.whatToDonate"),
      path: "/donor/about#whatToDonate",
      icon: Gift,
    },
    {
      name: t("sidebar.donor.privacyPolicy"),
      path: "/donor/about#privacy",
      icon: Info,
    },
    {
      name: t("sidebar.donor.termsConditions"),
      path: "/donor/about#terms",
      icon: FileText,
    },
    {
      name: t("sidebar.donor.contactSupport"),
      path: "/donor/about#support",
      icon: Mail,
    },
  ];

  const settingsLinks = [
    {
      name: t("sidebar.donor.editProfile"),
      path: "/donor/profile?tab=edit",
      icon: User,
    },
    {
      name: t("sidebar.donor.changePassword"),
      path: "/donor/profile?tab=password",
      icon: Lock,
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

  const isSettingsSubLinkActive = () => {
    return pathname.includes("/donor/profile");
  };

  const isSupportSubLinkActive = () => {
    return pathname.includes("/donor/about");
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
      setSupportOpen(false);
      setSettingsOpen(false);
      setAnyDropdownOpen(false);
    }

    setCollapsed((prev) => !prev);
  };

  const handleSupportToggle = () => {
    setSupportOpen((prev) => {
      const newState = !prev;
      setSettingsOpen(false);
      setAnyDropdownOpen(newState);
      return newState;
    });
  };

  const handleSettingsToggle = () => {
    setSettingsOpen((prev) => {
      const newState = !prev;
      setSupportOpen(false);
      setAnyDropdownOpen(newState);
      return newState;
    });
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

          {/* PROFILE */}
          <Link
            href="/donor/profile"
            onClick={() => setOpen(false)}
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
                hover:ring-emerald-500/40
                transition-colors
                duration-200
              "
            >
              <Image
                src={image}
                alt="Profile"
                fill
                sizes="32px"
                className="object-cover"
                unoptimized
              />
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
              <p className="font-semibold text-[13px] text-gray-800 truncate whitespace-nowrap">
                {user?.fullName || "Loading..."}
              </p>

              <p className="text-[11px] font-medium text-gray-500 truncate whitespace-nowrap">
                {user?.email || ""}
              </p>
            </div>
          </Link>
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
          {navLinks.map(({ name, path, icon: Icon, badge }) => {
            const active =
              isActive(path) &&
              !isSettingsSubLinkActive() &&
              !isSupportSubLinkActive();

            return (
              <Link
                key={path}
                href={path}
                onClick={() => {
                  setOpen(false);
                  setSupportOpen(false);
                  setSettingsOpen(false);
                  setAnyDropdownOpen(false);
                }}
                title={collapsed ? name : undefined}
                className={`
                  group
                  relative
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

                {/* Unread badge: pill when expanded, corner dot when collapsed */}
                {!!badge && badge > 0 && (
                  <span
                    aria-label={`${badge} unread`}
                    className={`
                      shrink-0
                      flex
                      items-center
                      justify-center
                      rounded-full
                      font-semibold
                      leading-none
                      ${
                        collapsed
                          ? "absolute top-1 right-1 min-w-4 h-4 px-1 text-[9px]"
                          : "ml-auto min-w-5 h-5 px-1.5 text-[10px]"
                      }
                      ${
                        active
                          ? "bg-white text-emerald-700"
                          : "bg-emerald-600 text-white"
                      }
                    `}
                  >
                    {badge > 99 ? "99+" : badge}
                  </span>
                )}
              </Link>
            );
          })}

          {/* =====================================================
              ABOUT & SUPPORT
          ===================================================== */}
          <div className="pt-1">
            <button
              type="button"
              onClick={handleSupportToggle}
              title={collapsed ? t("sidebar.donor.aboutSupport") : undefined}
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
                    : "justify-between px-3"
                }

                text-gray-600
                hover:bg-gray-100
                active:bg-gray-200
                hover:text-gray-900
              `}
            >
              <div
                className={`
                  flex
                  items-center
                  ${
                    collapsed
                      ? "justify-center"
                      : "gap-3"
                  }
                `}
              >
                <Info
                  size={collapsed ? 18 : 16}
                  className="text-gray-500 shrink-0 transition-colors duration-200"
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
                  {t("sidebar.donor.aboutSupport")}
                </span>
              </div>

              {!collapsed && (
                <span className="shrink-0">
                  {supportOpen ? (
                    <ChevronUp
                      size={14}
                      className="text-gray-400 transition-colors duration-200"
                    />
                  ) : (
                    <ChevronDown
                      size={14}
                      className="text-gray-400 transition-colors duration-200"
                    />
                  )}
                </span>
              )}
            </button>

            {/* SUPPORT SUBMENU */}
            <div
              className={`
                overflow-hidden
                transition-[max-height,opacity]
                duration-300
                ease-out

                ${
                  (supportOpen || isSupportSubLinkActive()) && !collapsed
                    ? "max-h-96 opacity-100"
                    : "max-h-0 opacity-0"
                }
              `}
            >
              <div className="ml-6 mt-1 space-y-1">
                {supportLinks.map(({ name, path }) => {
                  const active = isActive(path);

                  return (
                    <Link
                      key={path}
                      href={path}
                      onClick={() => {
                        setOpen(false);
                      }}
                      className={`
                        flex
                        items-center
                        h-8
                        px-3
                        rounded-lg
                        text-xs
                        font-medium
                        whitespace-nowrap

                        transition-colors
                        duration-200

                        ${
                          active
                            ? `
                              bg-gradient-to-r
                              from-emerald-500
                              to-emerald-600
                              text-white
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
                      {name}
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>

          {/* =====================================================
              SETTINGS
          ===================================================== */}
          <div className="pt-1">
            <button
              type="button"
              onClick={handleSettingsToggle}
              title={collapsed ? t("sidebar.donor.profileSettings") : undefined}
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
                    : "justify-between px-3"
                }

                text-gray-600
                hover:bg-gray-100
                active:bg-gray-200
                hover:text-gray-900
              `}
            >
              <div
                className={`
                  flex
                  items-center
                  ${
                    collapsed
                      ? "justify-center"
                      : "gap-3"
                  }
                `}
              >
                <Settings
                  size={collapsed ? 18 : 16}
                  className="text-gray-500 shrink-0 transition-colors duration-200"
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
                  {t("sidebar.donor.profileSettings")}
                </span>
              </div>

              {!collapsed && (
                <span className="shrink-0">
                  {settingsOpen ? (
                    <ChevronUp
                      size={14}
                      className="text-gray-400 transition-colors duration-200"
                    />
                  ) : (
                    <ChevronDown
                      size={14}
                      className="text-gray-400 transition-colors duration-200"
                    />
                  )}
                </span>
              )}
            </button>

            {/* SETTINGS SUBMENU */}
            <div
              className={`
                overflow-hidden
                transition-[max-height,opacity]
                duration-300
                ease-out

                ${
                  (settingsOpen || isSettingsSubLinkActive()) && !collapsed
                    ? "max-h-40 opacity-100"
                    : "max-h-0 opacity-0"
                }
              `}
            >
              <div className="ml-6 mt-1 space-y-1">
                {settingsLinks.map(({ name, path }) => {
                  const active = isActive(path);

                  return (
                    <Link
                      key={path}
                      href={path}
                      onClick={() => {
                        setOpen(false);
                      }}
                      className={`
                        flex
                        items-center
                        h-8
                        px-3
                        rounded-lg
                        text-xs
                        font-medium
                        whitespace-nowrap

                        transition-colors
                        duration-200

                        ${
                          active
                            ? `
                              bg-gradient-to-r
                              from-emerald-500
                              to-emerald-600
                              text-white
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
                      {name}
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>

          {/* =====================================================
              LOGOUT
          ===================================================== */}
          <div className="pt-1">
            <button
              type="button"
              onClick={handleLogout}
              title={collapsed ? t("sidebar.donor.logout") : undefined}
              className={`
                group
                flex
                items-center
                h-10
                w-full
                rounded-xl
                overflow-hidden

                text-red-600
                hover:bg-red-50
                active:bg-red-100
                hover:text-red-700

                transition-colors
                duration-200

                ${
                  collapsed
                    ? "justify-center px-2"
                    : "px-3 gap-3"
                }
              `}
            >
              <LogOut
                size={collapsed ? 18 : 16}
                className="shrink-0 transition-colors duration-200"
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
                {t("sidebar.donor.logout")}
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
          md:hidden
          z-30

          flex
          items-center
          justify-center

          w-10
          h-10
          rounded-full

          bg-gradient-to-br
          from-gray-100
          to-gray-200

          shadow-sm

          hover:shadow-md
          active:shadow-sm

          transition-shadow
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

export default DonorSidebar;