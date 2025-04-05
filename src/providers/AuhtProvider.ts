"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/lib/hooks/use-auth";

const PUBLIC_ROUTES = ['/login', '/register', '/forgot-password'];

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const { isAuthenticated, checkAuth } = useAuth();
    const router = useRouter();
    const pathname = usePathname();
  
    useEffect(() => {
      const checkAuthentication = async () => {
        await checkAuth();
        
        const isPublicRoute = PUBLIC_ROUTES.some((route: string) => pathname.startsWith(route));
        
        if (!isAuthenticated && !isPublicRoute) {
          // Save current path for redirect after login
          if (typeof window !== 'undefined' && pathname !== '/') {
            localStorage.setItem('lastVisitedPage', pathname);
          }
          router.push("/login");
        } else if (isAuthenticated && isPublicRoute) {
          // Check for saved path to restore
          const lastPage = localStorage.getItem('lastVisitedPage');
          if (lastPage && lastPage !== '/login') {
            router.push(lastPage);
            localStorage.removeItem('lastVisitedPage');
          } else {
            router.push("/dashboard");
          }
        }
      };
      
      checkAuthentication();
    }, [pathname, isAuthenticated, checkAuth, router]);
  
    return children;
  }