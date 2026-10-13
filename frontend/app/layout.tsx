import "./globals.css";
import type { Metadata } from "next";
import PublicNavbar from "./components/layout/PublicNavbar";
import { ToastContainer } from "react-toastify";
import PublicFooter from "./components/layout/PublicFooter";
import { AuthProvider } from "./lib/context/AuthContext";
import { LanguageProvider } from "./contexts/LanguageContext";
import LanguageWrapper from "./components/LanguageWrapper";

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
      <body className="min-h-screen bg-fixed public-background">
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
