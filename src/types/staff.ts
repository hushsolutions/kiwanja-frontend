/* eslint-disable @typescript-eslint/no-explicit-any */
// Staff member interface
export interface Staff {
  id: string;
  user_id: string;
  user_name: string;
  user_email: string;
  status: "active" | "inactive" | "on_leave";
  department?: string;
  contact_info?: string;
  current_location?: StaffLocation;
  current_project?: string;
  current_task?: string;
  created_at: string;
  updated_at: string;
}

// Staff location interface
export interface StaffLocation {
  latitude: number;
  longitude: number;
  accuracy?: number;
  accuracy_level?: "HIGH" | "MEDIUM" | "LOW" | string;
  battery_level?: number;
  is_moving?: boolean;
  timestamp?: string; // ISO 8601 timestamp string
  last_updated?: string; // ISO 8601 timestamp string
}

// Staff attendance record
export interface StaffAttendance {
  id: string;
  staff_id: string;
  date: string;
  check_in: string;
  check_out: string;
  status: "present" | "absent" | "late" | "half_day";
  location?: StaffLocation;
  notes?: string;
}

// Staff statistics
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
    status: string;
    current_project?: string;
    current_task?: string;
    last_active: string;
  };
}

// Nearby staff interface
export interface NearbyStaff {
  id: string; // Add a unique identifier
  user_name: string;
  user_email: string;
  distance: number;
  last_update: string;
  staff_id: string;
  user_id: string;
  name: string;
  location: StaffLocation;
  status: string;
  project_id: string | null;
  // ISO 8601 timestamp string
  updated_at: string;
}


// Geofence alert interface
export interface GeofenceAlert {
  id: string;
  geofence_id: string;
  staff_id: string;
  timestamp: string;
  coordinates: {
    latitude: number;
    longitude: number;
  };
  alert_type: "entry" | "exit";
  metadata?: any;
}

// Request parameters interfaces
export interface StaffCreateData {
  full_name: string;
  email: string;
  contact_info?: string;
  department?: string;
  project_id?: string;
}

export interface StaffUpdateData {
  department?: string;
  contact_info?: string;
  status?: "active" | "inactive" | "on_leave";
  project_id?: string;
}

export interface StaffLocationUpdateData {
  location: StaffLocation;
  project_id?: string;
  task_id?: string;
  id?: string; // Optional ID for the location update
}

export interface StaffAttendanceData {
  date: string;
  check_in: string;
  check_out: string;
  status: "present" | "absent" | "late" | "half_day";
  location?: StaffLocation;
  notes?: string;
  
}

export interface StaffFiltersParams {
  search?: string;
  status?: string;
  department?: string;
  project_id?: string;
  location_radius?: number;
  location_center?: string;
  page?: number;
  page_size?: number;
}

export interface NearbyStaffParams {
  latitude: number;
  longitude: number;
  radius: number;
  project_id?: string;
}

export interface BulkAssignData {
  project_id: string;
  staff_ids: string[];
}

// WebSocket message types for location updates
export interface LocationUpdateMessage {
  type: string;
  staff_id?: string;
  location?: StaffLocation;
  project_id?: string;
  alerts?: GeofenceAlert[];
  timestamp?: string;
}

export interface GeofenceAlertMessage {
  type: string;
  alert: GeofenceAlert;
  timestamp: string;
}