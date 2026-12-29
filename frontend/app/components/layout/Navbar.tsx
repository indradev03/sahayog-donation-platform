"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Menu, X } from "lucide-react";
import ButtonLink from "../ui/ButtonLink";
import LanguageToggle from "../ui/LanguageToggle";
import ThemeToggle from "../ui/ThemeToggle";
import TextLink from "../ui/textLink";
import { useLanguage } from "../../contexts/LanguageContext";
import "@/app/contexts/translations/common";

const Navbar = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useLanguage();

  const [isTransparent, setIsTransparent] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const lastScrollY = useRef(0);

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

      // Slightly see-through while scrolling down, solid near the top or when scrolling up
      if (currentScrollY < 50 || currentScrollY < lastScrollY.current) {
        setIsTransparent(false);
      } else if (currentScrollY > lastScrollY.current) {
        setIsTransparent(true);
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
      backdrop-blur-md
      border border-gray-200 shadow-lg
      rounded-3xl px-4 md:px-8 py-3
      transition-all duration-500 ease-in-out
      ${
        isTransparent && !mobileOpen ? "bg-white/60" : "bg-white/90"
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
            className="h-auto w-32 dark:brightness-[1.8]"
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
          <LanguageToggle />
          <ThemeToggle />

          <div className="flex items-center">
            <Link
              href="/login"
              className={`px-3 py-2 rounded-full font-medium transition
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
              className={`px-3 py-2 rounded-full font-medium transition
              ${
                pathname.startsWith("/register")
                  ? "bg-linear-to-r from-emerald-700 to-green-700 text-white"
                  : "text-black hover:text-emerald-700"
              }`}
            >
              {t("nav.signup")}
            </Link>
          </div>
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

          <div className="flex items-center gap-3 pt-3 border-t border-gray-100">
            <LanguageToggle />
            <ThemeToggle />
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
