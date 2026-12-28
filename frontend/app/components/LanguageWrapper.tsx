"use client";

import { useEffect } from "react";
import { useLanguage } from "../contexts/LanguageContext";

const NEPALI_FONT_URL =
  "https://fonts.googleapis.com/css2?family=Ek+Mukta:wght@400;500;600;700&display=swap";

export default function LanguageWrapper({ children }: { children: React.ReactNode }) {
  const { language } = useLanguage();

  useEffect(() => {
    // Update the html lang attribute when language changes
    document.documentElement.lang = language;
  }, [language]);

  return (
    <div lang={language}>
      {/* Only Nepali text uses this font, so English visitors never fetch it */}
      {language === "ne" && <link rel="stylesheet" href={NEPALI_FONT_URL} />}
      {children}
    </div>
  );
}