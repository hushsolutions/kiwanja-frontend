import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Geofence, GeofenceState } from "@/types/geofence";

const initialState: GeofenceState = {
  geofences: [],
  currentGeofence: null,
  loading: false,
  error: null,
};

const geofenceSlice = createSlice({
  name: "geofences",
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
      state.loading = false;
    },
    setGeofences: (state, action: PayloadAction<Geofence[]>) => {
      state.geofences = action.payload;
      state.loading = false;
      state.error = null;
    },
    setCurrentGeofence: (state, action: PayloadAction<Geofence | null>) => {
      state.currentGeofence = action.payload;
      state.loading = false;
      state.error = null;
    },
    addGeofence: (state, action: PayloadAction<Geofence>) => {
      state.geofences.push(action.payload);
      state.loading = false;
      state.error = null;
    },
    updateGeofence: (state, action: PayloadAction<Geofence>) => {
      const index = state.geofences.findIndex(
        (geofence) => geofence.id === action.payload.id
      );
      if (index !== -1) {
        state.geofences[index] = action.payload;
      }
      
      // Also update current geofence if it's the same
      if (state.currentGeofence?.id === action.payload.id) {
        state.currentGeofence = action.payload;
      }
      
      state.loading = false;
      state.error = null;
    },
    removeGeofence: (state, action: PayloadAction<string>) => {
      state.geofences = state.geofences.filter(
        (geofence) => geofence.id !== action.payload
      );
      
      // Clear current geofence if it was the one removed
      if (state.currentGeofence?.id === action.payload) {
        state.currentGeofence = null;
      }
      
      state.loading = false;
      state.error = null;
    },
    clearGeofences: (state) => {
      state.geofences = [];
      state.currentGeofence = null;
      state.loading = false;
      state.error = null;
    },
  },
});

export const {
  setLoading,
  setError,
  setGeofences,
  setCurrentGeofence,
  addGeofence,
  updateGeofence,
  removeGeofence,
  clearGeofences,
} = geofenceSlice.actions;

export default geofenceSlice.reducer;