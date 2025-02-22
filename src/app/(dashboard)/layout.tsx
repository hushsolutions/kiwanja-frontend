"use client";

import { useState } from "react";
// import { useAuth } from "@/lib/hooks/use-auth";
import Header from "@/components/layout/Header";
import Sidebar from "@/components/layout/SideBar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  //   const { user } = useAuth();

  //   if (!user) {
  //     return null; // or loading state
  //   }

  return (
    <div className="min-h-screen bg-background">
      <Header sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
      <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />

      <main
        className={`pt-16 ${
          sidebarOpen ? "lg:pl-64" : ""
        } transition-all duration-300`}
      >
        <div className="px-4 sm:px-6 lg:px-8 py-8">{children}</div>
      </main>
    </div>
  );
}
