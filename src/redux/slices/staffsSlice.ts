import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { StaffState } from "@/types/redux/state";
import { Staff } from "@/types/staff";

const initialState: StaffState = {
  staff: [],
  currentStaff: null,
  loading: false,
  error: null,
};

const staffSlice = createSlice({
  name: "staff",
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
      state.loading = false;
    },
    setStaff: (state, action: PayloadAction<Staff[] | { items: Staff[]; total: number }>) => {
      if (Array.isArray(action.payload)) {
        state.staff = action.payload;
      } else {
        // Handle API response with items and total format
        state.staff = action.payload.items;
      }
      state.loading = false;
      state.error = null;
    },
    setCurrentStaff: (state, action: PayloadAction<Staff | null>) => {
      state.currentStaff = action.payload;
      state.loading = false;
      state.error = null;
    },
    addStaff: (state, action: PayloadAction<Staff>) => {
      if (!Array.isArray(state.staff)) {
        state.staff = [];
      }
      state.staff.push(action.payload);
      state.loading = false;
      state.error = null;
    },
    updateStaff: (state, action: PayloadAction<Staff>) => {
      if (!Array.isArray(state.staff)) {
        state.staff = [];
        return;
      }
      
      const index = state.staff.findIndex(
        (staff) => staff.id === action.payload.id
      );
      if (index !== -1) {
        state.staff[index] = action.payload;
      }
      
      // Also update current staff if it's the same
      if (state.currentStaff?.id === action.payload.id) {
        state.currentStaff = action.payload;
      }
      
      state.loading = false;
      state.error = null;
    },
    removeStaff: (state, action: PayloadAction<string>) => {
      if (!Array.isArray(state.staff)) {
        state.staff = [];
        return;
      }
      
      state.staff = state.staff.filter(
        (staff) => staff.id !== action.payload
      );
      
      // Clear current staff if it was the one removed
      if (state.currentStaff?.id === action.payload) {
        state.currentStaff = null;
      }
      
      state.loading = false;
      state.error = null;
    },
    clearStaff: (state) => {
      state.staff = [];
      state.currentStaff = null;
      state.loading = false;
      state.error = null;
    },
  },
});

export const {
  setLoading,
  setError,
  setStaff,
  setCurrentStaff,
  addStaff,
  updateStaff,
  removeStaff,
  clearStaff,
} = staffSlice.actions;

export default staffSlice.reducer;