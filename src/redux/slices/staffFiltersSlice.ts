import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { StaffFilters } from "@/types/filters";

const initialState: StaffFilters = {
  search: "",
  status: "all",
  department: "all",
  task: "all",
};

const staffFiltersSlice = createSlice({
  name: "staffFilters",
  initialState,
  reducers: {
    setStaffSearch: (state, action: PayloadAction<string>) => {
      state.search = action.payload;
    },
    setStaffStatus: (state, action: PayloadAction<StaffFilters["status"]>) => {
      state.status = action.payload;
    },
    setDepartment: (state, action: PayloadAction<string>) => {
      state.department = action.payload;
    },
    setStaffTask: (state, action: PayloadAction<string>) => {
      state.task = action.payload;
    },
    resetStaffFilters: () => initialState,
  },
});

export const {
  setStaffSearch,
  setStaffStatus,
  setDepartment,
  setStaffTask,
  resetStaffFilters,
} = staffFiltersSlice.actions;

export default staffFiltersSlice.reducer;
