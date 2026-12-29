"use client";

import { Moon, Sun } from "lucide-react";
import { setTheme } from "@/app/lib/theme";

// CSS picks the icon, so it is right on first paint without waiting for React
const ThemeToggle = () => (
  <button
    type="button"
    onClick={() =>
      setTheme(document.documentElement.classList.contains("dark") ? "light" : "dark")
    }
    aria-label="Switch between light and dark theme"
    className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full
      text-gray-700 transition-colors hover:text-emerald-600
      focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
  >
    <Moon className="h-5 w-5 dark:hidden" />
    <Sun className="hidden h-5 w-5 dark:block" />
  </button>
);

export default ThemeToggle;
