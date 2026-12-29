"use client";

import { Moon, Sun } from "lucide-react";
import { setTheme } from "@/app/lib/theme";

// CSS picks the icon, so it is right on first paint without waiting for React
// With a label it is a settings menu row, without one a round icon button
const ThemeToggle = ({ label }: { label?: string }) => (
  <button
    type="button"
    onClick={() =>
      setTheme(document.documentElement.classList.contains("dark") ? "light" : "dark")
    }
    aria-label={label ?? "Switch between light and dark theme"}
    className={
      label
        ? "flex w-full items-center gap-3 px-4 py-2 text-left text-sm text-gray-700 transition-colors hover:bg-gray-50"
        : `flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full
          text-gray-700 transition-colors hover:text-emerald-600
          focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600`
    }
  >
    <Moon className={`${label ? "h-4 w-4 text-gray-500" : "h-5 w-5"} dark:hidden`} />
    <Sun className={`${label ? "h-4 w-4 text-gray-500" : "h-5 w-5"} hidden dark:block`} />
    {label}
  </button>
);

export default ThemeToggle;
