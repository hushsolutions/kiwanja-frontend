import { configureStore } from "@reduxjs/toolkit";
import { apiMiddleware } from "./middleware/api";
import authReducer from "./slices/authSlice";
import projectsReducer from "./slices/projectsSlice";
import tasksReducer from "./slices/tasksSlice";
import staffReducer from "./slices/staffsSlice";
import geofenceReducer from "./slices/geofenceSlice";
import projectFiltersReducer from "./slices/projectFiltersSlice";
import taskFiltersReducer from "./slices/taskFiltersSlice";
import staffFiltersReducer from "./slices/staffFiltersSlice";
import locationFiltersReducer from "./slices/locationFiltersSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    projects: projectsReducer,
    tasks: tasksReducer,
    staff: staffReducer,
    geofences: geofenceReducer,
    projectFilters: projectFiltersReducer,
    taskFilters: taskFiltersReducer,
    staffFilters: staffFiltersReducer,
    locationFilters: locationFiltersReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ["auth/setCredentials"],
      },
    }).concat(apiMiddleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;