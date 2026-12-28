"use client";

import { useEffect, useState } from "react";
import { preconnect } from "react-dom";
import { API_URL } from "@/app/lib/api/axios-instance";
import "../../globals.css";
import { ChatProvider } from "@/app/lib/context/ChatContext";
import { CallProvider } from "@/app/lib/context/CallContext";
import DonorSidebar from "@/app/components/layout/DonorSidebar";
import DonorNavbar from "@/app/components/layout/DonorNavbar";

export default function DonorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Every dashboard page starts with API calls, so connect while JS loads
  preconnect(API_URL, { crossOrigin: "anonymous" });

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  useEffect(() => {
    const handleSidebarCollapse = (event: CustomEvent) => {
      setSidebarCollapsed(event.detail);
    };

    window.addEventListener('sidebarCollapsed', handleSidebarCollapse as EventListener);

    return () => {
      window.removeEventListener('sidebarCollapsed', handleSidebarCollapse as EventListener);
    };
  }, []);

  return (
    // Chat socket + unread badge for this dashboard session
    <ChatProvider>
      {/* Audio/video calls ring on any dashboard page */}
      <CallProvider>
      <div className="min-h-screen flex bg-[#fcfcfc]">
        {/* Navbar */}
        <DonorNavbar />

        {/* Sidebar - Fix its positioning to ensure layout stability */}
        <div className="fixed top-16 left-0 bottom-0 z-20">
          <DonorSidebar />
        </div>

        {/* MAIN CONTENT AREA */}
        <main
          className={`flex-1 min-w-0 min-h-screen px-4 md:px-6 pt-16 transition-all duration-300 ${
            sidebarCollapsed ? 'lg:ml-16' : 'lg:ml-64'
          }`}
        >
          {children}
        </main>
      </div>
      </CallProvider>
    </ChatProvider>
  );
}
