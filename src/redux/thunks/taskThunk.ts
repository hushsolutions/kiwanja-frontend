/* eslint-disable @typescript-eslint/no-explicit-any */
import { createAsyncThunk } from "@reduxjs/toolkit";
import { TaskCreateData, TaskUpdateData, TaskFiltersParams } from "@/types/task";
import { 
  taskService, 
} from "@/services/taskService";
import { 
  setLoading, 
  setError, 
  setTasks, 
  setCurrentTask,
  addTask,
  updateTask as updateTaskInStore,
  removeTask 
} from "@/redux/slices/tasksSlice";
import api from "@/lib/utils/api";

export const fetchTasks = createAsyncThunk(
  "tasks/fetchTasks",
  async (filters: TaskFiltersParams = {}, { dispatch }) => {
    try {
      dispatch(setLoading(true));
      const tasksData = await taskService.getTasks(filters);
      
      if (tasksData && ('items' in tasksData)) {
        dispatch(setTasks(tasksData));
        return tasksData.items;
      } else {
        dispatch(setTasks(tasksData));
        return tasksData;
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || "Failed to fetch tasks";
      dispatch(setError(errorMessage));
      throw error;
    }
  }
);

export const fetchTaskById = createAsyncThunk(
  "tasks/fetchTaskById",
  async (id: string, { dispatch }) => {
    try {
      dispatch(setLoading(true));
      const task = await taskService.getTaskById(id);
      dispatch(setCurrentTask(task));
      return task;
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || `Failed to fetch task ${id}`;
      dispatch(setError(errorMessage));
      throw error;
    }
  }
);

export const createTask = createAsyncThunk(
  "tasks/createTask",
  async (taskData: TaskCreateData, { dispatch }) => {
    try {
      dispatch(setLoading(true));
      const newTask = await taskService.createTask(taskData);
      dispatch(addTask(newTask));
      return newTask;
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || "Failed to create task";
      dispatch(setError(errorMessage));
      throw error;
    }
  }
);

export const updateTask = createAsyncThunk(
  "tasks/updateTask",
  async (
    { id, ...taskData }: TaskUpdateData, 
    { dispatch }
  ) => {
    try {
      dispatch(setLoading(true));
      const updatedTask = await taskService.updateTask(id, { id, ...taskData });
      dispatch(updateTaskInStore(updatedTask));
      return updatedTask;
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || `Failed to update task ${id}`;
      dispatch(setError(errorMessage));
      throw error;
    }
  }
);

export const deleteTask = createAsyncThunk(
  "tasks/deleteTask",
  async (id: string, { dispatch }) => {
    try {
      dispatch(setLoading(true));
      await taskService.deleteTask(id);
      dispatch(removeTask(id));
      return id;
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || `Failed to delete task ${id}`;
      dispatch(setError(errorMessage));
      throw error;
    }
  }
);

export const assignUserToTask = createAsyncThunk(
  "tasks/assignUser",
  async (
    { taskId, userId }: { taskId: string; userId: string }, 
    { dispatch }
  ) => {
    try {
      dispatch(setLoading(true));
      const updatedTask = await taskService.assignUserToTask(taskId, userId);
      dispatch(updateTaskInStore(updatedTask));
      return updatedTask;
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || `Failed to assign user to task ${taskId}`;
      dispatch(setError(errorMessage));
      throw error;
    }
  }
);

export const unassignUserFromTask = createAsyncThunk(
  "tasks/unassignUser",
  async (
    { taskId, userId }: { taskId: string; userId: string }, 
    { dispatch }
  ) => {
    try {
      dispatch(setLoading(true));
      const updatedTask = await taskService.unassignUserFromTask(taskId, userId);
      dispatch(updateTaskInStore(updatedTask));
      return updatedTask;
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || `Failed to unassign user from task ${taskId}`;
      dispatch(setError(errorMessage));
      throw error;
    }
  }
);

export const addTaskComment = createAsyncThunk(
  "tasks/addComment",
  async (
    { taskId, content }: { taskId: string; content: string }, 
    { dispatch }
  ) => {
    try {
      dispatch(setLoading(true));
      const comment = await taskService.addComment(taskId, content);
      
      // Fetch the updated task after adding comment
      const updatedTask = await taskService.getTaskById(taskId);
      if (updatedTask) {
        dispatch(updateTaskInStore(updatedTask));
      }
      
      return comment;
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || `Failed to add comment to task ${taskId}`;
      dispatch(setError(errorMessage));
      throw error;
    } finally {
      dispatch(setLoading(false));
    }
  }
);

export const bulkUpdateTaskStatus = createAsyncThunk(
  "tasks/bulkUpdateStatus",
  async (
    { taskIds, status }: { taskIds: string[]; status: string }, 
    { dispatch }
  ) => {
    try {
      dispatch(setLoading(true));
      const result = await taskService.bulkUpdateStatus(taskIds, status);
      
      // Refresh tasks after bulk update
      dispatch(fetchTasks({}));
      
      return result;
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || "Failed to bulk update tasks";
      dispatch(setError(errorMessage));
      throw error;
    }
  }
);

export const completeTask = createAsyncThunk(
  'tasks/complete',
  async ({ taskId, formData }: { taskId: string, formData: FormData }, { rejectWithValue }) => {
    try {
        // Ensure FormData is properly formatted as per API documentation
        // API expects multipart/form-data with fields: comment, contacts (JSON string), photos (files)
        
        const response = await api.post(`/api/v1/tasks/${taskId}/complete`, formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });
        return response.data;
      } catch (error: unknown) {
        if (error instanceof Error && 'response' in error) {
          const axiosError = error as { response?: { data: unknown } };
          return rejectWithValue(axiosError.response?.data || 'Failed to complete task');
        }
        return rejectWithValue('Failed to complete task');
      }
    }
  );