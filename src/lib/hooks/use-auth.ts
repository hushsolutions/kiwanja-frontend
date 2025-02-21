"use client";
import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import {
  loginUser,
  registerUser,
  getCurrentUser,
} from "@/redux/thunks/authThunks";
import { logout } from "@/redux/slices/authSlice";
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

  const user = useAppSelector(selectCurrentUser);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const loading = useAppSelector(selectAuthLoading);
  const error = useAppSelector(selectAuthError);

  const login = useCallback(
    async (credentials: LoginCredentials) => {
      try {
        await dispatch(loginUser(credentials)).unwrap();
        router.push("/dashboard");
      } catch (error) {
        // Error handled in thunk
        console.error("Login failed:", error);
      }
    },
    [dispatch, router],
  );

  const register = useCallback(
    async (data: RegisterData) => {
      try {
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
    dispatch(logout());
    router.push("/login");
  }, [dispatch, router]);

  return {
    user,
    isAuthenticated,
    loading,
    error,
    login,
    register,
    logout: logoutUser,
    getCurrentUser: () => dispatch(getCurrentUser()),
  };
};
