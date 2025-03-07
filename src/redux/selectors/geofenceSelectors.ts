import { RootState } from "@/redux/store";

// Base selectors
export const selectGeofencesState = (state: RootState) => state.geofences;
export const selectAllGeofences = (state: RootState) => state.geofences.geofences;
export const selectCurrentGeofence = (state: RootState) => state.geofences.currentGeofence;
export const selectGeofencesLoading = (state: RootState) => state.geofences.loading;
export const selectGeofencesError = (state: RootState) => state.geofences.error;

// Derived selectors
export const selectGeofenceById = (state: RootState, geofenceId: string) => 
  state.geofences.geofences.find(geofence => geofence.id === geofenceId);

export const selectGeofencesByProject = (state: RootState, projectId: string) => 
  state.geofences.geofences.filter(geofence => geofence.project_id === projectId);

export const selectGeofencesByType = (state: RootState, type: string) => 
  state.geofences.geofences.filter(geofence => geofence.type === type);

export const selectActiveGeofences = (state: RootState) => 
  state.geofences.geofences.filter(geofence => geofence.is_active);

export const selectGeofencesCount = (state: RootState) => 
  state.geofences.geofences.length;

export const selectActiveGeofencesCount = (state: RootState) => 
  state.geofences.geofences.filter(geofence => geofence.is_active).length;