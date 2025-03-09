/* eslint-disable @typescript-eslint/no-explicit-any */
import api from "@/lib/utils/api";
import { Geofence, GeofenceCreateData, GeofenceUpdateData, GeofenceFiltersParams } from "@/types/geofence";

export const geofenceService = {
  // Fetch all geofences with optional filtering
  getGeofences: async (filters: GeofenceFiltersParams = {}): Promise<Geofence[]> => {
    try {
      const response = await api.get("/api/v1/location/geofences", { params: filters });
      return response.data;
    } catch (error) {
      console.error("Failed to fetch geofences:", error);
      throw error;
    }
  },

  // Get a specific geofence by ID
  getGeofence: async (geofenceId: string): Promise<Geofence> => {
    try {
      const response = await api.get(`/api/v1/location/geofences/${geofenceId}`);
      return response.data;
    } catch (error) {
      console.error(`Failed to fetch geofence with ID ${geofenceId}:`, error);
      throw error;
    }
  },

  // Create a new geofence
  createGeofence: async (geofenceData: GeofenceCreateData): Promise<Geofence> => {
    try {
      // The server expects latitude and longitude as top-level properties 
      // and is not handling the coordinates object properly
      const { coordinates, ...restData } = geofenceData;
      
      // Create a new payload with flattened coordinates
      const payload = {
        ...restData,
        latitude: coordinates.latitude,
        longitude: coordinates.longitude,
        coordinates: {
          latitude: coordinates.latitude,
          longitude: coordinates.longitude
        }
      };
      
      console.log("Creating geofence with payload:", payload);
      
      const response = await api.post("/api/v1/location/geofences", payload);
      return response.data;
    } catch (error) {
      console.error("Failed to create geofence:", error);
      throw error;
    }
  },

  // Update an existing geofence
  updateGeofence: async (geofenceId: string, geofenceData: GeofenceUpdateData): Promise<Geofence> => {
    try {
      // Extract and flatten coordinates if provided
      let payload;
      
      if (geofenceData.coordinates) {
        const { coordinates, ...restData } = geofenceData;
        payload = {
          ...restData,
          latitude: coordinates.latitude,
          longitude: coordinates.longitude,
        };
      } else {
        payload = { ...geofenceData };
      }
      
      console.log(`Updating geofence ${geofenceId} with payload:`, payload);
      
      const response = await api.put(`/api/v1/location/geofences/${geofenceId}`, payload);
      return response.data;
    } catch (error) {
      console.error(`Failed to update geofence with ID ${geofenceId}:`, error);
      throw error;
    }
  },

  // Get analytics for a specific geofence
  getGeofenceAnalytics: async (
    geofenceId: string,
    startTime: string,
    endTime: string
  ): Promise<any> => {
    try {
      const response = await api.get(`/api/v1/location/geofences/${geofenceId}/analytics`, {
        params: { start_time: startTime, end_time: endTime }
      });
      return response.data;
    } catch (error) {
      console.error(`Failed to fetch analytics for geofence ${geofenceId}:`, error);
      throw error;
    }
  }
};

export default geofenceService;