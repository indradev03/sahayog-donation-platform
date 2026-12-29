"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Script from "next/script";
import { Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { useLanguage } from "@/app/contexts/LanguageContext";
import { useTheme } from "@/app/lib/useTheme";
import "@/app/contexts/translations/login";
import { googleLoginAction } from "@/app/lib/actions/auth.actions";
import type { GoogleNeedsProfile } from "@/app/lib/api/auth";
import CompleteGoogleSignup from "./CompleteGoogleSignup";

// Public OAuth client ID (safe to expose); the button is hidden without it
const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

// Minimal typing for Google Identity Services (https://accounts.google.com/gsi/client)
type GoogleCredentialResponse = { credential: string };
type GoogleIdentity = {
  initialize: (options: {
    client_id: string;
    callback: (response: GoogleCredentialResponse) => void;
    ux_mode?: "popup" | "redirect";
    auto_select?: boolean;
    context?: "signin" | "signup" | "use";
    itp_support?: boolean;
    use_fedcm_for_button?: boolean;
  }) => void;
  renderButton: (parent: HTMLElement, options: Record<string, unknown>) => void;
};
declare global {
  interface Window {
    google?: { accounts?: { id?: GoogleIdentity } };
  }
}

/**
 * "Continue with Google" for the login page. Google's own button returns a
 * signed ID token, which the backend verifies and exchanges for the normal
 * Sahayog session. Donor accounts only: signs in to the donor account whose
 * email matches the Google account, or creates one after a one-time
 * "complete your account" step (phone number). NGOs and admins use their
 * email and password.
 */
export default function GoogleSignInButton({
  onSignedIn,
  disabled = false,
  divider,
  hint,
}: {
  onSignedIn: (isNew: boolean) => void;
  disabled?: boolean;
  divider: string;
  hint: string;
}) {
  const { t, language } = useLanguage();
  const theme = useTheme();
  const containerRef = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);
  // First Google sign-in with no account yet: finish the donor sign-up
  const [pendingSignup, setPendingSignup] = useState<{
    signupToken: string;
    profile: GoogleNeedsProfile["profile"];
  } | null>(null);
  // Google otherwise picks the script's language from the visitor's region
  // (e.g. Nepali in Nepal on an English page). Fixed per mount so the script
  // isn't loaded twice; later switches go through renderButton's locale.
  const [scriptLang] = useState(() => (language === "ne" ? "ne" : "en"));

  // Latest handler for Google's callback, which is registered only once
  const onCredentialRef = useRef<(credential: string) => void>(() => undefined);
  useEffect(() => {
    onCredentialRef.current = async (credential: string) => {
      setBusy(true);
      const result = await googleLoginAction(credential);
      setBusy(false);
      if (!result.success) toast.error(result.errors.root);
      else if (result.data.kind === "needs_profile") {
        setPendingSignup({ signupToken: result.data.signupToken, profile: result.data.profile });
      } else onSignedIn(false);
    };
  });

  const renderButton = useCallback(() => {
    const google = window.google?.accounts?.id;
    const container = containerRef.current;
    if (!google || !container || !GOOGLE_CLIENT_ID) return;

    google.initialize({
      client_id: GOOGLE_CLIENT_ID,
      callback: ({ credential }) => onCredentialRef.current(credential),
      ux_mode: "popup",
      auto_select: false,
      context: "signin",
      itp_support: true,
      use_fedcm_for_button: true,
    });
    // Re-render (e.g. after a language or theme switch)
    container.replaceChildren();
    google.renderButton(container, {
      type: "standard",
      theme: theme === "dark" ? "filled_black" : "outline",
      size: "large",
      text: "continue_with",
      shape: "pill",
      logo_alignment: "center",
      // Google accepts 200–400px
      width: Math.max(200, Math.min(400, Math.floor(container.offsetWidth || 320))),
      locale: language === "ne" ? "ne" : "en",
    });
  }, [language, theme]);

  // next/script keeps the onReady from the first render, so reach the current
  // renderButton (right theme and language) through a ref
  const renderButtonRef = useRef(renderButton);
  // Script already loaded (navigating back to login, or language/theme change)
  useEffect(() => {
    renderButtonRef.current = renderButton;
    renderButton();
  }, [renderButton]);

  const dividerRow = (
    <div className="flex items-center gap-3 mb-4" aria-hidden="true">
      <span className="h-px flex-1 bg-slate-200" />
      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{divider}</span>
      <span className="h-px flex-1 bg-slate-200" />
    </div>
  );

  // Not configured yet: show the option, greyed out, and say why
  if (!GOOGLE_CLIENT_ID) {
    return (
      <div className="mt-5">
        {dividerRow}
        <button
          type="button"
          disabled
          aria-describedby="google-signin-unavailable"
          className="w-full flex items-center justify-center gap-2.5 rounded-full border border-slate-200 bg-white py-2.5 text-sm font-medium text-slate-500 opacity-70 cursor-not-allowed"
        >
          <GoogleLogo />
          {t("login.continueWithGoogle")}
        </button>
        <p id="google-signin-unavailable" className="mt-2 text-center text-[11px] text-slate-500">
          {t("login.googleUnavailable")}
          {process.env.NODE_ENV !== "production" && (
            <>
              {" "}
              <span className="text-slate-500">
                (Set NEXT_PUBLIC_GOOGLE_CLIENT_ID in frontend/.env and GOOGLE_CLIENT_ID in backend/.env, then restart.)
              </span>
            </>
          )}
        </p>
      </div>
    );
  }

  return (
    <div className="mt-5">
      <Script
        src={`https://accounts.google.com/gsi/client?hl=${scriptLang}`}
        strategy="afterInteractive"
        onReady={() => renderButtonRef.current()}
      />

      {dividerRow}

      <div className={`relative ${disabled || busy ? "pointer-events-none opacity-60" : ""}`} aria-busy={busy}>
        <div ref={containerRef} className="flex justify-center min-h-11 w-full scheme-light" />
        {busy && (
          <div className="absolute inset-0 flex items-center justify-center gap-2 rounded-full bg-white/80 text-sm font-medium text-slate-600">
            <Loader2 className="w-4 h-4 animate-spin" /> {t("login.googleSigningIn")}
          </div>
        )}
      </div>

      <p className="mt-2 text-center text-[11px] text-slate-500">{hint}</p>

      {pendingSignup && (
        <CompleteGoogleSignup
          signupToken={pendingSignup.signupToken}
          profile={pendingSignup.profile}
          onCancel={() => setPendingSignup(null)}
          onCreated={() => {
            setPendingSignup(null);
            onSignedIn(true);
          }}
        />
      )}
    </div>
  );
}

// Google's "G" mark (official colours), for the not-configured state
function GoogleLogo() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}
