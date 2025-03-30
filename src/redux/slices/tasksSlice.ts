import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Task } from "@/types/task";
import { TaskState } from "@/types/redux/state";
import { completeTask } from "../thunks/taskThunk";

const initialState: TaskState = {
  tasks: [],
  currentTask: null,
  loading: false,
  error: null,
};

const tasksSlice = createSlice({
  name: "tasks",
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
      state.loading = false;
    },
    setTasks: (state, action: PayloadAction<Task[] | { items: Task[]; total: number }>) => {
      if (Array.isArray(action.payload)) {
        state.tasks = action.payload;
      } else {
        // Handle API response with items and total format
        state.tasks = action.payload.items;
      }
      state.loading = false;
      state.error = null;
    },
    setCurrentTask: (state, action: PayloadAction<Task | null>) => {
      state.currentTask = action.payload;
      state.loading = false;
      state.error = null;
    },
    addTask: (state, action: PayloadAction<Task>) => {
      if (!Array.isArray(state.tasks)) {
        state.tasks = [];
      }
      state.tasks.push(action.payload);
      state.loading = false;
      state.error = null;
    },
    updateTask: (state, action: PayloadAction<Task>) => {
      if (!Array.isArray(state.tasks)) {
        state.tasks = [];
        return;
      }
      
      const index = state.tasks.findIndex(
        (task) => task.id === action.payload.id
      );
      if (index !== -1) {
        state.tasks[index] = action.payload;
      }
      
      // Also update current task if it's the same
      if (state.currentTask?.id === action.payload.id) {
        state.currentTask = action.payload;
      }
      
      state.loading = false;
      state.error = null;
    },
    removeTask: (state, action: PayloadAction<string>) => {
      if (!Array.isArray(state.tasks)) {
        state.tasks = [];
        return;
      }
      
      state.tasks = state.tasks.filter(
        (task) => task.id !== action.payload
      );
      
      // Clear current task if it was the one removed
      if (state.currentTask?.id === action.payload) {
        state.currentTask = null;
      }
      
      state.loading = false;
      state.error = null;
    },
    clearTasks: (state) => {
      state.tasks = [];
      state.currentTask = null;
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
    .addCase(completeTask.pending, (state) => {
      state.loading = true;
      state.error = null;
    })
    .addCase(completeTask.fulfilled, (state, action) => {
      state.loading = false;
      state.tasks = state.tasks.map(task => 
        task.id === action.payload.id ? action.payload : task
      );
      // If the current task is the one being completed, update it
      if (state.currentTask && state.currentTask.id === action.payload.id) {
        state.currentTask = action.payload;
      }
    })
    .addCase(completeTask.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });
  },
});

export const {
  setLoading,
  setError,
  setTasks,
  setCurrentTask,
  addTask,
  updateTask,
  removeTask,
  clearTasks,
} = tasksSlice.actions;

export default tasksSlice.reducer;