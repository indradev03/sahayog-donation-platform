"use client";

import { useEffect, useState } from "react";
import { preconnect } from "react-dom";
import { API_URL } from "@/app/lib/api/axios-instance";
import AdminSidebar from "@/app/components/layout/AdminSidebar";
import AdminNavbar from "@/app/components/layout/AdminNavbar";
import "../../globals.css";

export default function AdminLayout({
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
    <div className="min-h-screen flex bg-[#fcfcfc]">
      {/* Navbar */}
      <AdminNavbar />

      {/* Sidebar */}
      <div className="fixed top-16 left-0 bottom-0 z-20">
        <AdminSidebar />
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
  );
}
