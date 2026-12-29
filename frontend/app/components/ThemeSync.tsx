"use client";

import { useEffect } from "react";
import { syncTheme } from "@/app/lib/theme";

// Keeps the theme right after the first paint: when the device setting changes
// and when another tab switches theme.
export default function ThemeSync() {
  useEffect(() => {
    const deviceTheme = matchMedia("(prefers-color-scheme: dark)");
    deviceTheme.addEventListener("change", syncTheme);
    window.addEventListener("storage", syncTheme);
    return () => {
      deviceTheme.removeEventListener("change", syncTheme);
      window.removeEventListener("storage", syncTheme);
    };
  }, []);

  return null;
}
