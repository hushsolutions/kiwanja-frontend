/* eslint-disable @typescript-eslint/no-explicit-any */
export type GeofenceType = "work_site" | "restricted" | "checkpoint";
export type AlertType = "entry_exit" | "entry" | "exit" | "none";

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface Geofence {
  id: string;
  name: string;
  description?: string;
  type: GeofenceType;
  project_id: string;
  coordinates: Coordinates;
  radius: number;
  is_active: boolean;
  alert_type: AlertType;
  created_at: string;
  updated_at: string;
  current_occupants?: number;  
  latitude: number;
  longitude: number;
}

export interface GeofenceCreateData {
  name: string;
  description?: string;
  type: GeofenceType;
  project_id: string;
  coordinates: Coordinates;
  radius: number;
  alert_type: AlertType;
}

export interface GeofenceUpdateData {
  name?: string;
  description?: string;
  type?: GeofenceType;
  radius?: number;
  is_active?: boolean;
  alert_type?: AlertType;
  coordinates?: Coordinates;
}

export interface GeofenceFiltersParams {
  project_id?: string;
  type?: GeofenceType;
  active_only?: boolean;
  search?: string;
}

export interface GeofenceAlert {
  id: string;
  geofence_id: string;
  staff_id: string;
  alert_type: string;
  timestamp: string;
  coordinates: Coordinates;
  metadata?: any;
}

// For Redux state
export interface GeofenceState {
  geofences: Geofence[];
  currentGeofence: Geofence | null;
  loading: boolean;
  error: string | null;
}