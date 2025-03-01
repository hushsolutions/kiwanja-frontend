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
          router.push("/login");
        } else if (isAuthenticated && isPublicRoute) {
          router.push("/dashboard");
        }
      };
      
      checkAuthentication();
    }, [pathname, isAuthenticated, checkAuth, router]);
  
    return children;
  }