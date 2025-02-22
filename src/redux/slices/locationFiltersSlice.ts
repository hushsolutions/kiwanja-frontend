import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { LocationFilters } from "@/types/filters";

const initialState: LocationFilters = {
  search: "",
  project: "all",
  staffStatus: "all",
  geofenceType: "all",
};

const locationFiltersSlice = createSlice({
  name: "locationFilters",
  initialState,
  reducers: {
    setLocationSearch: (state, action: PayloadAction<string>) => {
      state.search = action.payload;
    },
    setLocationProject: (state, action: PayloadAction<string>) => {
      state.project = action.payload;
    },
    setStaffLocationStatus: (
      state,
      action: PayloadAction<LocationFilters["staffStatus"]>,
    ) => {
      state.staffStatus = action.payload;
    },
    setGeofenceType: (
      state,
      action: PayloadAction<LocationFilters["geofenceType"]>,
    ) => {
      state.geofenceType = action.payload;
    },
    resetLocationFilters: () => initialState,
  },
});

export const {
  setLocationSearch,
  setLocationProject,
  setStaffLocationStatus,
  setGeofenceType,
  resetLocationFilters,
} = locationFiltersSlice.actions;

export default locationFiltersSlice.reducer;
