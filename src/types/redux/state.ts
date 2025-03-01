import { User } from "@/types/auth";
import { Project } from "@/types/project";
import { Staff } from "@/types/staff";
import { Task } from "@/types/task";
import { ProjectFilters, StaffFilters, TaskFilters } from "../filters";
import { LocationFilters } from "../filters";

export interface RootState {
  auth: AuthState;
  projects: ProjectState;
  projectFilters: ProjectFilters;
  taskFilters: TaskFilters;
  staffFilters: StaffFilters;
  locationFilters: LocationFilters;
}


export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

export interface ProjectState {
  projects: Project[];
  currentProject: Project | null;
  loading: boolean;
  error: string | null;
}

export interface StaffState {
  staff: Staff[];
  currentStaff: Staff | null;
  loading: boolean;
  error: string | null;
}

export interface TaskState {
  tasks: Task[];
  currentTask: Task | null;
  loading: boolean;
  error: string | null;
}

export interface UIState {
  sidebarOpen: boolean;
  theme: "light" | "dark";
  notifications: Array<{
    id: string;
    type: "success" | "error" | "info" | "warning";
    message: string;
  }>;
}

export interface RootState {
  auth: AuthState;
  projects: ProjectState;
  staff: StaffState;
  tasks: TaskState;
  ui: UIState;
}
