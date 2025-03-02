/* eslint-disable @typescript-eslint/no-explicit-any */
import { createAsyncThunk } from "@reduxjs/toolkit";
import { StaffFiltersParams, StaffCreateData, StaffUpdateData, StaffLocationUpdateData, StaffAttendanceData, BulkAssignData, NearbyStaffParams } from "@/types/staff";
import { 
  staffService, 
} from "@/services/staffService";
import { 
  setLoading, 
  setError, 
  setStaff, 
  setCurrentStaff,
  addStaff,
  updateStaff as updateStaffInStore,
} from "@/redux/slices/staffsSlice";

export const fetchStaffList = createAsyncThunk(
  "staff/fetchStaffList",
  async (filters: StaffFiltersParams = {}, { dispatch }) => {
    try {
      dispatch(setLoading(true));
      const staffData = await staffService.getStaffList(filters);
      
      if (staffData && ('items' in staffData)) {
        dispatch(setStaff(staffData));
        return staffData.items;
      } else {
        dispatch(setStaff(staffData));
        return staffData;
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.detail || "Failed to fetch staff";
      dispatch(setError(errorMessage));
      throw error;
    }
  }
);

export const fetchStaffMember = createAsyncThunk(
  "staff/fetchStaffMember",
  async (id: string, { dispatch }) => {
    try {
      dispatch(setLoading(true));
      const staff = await staffService.getStaffMember(id);
      dispatch(setCurrentStaff(staff));
      return staff;
    } catch (error: any) {
      const errorMessage = error.response?.data?.detail || `Failed to fetch staff member ${id}`;
      dispatch(setError(errorMessage));
      throw error;
    }
  }
);

export const createStaffMember = createAsyncThunk(
  "staff/createStaffMember",
  async (staffData: StaffCreateData, { dispatch }) => {
    try {
      dispatch(setLoading(true));
      const newStaff = await staffService.createStaff(staffData);
      dispatch(addStaff(newStaff));
      return newStaff;
    } catch (error: any) {
      const errorMessage = error.response?.data?.detail || "Failed to create staff member";
      dispatch(setError(errorMessage));
      throw error;
    }
  }
);

export const updateStaffMember = createAsyncThunk(
  "staff/updateStaffMember",
  async (
    { id, ...staffData }: StaffUpdateData & { id: string }, 
    { dispatch }
  ) => {
    try {
      dispatch(setLoading(true));
      const updatedStaff = await staffService.updateStaff(id, staffData);
      dispatch(updateStaffInStore(updatedStaff));
      return updatedStaff;
    } catch (error: any) {
      const errorMessage = error.response?.data?.detail || `Failed to update staff member ${id}`;
      dispatch(setError(errorMessage));
      throw error;
    }
  }
);

export const updateStaffLocation = createAsyncThunk(
  "staff/updateLocation",
  async (
    { id, ...locationData }: StaffLocationUpdateData & { id: string },
    { dispatch }
  ) => {
    try {
      dispatch(setLoading(true));
      const updatedStaff = await staffService.updateStaffLocation(id, locationData);
      dispatch(updateStaffInStore(updatedStaff));
      return updatedStaff;
    } catch (error: any) {
      const errorMessage = error.response?.data?.detail || `Failed to update location for staff member ${id}`;
      dispatch(setError(errorMessage));
      throw error;
    }
  }
);

export const recordStaffAttendance = createAsyncThunk(
  "staff/recordAttendance",
  async (
    { id, ...attendanceData }: StaffAttendanceData & { id: string },
    { dispatch }
  ) => {
    try {
      dispatch(setLoading(true));
      const attendance = await staffService.recordAttendance(id, attendanceData);
      // Refresh staff member data
      const updatedStaff = await staffService.getStaffMember(id);
      dispatch(updateStaffInStore(updatedStaff));
      return attendance;
    } catch (error: any) {
      const errorMessage = error.response?.data?.detail || `Failed to record attendance for staff member ${id}`;
      dispatch(setError(errorMessage));
      throw error;
    } finally {
      dispatch(setLoading(false));
    }
  }
);

export const fetchAttendanceHistory = createAsyncThunk(
  "staff/fetchAttendanceHistory",
  async (
    { id, startDate, endDate }: { id: string; startDate?: string; endDate?: string },
    { dispatch }
  ) => {
    try {
      dispatch(setLoading(true));
      const history = await staffService.getAttendanceHistory(id, startDate, endDate);
      return history;
    } catch (error: any) {
      const errorMessage = error.response?.data?.detail || `Failed to fetch attendance history for staff member ${id}`;
      dispatch(setError(errorMessage));
      throw error;
    } finally {
      dispatch(setLoading(false));
    }
  }
);

export const fetchStaffStats = createAsyncThunk(
  "staff/fetchStats",
  async (id: string, { dispatch }) => {
    try {
      dispatch(setLoading(true));
      const stats = await staffService.getStaffStats(id);
      return stats;
    } catch (error: any) {
      const errorMessage = error.response?.data?.detail || `Failed to fetch stats for staff member ${id}`;
      dispatch(setError(errorMessage));
      throw error;
    } finally {
      dispatch(setLoading(false));
    }
  }
);

export const bulkAssignStaff = createAsyncThunk(
  "staff/bulkAssign",
  async (assignData: BulkAssignData, { dispatch }) => {
    try {
      dispatch(setLoading(true));
      const result = await staffService.bulkAssignStaff(assignData);
      // Refresh staff list after bulk assignment
      dispatch(fetchStaffList({}));
      return result;
    } catch (error: any) {
      const errorMessage = error.response?.data?.detail || "Failed to bulk assign staff";
      dispatch(setError(errorMessage));
      throw error;
    }
  }
);

export const getNearbyStaff = createAsyncThunk(
  "staff/getNearbyStaff",
  async (params: NearbyStaffParams, { dispatch }) => {
    try {
      dispatch(setLoading(true));
      const nearbyStaff = await staffService.getNearbyStaff(params);
      return nearbyStaff;
    } catch (error: any) {
      const errorMessage = error.response?.data?.detail || "Failed to get nearby staff";
      dispatch(setError(errorMessage));
      throw error;
    } finally {
      dispatch(setLoading(false));
    }
  }
);