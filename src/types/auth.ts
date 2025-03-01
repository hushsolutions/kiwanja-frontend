export interface User {
  id: string;
  email: string;
  full_name: string;
  role: "admin" | "project_manager" | "field_staff";
  department?: string;
  contact_info?: string;
  last_login?: string;
  created_at: string;
  updated_at: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  full_name: string;
  role: "admin" | "project_manager" | "field_staff";
  department?: string;
  contact_info?: string;
}
