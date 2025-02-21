/* eslint-disable @typescript-eslint/no-explicit-any */
import { createAsyncThunk } from "@reduxjs/toolkit";
import { LoginCredentials, RegisterData } from "@/types/auth";
import { setCredentials, setError, setLoading } from "@/redux/slices/authSlice";
import api from "@/lib/utils/api";

export const loginUser = createAsyncThunk(
  "auth/login",
  async (credentials: LoginCredentials, { dispatch }) => {
    try {
      dispatch(setLoading(true));
      const response = await api.post("/auth/login", credentials);
      const { user, token } = response.data;

      // Store token in localStorage
      localStorage.setItem("token", token);

      dispatch(setCredentials({ user, token }));
      return response.data;
    } catch (error: any) {
      dispatch(setError(error.response?.data?.detail || "Login failed"));
      throw error;
    }
  },
);

export const registerUser = createAsyncThunk(
  "auth/register",
  async (userData: RegisterData, { dispatch }) => {
    try {
      dispatch(setLoading(true));
      const response = await api.post("/auth/register", userData);
      return response.data;
    } catch (error: any) {
      dispatch(setError(error.response?.data?.detail || "Registration failed"));
      throw error;
    }
  },
);

export const getCurrentUser = createAsyncThunk(
  "auth/getCurrentUser",
  async (_, { dispatch }) => {
    try {
      dispatch(setLoading(true));
      const response = await api.get("/users/me");
      const token = localStorage.getItem("token");
      if (token && response.data) {
        dispatch(setCredentials({ user: response.data, token }));
      }
      return response.data;
    } catch (error: any) {
      dispatch(
        setError(error.response?.data?.detail || "Failed to fetch user"),
      );
      throw error;
    }
  },
);
