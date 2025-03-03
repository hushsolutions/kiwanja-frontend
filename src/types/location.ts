/* eslint-disable @typescript-eslint/no-explicit-any */

export type LocationAccuracy = 'HIGH' | 'MEDIUM' | 'LOW';
export type ConnectionStatus = 'ONLINE' | 'OFFLINE' | 'UNSTABLE';
export type GeofenceType = 'work_site' | 'restricted' | 'checkpoint';
export type AlertType = 'entry_exit' | 'entry' | 'exit' | 'none';

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface LocationMetadata {
  accuracy: number;
  accuracy_level: LocationAccuracy;
  battery_level?: number;
  connection_status: ConnectionStatus;
  speed?: number;
  heading?: number;
  altitude?: number;
  is_moving?: boolean;
}

export interface LocationPoint {
  staff_id: string;
  coordinates: Coordinates;
  metadata: LocationMetadata;
  timestamp: string;
  project_id?: string;
  task_id?: string;
  device_info?: Record<string, any>;
  network_info?: Record<string, any>;
}

export interface LocationResponse extends LocationPoint {
  id: string;
  distance_from_last?: number;
  time_since_last?: number;
  is_inside_geofence?: boolean;
  nearest_geofence_id?: string;
}

// Geofence
export interface GeofenceBase {
  name: string;
  type: GeofenceType;
  description?: string;
  radius: number;
  alert_type: AlertType;
}

export interface GeofenceCreateData extends GeofenceBase {
  project_id: string;
  coordinates: Coordinates;
}

export interface GeofenceUpdateData {
  name?: string;
  type?: GeofenceType;
  description?: string;
  radius?: number;
  alert_type?: AlertType;
  is_active?: boolean;
  coordinates?: Coordinates;
}

export interface GeofenceResponse extends GeofenceBase {
  id: string;
  project_id: string;
  coordinates: Coordinates;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  current_occupants?: number;
}

// Alerts
export interface GeofenceAlert {
  id: string;
  geofence_id: string;
  staff_id: string;
  alert_type: string;
  timestamp: string;
  coordinates: Coordinates;
  metadata?: Record<string, any>;
}

// Route
export interface RoutePoint {
  timestamp: string;
  coordinates: Coordinates;
  metadata?: LocationMetadata;
}

export interface StaffRoute {
  staff_id: string;
  points: RoutePoint[];
  start_time: string;
  end_time: string;
  total_distance: number;
  average_speed?: number;
}

// Analytics
export interface GeofenceAnalytics {
  geofence_id: string;
  period_start: string;
  period_end: string;
  total_entries: number;
  total_exits: number;
  average_stay_duration: number;
  peak_occupancy: number;
  current_occupants: number;
  entry_exit_logs: GeofenceAlert[];
}

// Filter Parameters
export interface GeofenceFiltersParams {
  project_id?: string;
  type?: GeofenceType;
  active_only?: boolean;
  search?: string;
  skip?: number;
  limit?: number;
}

export interface StaffLocationFiltersParams {
  staff_id?: string;
  project_id?: string;
  start_time?: string;
  end_time?: string;
  geofence_id?: string;
  min_accuracy?: number;
}

// WebSocket types
export interface LocationUpdateMessage {
  type: 'location_update';
  staff_id: string;
  location: {
    latitude: number;
    longitude: number;
    timestamp: string;
    accuracy: number;
    accuracy_level: LocationAccuracy;
    battery_level?: number;
    is_moving?: boolean;
  };
  project_id?: string;
  alerts?: GeofenceAlert[];
}

export interface GeofenceAlertMessage {
  type: 'geofence_alert';
  alert: GeofenceAlert;
  timestamp: string;
}

export interface InitialLocationsMessage {
  type: 'initial_locations';
  locations: Array<{
    staff_id: string;
    user_id: string;
    name: string;
    location: {
      latitude: number;
      longitude: number;
    };
    status: string;
    project_id?: string;
    updated_at?: string;
  }>;
}