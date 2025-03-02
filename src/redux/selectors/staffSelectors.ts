import { RootState } from "@/redux/store";

// Base selectors
export const selectStaffState = (state: RootState) => state.staff;
export const selectAllStaff = (state: RootState) => state.staff.staff;
export const selectCurrentStaff = (state: RootState) => state.staff.currentStaff;
export const selectStaffLoading = (state: RootState) => state.staff.loading;
export const selectStaffError = (state: RootState) => state.staff.error;

// Derived selectors
export const selectStaffById = (state: RootState, staffId: string) => 
  state.staff.staff.find(staff => staff.id === staffId);

export const selectActiveStaff = (state: RootState) => 
  state.staff.staff.filter(staff => staff.status === 'active');

export const selectStaffByProject = (state: RootState, projectId: string) => 
  state.staff.staff.filter(staff => staff.current_project === projectId);

export const selectStaffByDepartment = (state: RootState, department: string) => 
  state.staff.staff.filter(staff => staff.department === department);

export const selectStaffCount = (state: RootState) => state.staff.staff.length;

export const selectStaffStats = (state: RootState) => {
  const staff = state.staff.staff;
  
  const statusCount = {
    active: 0,
    inactive: 0,
    on_leave: 0
  };
  
  const departmentMap: Record<string, number> = {};
  
  staff.forEach(member => {
    // Count by status
    if (member.status === 'active') statusCount.active += 1;
    else if (member.status === 'inactive') statusCount.inactive += 1;
    else if (member.status === 'on_leave') statusCount.on_leave += 1;
    
    // Count by department
    if (member.department) {
      if (!departmentMap[member.department]) {
        departmentMap[member.department] = 0;
      }
      departmentMap[member.department] += 1;
    }
  });
  
  return {
    totalStaff: staff.length,
    byStatus: statusCount,
    byDepartment: departmentMap
  };
};