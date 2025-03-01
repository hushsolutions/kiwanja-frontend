/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { useCallback, useState } from "react";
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
      console.log("Login successful! Pushing to dashboard");
      router.push("/dashboard");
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
      } catch (error) {
        console.error("Registration failed:", error);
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
    if (!user && localStorage.getItem("token")) {
      try {
        await dispatch(getCurrentUser()).unwrap();
      } catch (error: any) {
        console.error("Check auth failed:", error);
        logoutUser();
      }
    }
  }, [dispatch, user, logoutUser]);

  return {
    user,
    isAuthenticated,
    loading,
    error,
    login,
    register,
    logout: logoutUser,
    checkAuth,
  };
};