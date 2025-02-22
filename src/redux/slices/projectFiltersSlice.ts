import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { ProjectFilters } from "@/types/filters";

const initialState: ProjectFilters = {
  search: "",
  status: "all",
  priority: "all",
  sortBy: "recent",
};

const projectFiltersSlice = createSlice({
  name: "projectFilters",
  initialState,
  reducers: {
    setProjectSearch: (state, action: PayloadAction<string>) => {
      state.search = action.payload;
    },
    setProjectStatus: (
      state,
      action: PayloadAction<ProjectFilters["status"]>,
    ) => {
      state.status = action.payload;
    },
    setPriority: (state, action: PayloadAction<ProjectFilters["priority"]>) => {
      state.priority = action.payload;
    },
    setSortBy: (state, action: PayloadAction<ProjectFilters["sortBy"]>) => {
      state.sortBy = action.payload;
    },
    resetProjectFilters: () => initialState,
  },
});

export const {
  setProjectSearch,
  setProjectStatus,
  setPriority,
  setSortBy,
  resetProjectFilters,
} = projectFiltersSlice.actions;

export default projectFiltersSlice.reducer;
