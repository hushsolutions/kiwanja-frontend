// src/hooks/use-filtered-staff.ts
import { useAppSelector } from "@/redux/hooks";
import { selectStaffFilters } from "@/redux/selectors/filtersSelectors";
import { filterStaff } from "@/lib/utils/staff-filters";
import { Staff } from "@/types/staff";

export function useFilteredStaff(staff: Staff[]) {
  const filters = useAppSelector(selectStaffFilters);
  return filterStaff(staff, filters);
}
