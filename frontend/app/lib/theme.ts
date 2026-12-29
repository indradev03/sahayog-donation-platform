export type Theme = "light" | "dark";

export const THEME_STORAGE_KEY = "sahayog_theme";

// Sections that don't have dark styles yet, so they always stay light.
// Remove an entry once its pages have been checked in dark mode.
const LIGHT_ONLY_PATHS = ["/donor", "/ngo", "/admin", "/legal-support"];

// Runs in <head> before first paint, so it must stay self-contained:
// it is also sent to the browser as text (see themeInitScript).
function applyTheme(storageKey: string, lightOnlyPaths: string[]) {
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(storageKey);
  } catch {
    // Storage can be blocked; fall back to the device setting
  }
  const wantsDark =
    saved === "dark" ||
    (saved !== "light" && matchMedia("(prefers-color-scheme: dark)").matches);
  const lightOnly = lightOnlyPaths.some((path) => location.pathname.startsWith(path));
  document.documentElement.classList.toggle("dark", wantsDark && !lightOnly);
}

export const syncTheme = () => applyTheme(THEME_STORAGE_KEY, LIGHT_ONLY_PATHS);

export const setTheme = (theme: Theme) => {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Not saved, but still switch for this page
    document.documentElement.classList.toggle("dark", theme === "dark");
    return;
  }
  syncTheme();
};

export const themeInitScript = `(${applyTheme.toString()})(${JSON.stringify(
  THEME_STORAGE_KEY,
)},${JSON.stringify(LIGHT_ONLY_PATHS)})`;
