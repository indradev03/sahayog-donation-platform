"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  Heart,
  Shield,
  FileText,
  HelpCircle,
  Mail,
  MapPin,
  Home,
  Compass,
  BarChart3,
  Info,
  Gift,
} from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext";
import "@/app/contexts/translations/common";

const Footer = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useLanguage();

  const mainLinks = [
    { name: t("footer.home"), path: "/", anchor: "home", icon: Home },
    { name: t("footer.aboutUs"), path: "/", anchor: "about", icon: Info },
    { name: t("nav.howItWorks"), path: "/", anchor: "how-it-works", icon: Compass },
    { name: t("nav.whatToDonate"), path: "/", anchor: "impact", icon: Gift },
  ];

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

  const handleLegalLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    e.preventDefault();

    // Extract the hash from the path
    const [basePath, hash] = path.split("#");

    // If we're already on the legal-support page, just scroll to the section
    if (pathname === basePath) {
      if (hash) {
        const element = document.getElementById(hash);
        if (element) {
          const offset = 100;
          const elementPosition = element.getBoundingClientRect().top;
          const offsetPosition = elementPosition + window.pageYOffset - offset;
          window.scrollTo({
            top: offsetPosition,
            behavior: "smooth"
          });
        }
      }
      return;
    }

    // Otherwise, navigate to the page with the hash
    router.push(path);
  };

  const legalLinks = [
    { name: t("footer.privacyPolicy"), path: "/legal-support#privacy-collect", icon: Shield },
    { name: t("footer.termsOfService"), path: "/legal-support#terms-agreement", icon: FileText },
    { name: t("footer.contactSupport"), path: "/legal-support#contact-info", icon: HelpCircle },
  ];

  return (
    <footer className="w-full bg-gray-50 border-t border-gray-200/80 pt-16 pb-12 mt-20 relative overflow-hidden">
      {/* Background ambient glow */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-orange-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-6xl mx-auto px-6">
        {/* Top Grid Panel - Clean sequential allocation (4 + 2 + 3 + 3 = 12 columns total) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 pb-12 border-b border-gray-200">
          {/* Column 1: Brand Presentation (4/12) */}
          <div className="lg:col-span-4 space-y-5">
            <Link
              href="/"
              className="inline-block transition-transform active:scale-98"
            >
              <Image
                src="/sahayog4.png"
                alt="Sahayog Logo"
                width={128}
                height={28}
                className="h-auto w-32 object-contain dark:brightness-[1.8]"
              />
            </Link>
            <p className="text-gray-500 text-sm font-medium leading-relaxed max-w-sm">
              {t("footer.brandDescription")}
            </p>
          </div>

          {/* Column 2: Explore Navigation (2/12) */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="text-xs font-black uppercase tracking-widest text-gray-500">
              {t("footer.explore")}
            </h4>
            <ul className="space-y-3">
              {mainLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <li key={link.name}>
                    <a
                      href={link.anchor ? `#${link.anchor}` : link.path}
                      onClick={(e) => link.anchor && handleSmoothScroll(e, link.anchor)}
                      className="inline-flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-emerald-600 transition-colors duration-200 group"
                    >
                      <Icon className="w-4 h-4 text-gray-500 group-hover:text-emerald-500 transition-colors" />
                      <span>{link.name}</span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Column 3: Legal & Support (3/12) */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="text-xs font-black uppercase tracking-widest text-gray-500">
              {t("footer.legalSupport")}
            </h4>
            <ul className="space-y-3">
              {legalLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <li key={link.path}>
                    <a
                      href={link.path}
                      onClick={(e) => handleLegalLinkClick(e, link.path)}
                      className="inline-flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-emerald-600 transition-colors duration-200 group"
                    >
                      <Icon className="w-4 h-4 text-gray-500 group-hover:text-emerald-500 transition-colors" />
                      <span>{link.name}</span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Column 4: Get in Touch (3/12) */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="text-xs font-black uppercase tracking-widest text-gray-500">
              {t("footer.getInTouch")}
            </h4>
            <ul className="space-y-3 text-sm font-semibold text-gray-600">
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-gray-500 shrink-0" />
                <a
                  href="mailto:support@sahayog.org"
                  className="hover:text-emerald-600 transition break-all"
                >
                  support@sahayog.org
                </a>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-gray-500 shrink-0 mt-0.5" />
                <span className="leading-tight text-gray-500 font-medium">
                  {t("footer.location")}
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Metadata Bar */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs font-semibold text-gray-500 tracking-tight text-center sm:text-left">
            {t("footer.copyright").replace("{year}", new Date().getFullYear().toString())}
          </div>

        </div>
      </div>
    </footer>
  );
};

export default Footer;
