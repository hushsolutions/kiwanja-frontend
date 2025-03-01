import { ReactNode } from "react";

export interface Project {
  teamSize: ReactNode;
  id: string;
  name: string;
  description?: string;
  status: "active" | "on_hold" | "completed" | "delayed";
  progress: number;
  startDate: string;
  endDate: string;
  priority: "high" | "medium" | "low";
  location?: string;
  managerId: string;
  createdAt: string;
  updatedAt: string;
  members: string[];
}


export interface ProjectCreateData {
  name: string;
  description: string;
  status: "active" | "on_hold" | "completed" | "delayed";
  priority: "high" | "medium" | "low";
  location?: string;
  startDate: string;
  endDate: string;
  managerId?: string;
  members?: string[];
}

export interface ProjectUpdateData extends Partial<ProjectCreateData> {
  id: string;
  progress?: number;
}

export interface ProjectFiltersParams {
  status?: string;
  priority?: string;
  search?: string;
  sort_by?: string;
  page?: number;
  limit?: number;
}

