export interface User {
  id: string;
  email: string;
  fullName: string;
  role: "admin" | "project_manager" | "field_staff";
  department?: string;
  contactInfo?: string;
  lastLogin?: string;
  createdAt: string;
  updatedAt: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  fullName: string;
  role: "admin" | "project_manager" | "field_staff";
  department?: string;
  contactInfo?: string;
}
