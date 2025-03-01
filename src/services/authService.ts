import api from "@/lib/utils/api";
import { LoginCredentials, RegisterData } from "@/types/auth";

export const authService = {
  login: async (credentials: LoginCredentials) => {
    try {
      const response = await api.post("/api/v1/auth/login", {
        email: credentials.email,
        password: credentials.password
      });
      return response.data;
    } catch (error) {
      console.error("Login failed:", error);
      throw error;
    }
  },

  register: async (userData: RegisterData) => {
    try {
      const response = await api.post("/api/v1/auth/register", {
        email: userData.email,
        password: userData.password,
        confirm_password: userData.password, // Backend expects this field
        full_name: userData.full_name,
        role: userData.role,
        department: userData.department || "",
        contact_info: userData.contact_info || ""
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  getCurrentUser: async () => {
    try {
      const response = await api.get("/api/v1/auth/me");
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  refreshToken: async (refreshToken: string) => {
    try {
      const response = await api.post("/api/v1/auth/refresh", {
        refresh_token: refreshToken
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  }
};