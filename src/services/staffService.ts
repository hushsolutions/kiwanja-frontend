import api from "@/lib/utils/api";
import { 
  Staff, 
  StaffFiltersParams, 
  StaffCreateData, 
  StaffUpdateData, 
  StaffLocationUpdateData, 
  StaffAttendanceData, 
  StaffAttendance,
  StaffStats,
  BulkAssignData, 
  NearbyStaffParams, 
  NearbyStaff 
} from "@/types/staff";

export const staffService = {
  // Staff Management
  getStaffList: async (filters: StaffFiltersParams = {}): Promise<{ items: Staff[]; total: number }> => {
    try {
      const response = await api.get("/api/v1/staff", { params: filters });
      return response.data;
    } catch (error) {
      console.error("Failed to fetch staff list:", error);
      throw error;
    }
  },

  getStaffMember: async (staffId: string): Promise<Staff> => {
    try {
      const response = await api.get(`/api/v1/staff/${staffId}`);
      return response.data;
    } catch (error) {
      console.error(`Failed to fetch staff member with ID ${staffId}:`, error);
      throw error;
    }
  },

  createStaff: async (staffData: StaffCreateData): Promise<Staff> => {
    try {
      const response = await api.post("/api/v1/staff", staffData);
      return response.data;
    } catch (error) {
      console.error("Failed to create staff member:", error);
      throw error;
    }
  },

  updateStaff: async (staffId: string, staffData: StaffUpdateData): Promise<Staff> => {
    try {
      const response = await api.put(`/api/v1/staff/${staffId}`, staffData);
      return response.data;
    } catch (error) {
      console.error(`Failed to update staff member with ID ${staffId}:`, error);
      throw error;
    }
  },

  // Staff Location
  updateStaffLocation: async (staffId: string, locationData: StaffLocationUpdateData): Promise<Staff> => {
    try {
      const response = await api.post(`/api/v1/staff/${staffId}/location`, locationData);
      return response.data;
    } catch (error) {
      console.error(`Failed to update location for staff member ${staffId}:`, error);
      throw error;
    }
  },

  // Staff Attendance
  recordAttendance: async (staffId: string, attendanceData: StaffAttendanceData): Promise<StaffAttendance> => {
    try {
      const response = await api.post(`/api/v1/staff/${staffId}/attendance`, attendanceData);
      return response.data;
    } catch (error) {
      console.error(`Failed to record attendance for staff member ${staffId}:`, error);
      throw error;
    }
  },

  getAttendanceHistory: async (
    staffId: string, 
    startDate?: string, 
    endDate?: string
  ): Promise<StaffAttendance[]> => {
    try {
      const response = await api.get(`/api/v1/staff/${staffId}/attendance/history`, {
        params: { start_date: startDate, end_date: endDate }
      });
      return response.data;
    } catch (error) {
      console.error(`Failed to fetch attendance history for staff member ${staffId}:`, error);
      throw error;
    }
  },

  // Staff Statistics
  getStaffStats: async (staffId: string): Promise<StaffStats> => {
    try {
      const response = await api.get(`/api/v1/staff/${staffId}/stats`);
      return response.data;
    } catch (error) {
      console.error(`Failed to fetch statistics for staff member ${staffId}:`, error);
      throw error;
    }
  },

  // Bulk Operations
  bulkAssignStaff: async (data: BulkAssignData): Promise<Staff[]> => {
    try {
      const response = await api.post("/api/v1/staff/bulk-assign", data);
      return response.data;
    } catch (error) {
      console.error("Failed to bulk assign staff:", error);
      throw error;
    }
  },

  // Nearby Staff
  getNearbyStaff: async (params: NearbyStaffParams): Promise<NearbyStaff[]> => {
    try {
      console.log("fetching nearby staff", params);
      // Update to match API documentation path
      const response = await api.get("/api/v1/location/nearby", { params });
      return response.data;
    } catch (error) {
      console.error("Failed to fetch nearby staff:", error);
      throw error;
    }
  }
};

export default staffService;