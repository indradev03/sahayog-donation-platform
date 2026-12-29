"use client";

import Image from "next/image";
import englishFlag from "@/app/assets/english.png";
import nepalFlag from "@/app/assets/nepali.png";
import { useLanguage } from "../../contexts/LanguageContext";

// Pill switch: the flag knob slides left for English, right for Nepali, and the
// language code sits in the space opposite it. It has no fill of its own, so it
// always matches the navbar behind it, including when that fades on scroll.
const LanguageToggle = () => {
  const { language, setLanguage } = useLanguage();
  const isEnglish = language === "en";

  return (
    <button
      type="button"
      onClick={() => setLanguage(isEnglish ? "ne" : "en")}
      aria-label={isEnglish ? "EN, switch to Nepali" : "NE, switch to English"}
      className="relative h-8 w-[66px] shrink-0 cursor-pointer rounded-full
        bg-transparent
        focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
    >
      {/* Inline font: globals.css swaps to Ek Mukta in Nepali, which renders "NE" smaller than "EN" */}
      <span
        style={{ fontFamily: "Arial, Helvetica, sans-serif" }}
        className={`absolute inset-y-0 flex items-center text-[13px] font-bold text-emerald-700
          [text-shadow:0_1px_0_rgba(255,255,255,0.9)] dark:[text-shadow:none] ${isEnglish ? "right-2.5" : "left-2.5"}`}
      >
        {isEnglish ? "EN" : "NE"}
      </span>

      <span
        className={`theme-fixed absolute left-1 top-1 h-6 w-6 overflow-hidden rounded-full bg-white
          shadow-[0_2px_4px_rgba(0,0,0,0.35)]
          transition-transform duration-300 ease-out motion-reduce:transition-none
          ${isEnglish ? "translate-x-0" : "translate-x-[34px]"}`}
      >
        {/* Both flags stay mounted so the first switch doesn't wait on an image */}
        <Image
          src={englishFlag}
          alt=""
          width={32}
          height={32}
          className={`absolute inset-0 h-full w-full scale-115 object-cover transition-opacity duration-300 ${
            isEnglish ? "opacity-100" : "opacity-0"
          }`}
        />
        <Image
          src={nepalFlag}
          alt=""
          width={32}
          height={32}
          className={`absolute inset-0 h-full w-full object-contain p-0.5 transition-opacity duration-300 ${
            isEnglish ? "opacity-0" : "opacity-100"
          }`}
        />
      </span>

      {/* Underline */}
      <span className="absolute inset-x-1.5 -bottom-0.5 h-0.5 rounded-full bg-emerald-600" />
    </button>
  );
};

export default LanguageToggle;
