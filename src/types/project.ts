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
