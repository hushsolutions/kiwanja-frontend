import api from "@/lib/utils/api";
import { TaskFiltersParams, TaskCreateData, TaskUpdateData } from "@/types/task";



export const taskService = {
  getTasks: async (filters: TaskFiltersParams = {}) => {
    try {
      const response = await api.get("/api/v1/tasks", { params: filters });
      return response.data;
    } catch (error) {
      console.error("Failed to fetch tasks:", error);
      throw error;
    }
  },
  
  getTaskById: async (id: string) => {
    try {
      const response = await api.get(`/api/v1/tasks/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Failed to fetch task with ID ${id}:`, error);
      throw error;
    }
  },
  
  createTask: async (taskData: TaskCreateData) => {
    try {
      const response = await api.post("/api/v1/tasks", taskData);
      return response.data;
    } catch (error) {
      console.error("Failed to create task:", error);
      throw error;
    }
  },
  
  updateTask: async (id: string, taskData: TaskUpdateData) => {
    try {
      const response = await api.put(`/api/v1/tasks/${id}`, taskData);
      return response.data;
    } catch (error) {
      console.error(`Failed to update task with ID ${id}:`, error);
      throw error;
    }
  },
  
  deleteTask: async (id: string) => {
    try {
      const response = await api.delete(`/api/v1/tasks/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Failed to delete task with ID ${id}:`, error);
      throw error;
    }
  },

  // Task assignment
  assignUserToTask: async (taskId: string, userId: string) => {
    try {
      const response = await api.post(`/api/v1/tasks/${taskId}/assign/${userId}`);
      return response.data;
    } catch (error) {
      console.error(`Failed to assign user to task ${taskId}:`, error);
      throw error;
    }
  },

  unassignUserFromTask: async (taskId: string, userId: string) => {
    try {
      const response = await api.delete(`/api/v1/tasks/${taskId}/assign/${userId}`);
      return response.data;
    } catch (error) {
      console.error(`Failed to unassign user from task ${taskId}:`, error);
      throw error;
    }
  },

  // Task comments
  addComment: async (taskId: string, content: string) => {
    try {
      const response = await api.post(`/api/v1/tasks/${taskId}/comments`, { content });
      return response.data;
    } catch (error) {
      console.error(`Failed to add comment to task ${taskId}:`, error);
      throw error;
    }
  },

  getTaskComments: async (taskId: string) => {
    try {
      const response = await api.get(`/api/v1/tasks/${taskId}/comments`);
      return response.data;
    } catch (error) {
      console.error(`Failed to fetch comments for task ${taskId}:`, error);
      throw error;
    }
  },

  // Task statistics
  getTaskStatistics: async (taskId: string) => {
    try {
      const response = await api.get(`/api/v1/tasks/${taskId}/statistics`);
      return response.data;
    } catch (error) {
      console.error(`Failed to fetch statistics for task ${taskId}:`, error);
      throw error;
    }
  },
  
  // Bulk operations
  bulkUpdateStatus: async (taskIds: string[], status: string) => {
    try {
      const response = await api.post(`/api/v1/tasks/bulk/update-status`, { task_ids: taskIds, status });
      return response.data;
    } catch (error) {
      console.error(`Failed to bulk update task status:`, error);
      throw error;
    }
  },
  
  bulkAssignUsers: async (taskId: string, userIds: string[]) => {
    try {
      const response = await api.post(`/api/v1/tasks/bulk/assign`, { task_id: taskId, user_ids: userIds });
      return response.data;
    } catch (error) {
      console.error(`Failed to bulk assign users to task ${taskId}:`, error);
      throw error;
    }
  }
};