export interface Task {
  id: string;
  projectId: string;
  title: string;
  description?: string;
  status: "pending" | "in_progress" | "completed" | "blocked";
  priority: "high" | "medium" | "low";
  dueDate: string;
  assignedTo: string[];
  createdAt: string;
  updatedAt: string;
}
