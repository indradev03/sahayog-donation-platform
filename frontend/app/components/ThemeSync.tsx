"use client";

import { useEffect, useLayoutEffect } from "react";
import { usePathname } from "next/navigation";
import { syncTheme } from "@/app/lib/theme";

// Keeps the theme right after the first paint: on client-side navigation, when
// the device setting changes, and when another tab switches theme.
export default function ThemeSync() {
  const pathname = usePathname();

  useLayoutEffect(() => {
    syncTheme();
  }, [pathname]);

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
