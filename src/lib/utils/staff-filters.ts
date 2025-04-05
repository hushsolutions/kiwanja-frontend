// src/utils/staff-filters.ts
import { Staff } from "@/types/staff";
import { StaffFilters } from "@/types/filters";

export function filterStaff(staff: Staff[], filters: StaffFilters) {
  return staff.filter((member) => {
    // Search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      // We'll need to get the user details from the member.userId
      // For now, just using basic fields
      // if (!member.role.toLowerCase().includes(searchLower)) {
      //   return false;
      // }
    }

    // Status filter
    if (filters.status !== "all" && member.status !== filters.status) {
      return false;
    }

    // Department filter (if implemented)
    if (filters.department !== "all") {
      // Add department filtering logic when available
      return true;
    }

    // Task filter
    if (filters.task !== "all" && member.current_task !== filters.task) {
      return false;
    }

    return true;
  });
}
