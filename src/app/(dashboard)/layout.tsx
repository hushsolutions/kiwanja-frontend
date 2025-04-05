/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/hooks/use-auth";
import Header from "@/components/layout/Header";
import Sidebar from "@/components/layout/SideBar";
import { Loader2 } from "lucide-react";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { user, isAuthenticated, loading, checkAuth } = useAuth();
  const router = useRouter();
  const [isClient, setIsClient] = useState(false);
  const [authChecking, setAuthChecking] = useState(true);

  // Mark when component is mounted to avoid hydration issues
  useEffect(() => {
    setIsClient(true);
  }, []);

  // Check authentication status when component mounts
  useEffect(() => {
    const verifyAuth = async () => {
      try {
        setAuthChecking(true);
        // Try to get the current user if a token exists
        const authResult = await checkAuth();
        
        // If authentication failed, save current path and redirect to login
        if (!authResult) {
          if (typeof window !== 'undefined') {
            const currentPath = window.location.pathname;
            if (currentPath !== '/login' && currentPath !== '/') {
              localStorage.setItem('lastVisitedPage', currentPath);
            }
          }
          router.push("/login");
        }
      } catch (error) {
        console.error("Auth check failed:", error);
        router.push("/login");
      } finally {
        setAuthChecking(false);
      }
    };

    if (isClient) {
      verifyAuth();
    }
  }, [checkAuth, router, isClient]);

  // Show loading only during initial server render or when explicitly checking auth
  // This allows content to be displayed while auth is being verified
  if (!isClient) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-background">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // Render the dashboard regardless of auth status - we'll redirect later if needed
  return (
    <div className="min-h-screen bg-background">
      <Header sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
      <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />

      <main
        className={`pt-16 ${
          sidebarOpen ? "lg:pl-64" : ""
        } transition-all duration-300`}
      >
        <div className="px-4 sm:px-6 lg:px-8 py-8">
          {authChecking && (
            <div className="fixed top-0 left-0 right-0 z-50 bg-primary/20 text-center py-1">
              <div className="flex items-center justify-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="text-sm">Verifying session...</span>
              </div>
            </div>
          )}
          {children}
        </div>
      </main>
    </div>
  );
}