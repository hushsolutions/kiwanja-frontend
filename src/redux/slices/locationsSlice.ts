/* eslint-disable @typescript-eslint/no-explicit-any */
// src/redux/slices/locationSlice.ts
import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { GeofenceResponse, GeofenceAlert } from "@/types/location";
import { LocationState } from "@/types/redux/state";

const initialState: LocationState = {
  geofences: [],
  selectedGeofence: null,
  staffLocations: [],
  alerts: [],
  loading: false,
  error: null,
};

const locationSlice = createSlice({
  name: "location",
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
      state.loading = false;
    },
    setGeofences: (state, action: PayloadAction<GeofenceResponse[]>) => {
      state.geofences = action.payload;
      state.loading = false;
      state.error = null;
    },
    setSelectedGeofence: (state, action: PayloadAction<GeofenceResponse | null>) => {
      state.selectedGeofence = action.payload;
      state.loading = false;
      state.error = null;
    },
    addGeofence: (state, action: PayloadAction<GeofenceResponse>) => {
      state.geofences.push(action.payload);
      state.loading = false;
      state.error = null;
    },
    updateGeofence: (state, action: PayloadAction<GeofenceResponse>) => {
      const index = state.geofences.findIndex(
        (geofence) => geofence.id === action.payload.id
      );
      if (index !== -1) {
        state.geofences[index] = action.payload;
      }
      
      // Also update selectedGeofence if it's the same
      if (state.selectedGeofence?.id === action.payload.id) {
        state.selectedGeofence = action.payload;
      }
      
      state.loading = false;
      state.error = null;
    },
    removeGeofence: (state, action: PayloadAction<string>) => {
      state.geofences = state.geofences.filter(
        (geofence) => geofence.id !== action.payload
      );
      
      // Clear selectedGeofence if it was the one removed
      if (state.selectedGeofence?.id === action.payload) {
        state.selectedGeofence = null;
      }
      
      state.loading = false;
      state.error = null;
    },
    setStaffLocations: (state, action: PayloadAction<any[]>) => {
      state.staffLocations = action.payload;
    },
    updateStaffLocation: (state, action: PayloadAction<{
      staffId: string;
      location: {
        latitude: number;
        longitude: number;
        timestamp: string;
      };
    }>) => {
      const { staffId, location } = action.payload;
      const index = state.staffLocations.findIndex(staff => staff.id === staffId);
      
      if (index !== -1) {
        state.staffLocations[index] = {
          ...state.staffLocations[index],
          position: [location.latitude, location.longitude],
          lastUpdate: location.timestamp
        };
      }
    },
    addAlert: (state, action: PayloadAction<GeofenceAlert>) => {
        state.alerts.unshift(action.payload);
        
        // Limit alerts to most recent 50
        if (state.alerts.length > 50) {
          state.alerts = state.alerts.slice(0, 50);
        }
      },
    clearAlerts: (state) => {
      state.alerts = [];
    },
  },
});

export const {
  setLoading,
  setError,
  setGeofences,
  setSelectedGeofence,
  addGeofence,
  updateGeofence,
  removeGeofence,
  setStaffLocations,
  updateStaffLocation,
  addAlert,
  clearAlerts,
} = locationSlice.actions;

export default locationSlice.reducer;