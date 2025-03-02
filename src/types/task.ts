export interface Task {
  id: string;
  projectId: string;
  title: string;
  description?: string;
  status: "pending" | "in_progress" | "completed" | "blocked";
  priority: "high" | "medium" | "low";
  start_date: string;
  due_date: string;
  assigned_to?: string[];
  created_at: string;
  updated_at: string;
}
export interface TaskCreateData {
  title: string;
  description?: string;
  status: "pending" | "in_progress" | "completed" | "blocked";
  priority: "high" | "medium" | "low";
  start_date: string;
  due_date: string;
  project_id: string;
  assigned_to?: string[];
}

export interface TaskUpdateData extends Partial<TaskCreateData> {
  id: string;
}

export interface TaskFiltersParams {
  status?: string;
  priority?: string;
  search?: string;
  project_id?: string;
  assigned_to?: string;
  page?: number;
  limit?: number;
}