import api from "@/lib/utils/api";
import { 
  GeofenceCreateData, 
  GeofenceUpdateData, 
  GeofenceFiltersParams,
  LocationPoint 
} from "@/types/location";

export const locationService = {
  // Geofence Management
  createGeofence: async (geofenceData: GeofenceCreateData) => {
    try {
      const response = await api.post("/api/v1/location/geofences", geofenceData);
      return response.data;
    } catch (error) {
      console.error("Failed to create geofence:", error);
      throw error;
    }
  },
  
  getGeofences: async (filters: GeofenceFiltersParams = {}) => {
    try {
      const response = await api.get("/api/v1/location/geofences", { params: filters });
      return response.data;
    } catch (error) {
      console.error("Failed to fetch geofences:", error);
      throw error;
    }
  },
  
  getGeofence: async (geofenceId: string) => {
    try {
      const response = await api.get(`/api/v1/location/geofences/${geofenceId}`);
      return response.data;
    } catch (error) {
      console.error(`Failed to fetch geofence ${geofenceId}:`, error);
      throw error;
    }
  },
  
  updateGeofence: async (geofenceId: string, geofenceData: GeofenceUpdateData) => {
    try {
      const response = await api.put(`/api/v1/location/geofences/${geofenceId}`, geofenceData);
      return response.data;
    } catch (error) {
      console.error(`Failed to update geofence ${geofenceId}:`, error);
      throw error;
    }
  },
  
  // Staff Location
  updateStaffLocation: async (staffId: string, locationData: LocationPoint) => {
    try {
      const response = await api.post(`/api/v1/location/staff/${staffId}/location`, locationData);
      return response.data;
    } catch (error) {
      console.error(`Failed to update location for staff ${staffId}:`, error);
      throw error;
    }
  },
  
  // Nearby Staff
  getNearbyStaff: async (
    latitude: number, 
    longitude: number, 
    radius: number, 
    projectId?: string
  ) => {
    try {
      const params = { 
        latitude, 
        longitude, 
        radius, 
        project_id: projectId 
      };
      
      const response = await api.get("/api/v1/location/nearby", { params });
      return response.data;
    } catch (error) {
      console.error("Failed to fetch nearby staff:", error);
      throw error;
    }
  },
  
  // Staff Route History
  getStaffRoute: async (staffId: string, startTime: string, endTime: string) => {
    try {
      const params = { start_time: startTime, end_time: endTime };
      const response = await api.get(`/api/v1/location/staff/${staffId}/route`, { params });
      return response.data;
    } catch (error) {
      console.error(`Failed to fetch route for staff ${staffId}:`, error);
      throw error;
    }
  },
  
  // Geofence Analytics
  getGeofenceAnalytics: async (geofenceId: string, startTime: string, endTime: string) => {
    try {
      const params = { start_time: startTime, end_time: endTime };
      const response = await api.get(`/api/v1/location/geofences/${geofenceId}/analytics`, { params });
      return response.data;
    } catch (error) {
      console.error(`Failed to fetch analytics for geofence ${geofenceId}:`, error);
      throw error;
    }
  }
};

export default locationService;