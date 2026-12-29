export type Theme = "light" | "dark";

export const THEME_STORAGE_KEY = "sahayog_theme";

// Runs in <head> before first paint, so it must stay self-contained:
// it is also sent to the browser as text (see themeInitScript).
function applyTheme(storageKey: string) {
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(storageKey);
  } catch {
    // Storage can be blocked; fall back to the device setting
  }
  const wantsDark =
    saved === "dark" ||
    (saved !== "light" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", wantsDark);
}

export const syncTheme = () => applyTheme(THEME_STORAGE_KEY);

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

export const themeInitScript = `(${applyTheme.toString()})(${JSON.stringify(THEME_STORAGE_KEY)})`;
