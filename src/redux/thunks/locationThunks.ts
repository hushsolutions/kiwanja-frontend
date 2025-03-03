/* eslint-disable @typescript-eslint/no-explicit-any */
// src/redux/thunks/locationThunks.ts
import { createAsyncThunk } from "@reduxjs/toolkit";
import { locationService } from "@/services/locationService";
import { 
  setLoading, 
  setError,
  setGeofences, 
  setSelectedGeofence,
  addGeofence,
  updateGeofence as updateGeofenceInStore,
} from "@/redux/slices/locationsSlice";
import { 
  GeofenceCreateData, 
  GeofenceUpdateData, 
  GeofenceFiltersParams 
} from "@/types/location";

export const fetchGeofences = createAsyncThunk(
  "location/fetchGeofences",
  async (filters: GeofenceFiltersParams = {}, { dispatch }) => {
    try {
      dispatch(setLoading(true));
      const geofencesData = await locationService.getGeofences(filters);
      dispatch(setGeofences(geofencesData));
      return geofencesData;
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || "Failed to fetch geofences";
      dispatch(setError(errorMessage));
      throw error;
    }
  }
);

export const fetchGeofenceById = createAsyncThunk(
  "location/fetchGeofenceById",
  async (id: string, { dispatch }) => {
    try {
      dispatch(setLoading(true));
      const geofence = await locationService.getGeofence(id);
      dispatch(setSelectedGeofence(geofence));
      return geofence;
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || `Failed to fetch geofence ${id}`;
      dispatch(setError(errorMessage));
      throw error;
    }
  }
);

export const createGeofence = createAsyncThunk(
  "location/createGeofence",
  async (geofenceData: GeofenceCreateData, { dispatch }) => {
    try {
      dispatch(setLoading(true));
      const newGeofence = await locationService.createGeofence(geofenceData);
      dispatch(addGeofence(newGeofence));
      return newGeofence;
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || "Failed to create geofence";
      dispatch(setError(errorMessage));
      throw error;
    }
  }
);

export const updateGeofence = createAsyncThunk(
  "location/updateGeofence",
  async (
    { id, ...geofenceData }: GeofenceUpdateData & { id: string }, 
    { dispatch }
  ) => {
    try {
      dispatch(setLoading(true));
      const updatedGeofence = await locationService.updateGeofence(id, geofenceData);
      dispatch(updateGeofenceInStore(updatedGeofence));
      return updatedGeofence;
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || `Failed to update geofence ${id}`;
      dispatch(setError(errorMessage));
      throw error;
    }
  }
);

export const getNearbyStaff = createAsyncThunk(
  "location/getNearbyStaff",
  async (
    { latitude, longitude, radius, projectId }: { 
      latitude: number; 
      longitude: number; 
      radius: number; 
      projectId?: string 
    }, 
    { dispatch }
  ) => {
    try {
      dispatch(setLoading(true));
      const nearbyStaff = await locationService.getNearbyStaff(
        latitude, 
        longitude, 
        radius, 
        projectId
      );
      return nearbyStaff;
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || "Failed to fetch nearby staff";
      dispatch(setError(errorMessage));
      throw error;
    } finally {
      dispatch(setLoading(false));
    }
  }
);

export const getGeofenceAnalytics = createAsyncThunk(
  "location/getGeofenceAnalytics",
  async (
    { geofenceId, startTime, endTime }: {
      geofenceId: string;
      startTime: string;
      endTime: string;
    },
    { dispatch }
  ) => {
    try {
      dispatch(setLoading(true));
      const analytics = await locationService.getGeofenceAnalytics(
        geofenceId,
        startTime,
        endTime
      );
      return analytics;
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || `Failed to fetch analytics for geofence ${geofenceId}`;
      dispatch(setError(errorMessage));
      throw error;
    } finally {
      dispatch(setLoading(false));
    }
  }
);