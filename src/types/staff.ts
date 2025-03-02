
export interface StaffCreateData {
  user_id: string;
  department: string;
  contact_info: string;
  project_id?: string;
}

export interface StaffUpdateData {
  department?: string;
  contact_info?: string;
  status?: "active" | "inactive" | "on_leave";
  project_id?: string;
}

export interface StaffLocationUpdateData {
  location: {
    latitude: number;
    longitude: number;
    accuracy?: number;
    accuracy_level?: "HIGH" | "MEDIUM" | "LOW";
    timestamp?: string;
    battery_level?: number;
    is_moving?: boolean;
  };
  project_id?: string;
  task_id?: string;
}

export interface StaffAttendanceData {
  date: string;
  check_in: string;
  check_out: string;
  status: "present" | "absent" | "late" | "half_day";
  location?: {
    latitude: number;
    longitude: number;
    accuracy?: number;
    accuracy_level?: string;
    timestamp?: string;
    battery_level?: number;
    is_moving?: boolean;
  };
  notes?: string;
}

export interface StaffFiltersParams {
  search?: string;
  status?: "active" | "inactive" | "on_leave";
  department?: string;
  project_id?: string;
  location_radius?: number;
  latitude?: number;
  longitude?: number;
  page?: number;
  page_size?: number;
}

export interface BulkAssignData {
  project_id: string;
  staff_ids: string[];
}

export interface NearbyStaffParams {
  latitude: number;
  longitude: number;
  radius: number;
  project_id?: string;
}

export interface Staff {
  id: string;
  user_id: string;
  status: "active" | "inactive" | "on_leave";
  current_location?: {
    latitude: number;
    longitude: number;
    accuracy?: number;
    accuracy_level?: "HIGH" | "MEDIUM" | "LOW";
    timestamp: string;
    battery_level?: number;
    is_moving?: boolean;
  };
  current_task?: string;
  created_at: string;
  updated_at: string;
  department: string;
  contact_info: string;
  user_name: string;
  user_email: string;
  current_project?: string;
}

export interface StaffAttendance {
  id: string;
  staff_id: string;
  date: string;
  check_in: string;
  check_out: string;
  status: "present" | "absent" | "late" | "half_day";
  notes?: string;
}

export interface StaffStats {
  task_stats: {
    total_tasks: number;
    completed_tasks: number;
    current_tasks: number;
    completion_rate: number;
  };
  attendance_stats: {
    present_days: number;
    late_days: number;
    absent_days: number;
    attendance_rate: number;
  };
  current_status: {
    status: "active" | "inactive" | "on_leave";
    current_project?: string;
    current_task?: string;
    last_active: string;
  };
}

export interface NearbyStaff {
  id: string;
  user_id: string;
  user_name: string;
  user_email: string;
  current_location: {
    latitude: number;
    longitude: number;
    accuracy: number;
    accuracy_level: string;
    timestamp: string;
    battery_level: number;
    is_moving: boolean;
  };
  distance: number;
  last_update: string;
}