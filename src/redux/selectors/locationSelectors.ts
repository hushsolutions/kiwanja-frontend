import { RootState } from "@/redux/store";

// Base selectors
export const selectLocationState = (state: RootState) => state.location;
export const selectAllGeofences = (state: RootState) => state.location.geofences;
export const selectSelectedGeofence = (state: RootState) => state.location.selectedGeofence;
export const selectStaffLocations = (state: RootState) => state.location.staffLocations;
export const selectLocationAlerts = (state: RootState) => state.location.alerts;
export const selectLocationLoading = (state: RootState) => state.location.loading;
export const selectLocationError = (state: RootState) => state.location.error;

// Derived selectors
export const selectGeofenceById = (state: RootState, geofenceId: string) => 
  state.location.geofences.find(geofence => geofence.id === geofenceId);

export const selectActiveGeofences = (state: RootState) => 
  state.location.geofences.filter(geofence => geofence.is_active);

export const selectGeofencesByType = (state: RootState, type: string) => 
  state.location.geofences.filter(geofence => geofence.type === type);

export const selectGeofencesByProject = (state: RootState, projectId: string) => 
  state.location.geofences.filter(geofence => geofence.project_id === projectId);

export const selectGeofencesCount = (state: RootState) => state.location.geofences.length;

export const selectGeofenceStats = (state: RootState) => {
  const geofences = state.location.geofences;
  
  const typeCount = {
    work_site: 0,
    restricted: 0,
    checkpoint: 0
  };
  
  geofences.forEach(geofence => {
    if (geofence.type === 'work_site') typeCount.work_site += 1;
    else if (geofence.type === 'restricted') typeCount.restricted += 1;
    else if (geofence.type === 'checkpoint') typeCount.checkpoint += 1;
  });
  
  return {
    totalGeofences: geofences.length,
    activeGeofences: geofences.filter(g => g.is_active).length,
    byType: typeCount
  };
};