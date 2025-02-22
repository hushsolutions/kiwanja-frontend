import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { TaskFilters } from "@/types/filters";

const initialState: TaskFilters = {
  search: "",
  status: "all",
  priority: "all",
  assignee: "all",
  project: "all",
};

const taskFiltersSlice = createSlice({
  name: "taskFilters",
  initialState,
  reducers: {
    setTaskSearch: (state, action: PayloadAction<string>) => {
      state.search = action.payload;
    },
    setTaskStatus: (state, action: PayloadAction<TaskFilters["status"]>) => {
      state.status = action.payload;
    },
    setTaskPriority: (
      state,
      action: PayloadAction<TaskFilters["priority"]>,
    ) => {
      state.priority = action.payload;
    },
    setTaskAssignee: (state, action: PayloadAction<string>) => {
      state.assignee = action.payload;
    },
    setTaskProject: (state, action: PayloadAction<string>) => {
      state.project = action.payload;
    },
    resetTaskFilters: () => initialState,
  },
});

export const {
  setTaskSearch,
  setTaskStatus,
  setTaskPriority,
  setTaskAssignee,
  setTaskProject,
  resetTaskFilters,
} = taskFiltersSlice.actions;

export default taskFiltersSlice.reducer;
