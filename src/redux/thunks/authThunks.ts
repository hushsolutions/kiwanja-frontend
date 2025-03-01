/* eslint-disable @typescript-eslint/no-explicit-any */
import { createAsyncThunk } from "@reduxjs/toolkit";
import { LoginCredentials, RegisterData } from "@/types/auth";
import { setCredentials, setError, setLoading } from "@/redux/slices/authSlice";
import { authService } from "@/services/authService";

export const loginUser = createAsyncThunk(
  "auth/login",
  async (credentials: LoginCredentials, { dispatch }) => {
    try {
      dispatch(setLoading(true));
      const response = await authService.login(credentials);
      console.log("Login response:", response); 
      
      const { access_token, refresh_token, user } = response;
      
      localStorage.setItem("token", access_token);
      if (refresh_token) {
        localStorage.setItem("refresh_token", refresh_token);
      }
      
      dispatch(setCredentials({ user, token: access_token }));
      return response;
    } catch (error: any) {
      dispatch(setError(error.response?.data?.detail || "Login failed"));
      throw error;
    }
  }
);

export const registerUser = createAsyncThunk(
  "auth/register",
  async (userData: RegisterData, { dispatch }) => {
    try {
      dispatch(setLoading(true));
      const response = await authService.register(userData);
      return response;
    } catch (error: any) {
      const errorMessage = error.response?.data?.detail || "Registration failed";
      dispatch(setError(errorMessage));
      throw error;
    } finally {
      dispatch(setLoading(false));
    }
  }
);

export const getCurrentUser = createAsyncThunk(
  "auth/getCurrentUser",
  async (_, { dispatch }) => {
    try {
      dispatch(setLoading(true));
      const user = await authService.getCurrentUser();
      const token = localStorage.getItem("token");
      
      if (token && user) {
        dispatch(setCredentials({ user, token }));
      }
      return user;
    } catch (error: any) {
      const errorMessage = error.response?.data?.detail || "Failed to fetch user";
      dispatch(setError(errorMessage));
      // throw error;
    } finally {
      dispatch(setLoading(false));
    }
  }
);

export const refreshAuthToken = createAsyncThunk(
  "auth/refreshToken",
  async (_, { dispatch }) => {
    try {
      const refreshToken = localStorage.getItem("refresh_token");
      if (!refreshToken) {
        throw new Error("No refresh token available");
      }
      
      const response = await authService.refreshToken(refreshToken);
      const { access_token, refresh_token } = response;
      
      localStorage.setItem("token", access_token);
      localStorage.setItem("refresh_token", refresh_token);
      
      // Get current user with new token
      const user = await authService.getCurrentUser();
      dispatch(setCredentials({ user, token: access_token }));
      
      return response;
    } catch (error: any) {
      // If refresh fails, logout the user
      localStorage.removeItem("token");
      localStorage.removeItem("refresh_token");
      dispatch(setError("Session expired. Please login again."));
      throw error;
    }
  }
);