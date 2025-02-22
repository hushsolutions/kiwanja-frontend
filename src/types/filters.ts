export interface ProjectFilters {
  search: string;
  status: "all" | "active" | "on_hold" | "completed" | "delayed";
  priority: "all" | "high" | "medium" | "low";
  sortBy: "recent" | "name" | "deadline";
}

export interface TaskFilters {
  search: string;
  status: "all" | "pending" | "in_progress" | "completed" | "blocked";
  priority: "all" | "high" | "medium" | "low";
  assignee: string;
  project: string;
}

export interface StaffFilters {
  search: string;
  status: "all" | "active" | "inactive" | "on_leave";
  department: string;
  task: string;
}

export interface LocationFilters {
  search: string;
  project: string;
  staffStatus: "all" | "active" | "inactive";
  geofenceType: "all" | "work_site" | "restricted" | "checkpoint";
}
