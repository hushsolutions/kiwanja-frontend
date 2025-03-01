import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Project } from "@/types/project";
import { ProjectState } from "@/types/redux/state";

const initialState: ProjectState = {
  projects: [],
  currentProject: null,
  loading: false,
  error: null,
};

const projectsSlice = createSlice({
  name: "projects",
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
      state.loading = false;
    },
    setProjects: (state, action: PayloadAction<Project[] | { items: Project[]; total: number }>) => {
      if (Array.isArray(action.payload)) {
        state.projects = action.payload;
      } else {
        // Handle API response with items and total format
        state.projects = action.payload.items;
      }
      state.loading = false;
      state.error = null;
    },
    setCurrentProject: (state, action: PayloadAction<Project | null>) => {
      state.currentProject = action.payload;
      state.loading = false;
      state.error = null;
    },
    addProject: (state, action: PayloadAction<Project>) => {
      if (!Array.isArray(state.projects)) {
        state.projects = [];
      }
      state.projects.push(action.payload);
      state.loading = false;
      state.error = null;
    },
    updateProject: (state, action: PayloadAction<Project>) => {
      if (!Array.isArray(state.projects)) {
        state.projects = [];
        return;
      }
      
      const index = state.projects.findIndex(
        (project) => project.id === action.payload.id
      );
      if (index !== -1) {
        state.projects[index] = action.payload;
      }
      
      // Also update current project if it's the same
      if (state.currentProject?.id === action.payload.id) {
        state.currentProject = action.payload;
      }
      
      state.loading = false;
      state.error = null;
    },
    removeProject: (state, action: PayloadAction<string>) => {
      if (!Array.isArray(state.projects)) {
        state.projects = [];
        return;
      }
      
      state.projects = state.projects.filter(
        (project) => project.id !== action.payload
      );
      
      // Clear current project if it was the one removed
      if (state.currentProject?.id === action.payload) {
        state.currentProject = null;
      }
      
      state.loading = false;
      state.error = null;
    },
    clearProjects: (state) => {
      state.projects = [];
      state.currentProject = null;
      state.loading = false;
      state.error = null;
    },
  },
});

export const {
  setLoading,
  setError,
  setProjects,
  setCurrentProject,
  addProject,
  updateProject,
  removeProject,
  clearProjects,
} = projectsSlice.actions;

export default projectsSlice.reducer;