import { RootState } from "../store";

// Project Filters
export const selectProjectFilters = (state: RootState) => state.projectFilters;
export const selectProjectSearch = (state: RootState) =>
  state.projectFilters.search;
export const selectProjectStatus = (state: RootState) =>
  state.projectFilters.status;
export const selectProjectPriority = (state: RootState) =>
  state.projectFilters.priority;
export const selectProjectSortBy = (state: RootState) =>
  state.projectFilters.sortBy;

// Task Filters
export const selectTaskFilters = (state: RootState) => state.taskFilters;
export const selectTaskSearch = (state: RootState) => state.taskFilters.search;
export const selectTaskStatus = (state: RootState) => state.taskFilters.status;
export const selectTaskPriority = (state: RootState) =>
  state.taskFilters.priority;
export const selectTaskAssignee = (state: RootState) =>
  state.taskFilters.assignee;
export const selectTaskProject = (state: RootState) =>
  state.taskFilters.project;

// Staff Filters
export const selectStaffFilters = (state: RootState) => state.staffFilters;
export const selectStaffSearch = (state: RootState) =>
  state.staffFilters.search;
export const selectStaffStatus = (state: RootState) =>
  state.staffFilters.status;
export const selectStaffDepartment = (state: RootState) =>
  state.staffFilters.department;
export const selectStaffTask = (state: RootState) => state.staffFilters.task;

// Location Filters
export const selectLocationFilters = (state: RootState) =>
  state.locationFilters;
export const selectLocationSearch = (state: RootState) =>
  state.locationFilters.search;
export const selectLocationProject = (state: RootState) =>
  state.locationFilters.project;
export const selectStaffLocationStatus = (state: RootState) =>
  state.locationFilters.staffStatus;
export const selectGeofenceType = (state: RootState) =>
  state.locationFilters.geofenceType;
