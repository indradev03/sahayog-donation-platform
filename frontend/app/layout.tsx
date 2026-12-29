import "./globals.css";
import type { Metadata } from "next";
import PublicNavbar from "./components/layout/PublicNavbar";
import { ToastContainer } from "react-toastify";
import PublicFooter from "./components/layout/PublicFooter";
import { AuthProvider } from "./lib/context/AuthContext";
import { LanguageProvider } from "./contexts/LanguageContext";
import LanguageWrapper from "./components/LanguageWrapper";
import ThemeSync from "./components/ThemeSync";
import CursorGlow from "@/app/components/ui/CursorGlow";
import { themeInitScript } from "./lib/theme";

export const metadata: Metadata = {
  title: "Sahayog",
  description: "Donation Platform",
  manifest: "/manifest.json",
  themeColor: "#10b981",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Sahayog",
  },
  icons: {
    icon: "/smalllogo.png",
    apple: "/smalllogo.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Sets the theme before first paint, so dark mode never flashes white */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen bg-fixed public-background">
        <ThemeSync />
        <CursorGlow />
        <LanguageProvider>
          <LanguageWrapper>
            <AuthProvider>
              <PublicNavbar />
              <main>{children}</main>
              <ToastContainer position="top-right" autoClose={3000} />
              {/* Bottom Floating Footer */}
              <PublicFooter />
            </AuthProvider>
          </LanguageWrapper>
        </LanguageProvider>
      </body>
    </html>
  );
}
