/* eslint-disable @typescript-eslint/no-explicit-any */
import { createAsyncThunk } from "@reduxjs/toolkit";
import { geofenceService } from "@/services/geofenceService"; 
import { 
  setLoading, 
  setError, 
  setGeofences, 
  setCurrentGeofence,
  addGeofence,
  updateGeofence as updateGeofenceInStore,
} from "@/redux/slices/geofenceSlice";
import { 
  GeofenceCreateData, 
  GeofenceUpdateData, 
  GeofenceFiltersParams 
} from "@/types/geofence";

export const fetchGeofences = createAsyncThunk(
  "geofences/fetchGeofences",
  async (filters: GeofenceFiltersParams = {}, { dispatch }) => {
    try {
      dispatch(setLoading(true));
      const geofences = await geofenceService.getGeofences(filters);
      dispatch(setGeofences(geofences));
      return geofences;
    } catch (error: any) {
      const errorMessage = error.response?.data?.detail || "Failed to fetch geofences";
      dispatch(setError(errorMessage));
      throw error;
    }
  }
);

export const fetchGeofenceById = createAsyncThunk(
  "geofences/fetchGeofenceById",
  async (id: string, { dispatch }) => {
    try {
      dispatch(setLoading(true));
      const geofence = await geofenceService.getGeofence(id);
      dispatch(setCurrentGeofence(geofence));
      return geofence;
    } catch (error: any) {
      const errorMessage = error.response?.data?.detail || `Failed to fetch geofence ${id}`;
      dispatch(setError(errorMessage));
      throw error;
    }
  }
);

export const createGeofence = createAsyncThunk(
  "geofences/createGeofence",
  async (geofenceData: GeofenceCreateData, { dispatch }) => {
    try {
      dispatch(setLoading(true));
      const newGeofence = await geofenceService.createGeofence(geofenceData);
      dispatch(addGeofence(newGeofence));
      return newGeofence;
    } catch (error: any) {
      const errorMessage = error.response?.data?.detail || "Failed to create geofence";
      dispatch(setError(errorMessage));
      throw error;
    }
  }
);

export const updateGeofence = createAsyncThunk(
  "geofences/updateGeofence",
  async (
    { id, ...geofenceData }: GeofenceUpdateData & { id: string }, 
    { dispatch }
  ) => {
    try {
      dispatch(setLoading(true));
      const updatedGeofence = await geofenceService.updateGeofence(id, geofenceData);
      dispatch(updateGeofenceInStore(updatedGeofence));
      return updatedGeofence;
    } catch (error: any) {
      const errorMessage = error.response?.data?.detail || `Failed to update geofence ${id}`;
      dispatch(setError(errorMessage));
      throw error;
    }
  }
);

export const fetchGeofenceAnalytics = createAsyncThunk(
  "geofences/fetchAnalytics",
  async (
    { id, startTime, endTime }: { id: string; startTime: string; endTime: string }, 
    { dispatch }
  ) => {
    try {
      dispatch(setLoading(true));
      const analytics = await geofenceService.getGeofenceAnalytics(id, startTime, endTime);
      return analytics;
    } catch (error: any) {
      const errorMessage = error.response?.data?.detail || `Failed to fetch analytics for geofence ${id}`;
      dispatch(setError(errorMessage));
      throw error;
    } finally {
      dispatch(setLoading(false));
    }
  }
);