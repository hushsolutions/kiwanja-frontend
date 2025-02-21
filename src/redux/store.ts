// src/redux/store.ts
import { configureStore } from "@reduxjs/toolkit";
import { apiMiddleware } from "./middleware/api";
import authReducer from "./slices/authSlice";
// import projectReducer from "./slices/projectSlice";
// import staffReducer from "./slices/staffSlice";
// import taskReducer from "./slices/taskSlice";
// import uiReducer from "./slices/uiSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    // projects: projectReducer,
    // staff: staffReducer,
    // tasks: taskReducer,
    // ui: uiReducer,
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
