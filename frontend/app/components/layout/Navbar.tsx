"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Menu, X, Globe } from "lucide-react";
import englishFlag from "@/app/assets/english.png";
import nepalFlag from "@/app/assets/nepali.png";
import ButtonLink from "../ui/ButtonLink";
import TextLink from "../ui/textLink";
import { useLanguage } from "../../contexts/LanguageContext";
import "@/app/contexts/translations/common";

const Navbar = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { language, setLanguage, t } = useLanguage();

  const [showNavbar, setShowNavbar] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);

  const lastScrollY = useRef(0);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleSmoothScroll = (e: React.MouseEvent<HTMLAnchorElement>, anchor: string) => {
    e.preventDefault();

    // If we're not on the landing page, navigate to it with the anchor
    if (pathname !== "/") {
      router.push(`/#${anchor}`);
      return;
    }

    // If we're on the landing page, scroll to the anchor
    const element = document.getElementById(anchor);
    if (element) {
      const offset = 96; // Adjust based on navbar height
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth"
      });
    }
  };

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      if (currentScrollY < 50) {
        setShowNavbar(true);
        return;
      }

      if (currentScrollY < lastScrollY.current) {
        setShowNavbar(true);
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
      }

      if (currentScrollY > lastScrollY.current) {
        if (timeoutRef.current) clearTimeout(timeoutRef.current);

        timeoutRef.current = setTimeout(() => {
          setShowNavbar(false);
        }, 500);
      }

      lastScrollY.current = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { name: t("nav.home"), path: "/", anchor: "home" },
    { name: t("nav.about"), path: "/", anchor: "about" },
    { name: t("nav.howItWorks"), path: "/", anchor: "how-it-works" },
    { name: t("nav.whatToDonate"), path: "/", anchor: "impact" },
  ];

  return (
    <header
      className={`fixed top-3 left-1/2 -translate-x-1/2 z-50
      w-[92%] md:w-[70%]
      bg-white/90 backdrop-blur-md
      border border-gray-200 shadow-lg
      rounded-3xl px-4 md:px-8 py-3
      transition-all duration-500 ease-in-out
      ${
        showNavbar
          ? "opacity-100 translate-y-0"
          : "opacity-0 -translate-y-6 pointer-events-none"
      }`}
    >
      <div className="flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center">
          <Image
            src="/sahayog4.png"
            alt="Sahayog Logo"
            width={128}
            height={28}
            loading="eager"
            className="h-auto w-32"
          />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-6 text-sm">
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.anchor ? `#${link.anchor}` : link.path}
              onClick={(e) => link.anchor && handleSmoothScroll(e, link.anchor)}
              className="text-gray-700 hover:text-emerald-500 transition-colors font-medium"
            >
              {link.name}
            </a>
          ))}
        </nav>

        {/* Buttons (desktop) */}
        <div className="hidden md:flex items-center gap-3">
          {/* Language Selector */}
          <div className="relative">
            <button
              onClick={() => setLangDropdownOpen(!langDropdownOpen)}
              className="flex items-center gap-2 px-3 py-2 rounded-full font-medium transition text-gray-700 hover:text-emerald-500 border border-gray-200 hover:border-emerald-300"
            >
              <Globe className="h-4 w-4" />
              <Image
                src={language === "en" ? englishFlag : nepalFlag}
                alt={language === "en" ? "English" : "Nepali"}
                width={18}
                height={8}
                className="rounded-sm object-cover"
              />
            </button>

            {langDropdownOpen && (
              <div className="absolute right-0 mt-2 w-40 bg-white rounded-xl shadow-lg border border-gray-200 py-2 z-50">
                <button
                  onClick={() => {
                    setLanguage("en");
                    setLangDropdownOpen(false);
                  }}
                  className={`w-full text-left px-4 py-2 text-sm transition flex items-center gap-2 ${
                    language === "en" ? "bg-emerald-50 text-emerald-700" : "text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  <Image
                    src={englishFlag}
                    alt="English"
                    width={18}
                    height={8}
                    className="rounded-sm object-cover"
                  />
                  {t("nav.english")}
                </button>
                <button
                  onClick={() => {
                    setLanguage("ne");
                    setLangDropdownOpen(false);
                  }}
                  className={`w-full text-left px-4 py-2 text-sm transition flex items-center gap-2 ${
                    language === "ne" ? "bg-emerald-50 text-emerald-700" : "text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  <Image
                    src={nepalFlag}
                    alt="Nepali"
                    width={18}
                    height={8}
                    className="rounded-sm object-cover"
                  />
                  {t("nav.nepali")}
                </button>
              </div>
            )}
          </div>

          <Link
            href="/login"
            className={`px-4 py-2 rounded-full font-medium transition
            ${
              pathname === "/login"
                ? "bg-linear-to-r from-emerald-700 to-green-700 text-white"
                : "text-black hover:text-emerald-700"
            }`}
          >
            {t("nav.signin")}
          </Link>

          <Link
            href="/register/role_selection"
            className={`px-4 py-2 rounded-full font-medium transition
            ${
              pathname.startsWith("/register")
                ? "bg-linear-to-r from-emerald-700 to-green-700 text-white"
                : "text-black hover:text-emerald-700"
            }`}
          >
            {t("nav.signup")}
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          className="md:hidden text-black"
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          {mobileOpen ? (
            <X className="text-black" />
          ) : (
            <Menu className="text-black" />
          )}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden mt-4 flex flex-col gap-3 border-t pt-3">
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.anchor ? `#${link.anchor}` : link.path}
              onClick={(e) => {
                if (link.anchor) {
                  handleSmoothScroll(e, link.anchor);
                }
                setMobileOpen(false);
              }}
              className="text-gray-700 hover:text-emerald-500 transition-colors font-medium"
            >
              {link.name}
            </a>
          ))}

          {/* Mobile Language Selector */}
          <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
            <Globe className="h-4 w-4 text-gray-500" />
            <div className="flex gap-2">
              <button
                onClick={() => setLanguage("en")}
                className={`px-3 py-1 rounded-full text-sm font-medium transition flex items-center gap-1 ${
                  language === "en" ? "bg-emerald-100 text-emerald-700" : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                <Image
                  src={englishFlag}
                  alt="English"
                  width={32}
                  height={20}
                  className="rounded-sm object-cover"
                />
                EN
              </button>
              <button
                onClick={() => setLanguage("ne")}
                className={`px-3 py-1 rounded-full text-sm font-medium transition flex items-center gap-1 ${
                  language === "ne" ? "bg-emerald-100 text-emerald-700" : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                <Image
                  src={nepalFlag}
                  alt="Nepali"
                  width={32}
                  height={20}
                  className="rounded-sm object-cover"
                />
                NE
              </button>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <ButtonLink href="/login" variant="orange">
              {t("nav.signin")}
            </ButtonLink>

            <ButtonLink href="/register/role_selection" variant="orange">
              {t("nav.signup")}
            </ButtonLink>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
