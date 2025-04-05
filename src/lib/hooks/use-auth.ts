/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { useCallback, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import {
  loginUser,
  registerUser,
  getCurrentUser,
} from "@/redux/thunks/authThunks";
import { logout, clearError } from "@/redux/slices/authSlice";
import {
  selectCurrentUser,
  selectIsAuthenticated,
  selectAuthLoading,
  selectAuthError,
} from "@/redux/selectors/authSelectors";
import type { LoginCredentials, RegisterData } from "@/types/auth";

export const useAuth = () => {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const [localError, setLocalError] = useState<string | null>(null);
  const [authChecked, setAuthChecked] = useState(false);

  const user = useAppSelector(selectCurrentUser);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const loading = useAppSelector(selectAuthLoading);
  const reduxError = useAppSelector(selectAuthError);
  const error = localError || reduxError;

  const login = useCallback(
    async (credentials: LoginCredentials) => {
      try {
        setLocalError(null);
        dispatch(clearError());
        
        await dispatch(loginUser(credentials)).unwrap();
        console.log("Login successful! Redirecting to previous page or dashboard");
        
        // Redirect to last visited page if available
        const lastVisitedPage = localStorage.getItem('lastVisitedPage');
        if (lastVisitedPage) {
          router.push(lastVisitedPage);
          localStorage.removeItem('lastVisitedPage');
        } else {
          router.push("/dashboard");
        }
        
        return true;
      } catch (error: any) {
        console.error("Login failed:", error);
        setLocalError(
          error.message || 
          error.response?.data?.detail || 
          "Login failed. Please check your credentials."
        );
        throw error;
      }
    },
    [dispatch, router],
  );

  const register = useCallback(
    async (data: RegisterData) => {
      try {
        dispatch(clearError());
        await dispatch(registerUser(data)).unwrap();
        router.push("/login");
        return true;
      } catch (error: any) {
        console.error("Registration failed:", error);
        setLocalError(
          error.message || 
          error.response?.data?.detail || 
          "Registration failed. Please try again."
        );
        return false;
      }
    },
    [dispatch, router],
  );

  const logoutUser = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("refresh_token");
    dispatch(logout());
    router.push("/login");
  }, [dispatch, router]);

  const checkAuth = useCallback(async () => {
    const token = localStorage.getItem("token");
    
    // If there's no token, don't even try to authenticate
    if (!token) {
      setAuthChecked(true);
      return false;
    }
    
    // If we already have a user, consider authenticated
    if (user && isAuthenticated) {
      setAuthChecked(true);
      return true;
    }
    
    // Try to get the current user
    try {
      await dispatch(getCurrentUser()).unwrap();
      setAuthChecked(true);
      return true;
    } catch (error: any) {
      console.error("Auth check failed:", error);
      setAuthChecked(true);
      return false;
    }
  }, [dispatch, user, isAuthenticated]);

  // Optional: Run initial auth check on mount, but don't force it
  useEffect(() => {
    if (typeof window !== 'undefined' && !authChecked && !loading) {
      // Check quietly without setting loading state
      const token = localStorage.getItem("token");
      if (token) {
        checkAuth().catch(err => {
          console.warn("Silent auth check failed:", err);
        });
      } else {
        setAuthChecked(true);
      }
    }
  }, [checkAuth, authChecked, loading]);

  return {
    user,
    isAuthenticated,
    loading,
    error,
    login,
    register,
    logout: logoutUser,
    checkAuth,
    authChecked,
  };
};