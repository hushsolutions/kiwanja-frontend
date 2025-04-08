import api from "@/lib/utils/api";

export interface ProjectCreateData {
  name: string;
  description: string;
  status: "active" | "on_hold" | "completed" | "delayed";
  priority: "high" | "medium" | "low";
  location?: string;
  start_date: string;
  end_date: string;
  managerId?: string;
  members?: string[];
}

export interface ProjectUpdateData extends Partial<ProjectCreateData> {
  id: string;
  progress?: number;
}

export interface ProjectFiltersParams {
  status?: string;
  priority?: string;
  search?: string;
  sort_by?: string;
  page?: number;
  limit?: number;
}


export const projectService = {
  getProjects: async (filters: ProjectFiltersParams = {}) => {
    try {
      const response = await api.get("https://backend.kiwanja.co.ke/api/v1/projects", { params: filters });
      // console.log(response.data);
      return response.data;
    } catch (error) {
      console.error("Failed to fetch projects:", error);
      throw error;
    }
  },
  
  getProjectById: async (id: string) => {
    try {
      const response = await api.get(`/api/v1/projects/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Failed to fetch project with ID ${id}:`, error);
      throw error;
    }
  },
  
  createProject: async (projectData: ProjectCreateData) => {
    try {
      const response = await api.post("/api/v1/projects", projectData);
      return response.data;
    } catch (error) {
      console.error("Failed to create project:", error);
      throw error;
    }
  },
  
  updateProject: async (id: string, projectData: ProjectUpdateData) => {
    try {
      const response = await api.put(`/api/v1/projects/${id}`, projectData);
      return response.data;
    } catch (error) {
      console.error(`Failed to update project with ID ${id}:`, error);
      throw error;
    }
  },
  
  deleteProject: async (id: string) => {
    try {
      const response = await api.delete(`/api/v1/projects/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Failed to delete project with ID ${id}:`, error);
      throw error;
    }
  },

  // Project team management
  addMemberToProject: async (projectId: string, userId: string) => {
    try {
      const response = await api.post(`/api/v1/projects/${projectId}/members`, { userId });
      return response.data;
    } catch (error) {
      console.error(`Failed to add member to project ${projectId}:`, error);
      throw error;
    }
  },

  removeMemberFromProject: async (projectId: string, userId: string) => {
    try {
      const response = await api.delete(`/api/v1/projects/${projectId}/members/${userId}`);
      return response.data;
    } catch (error) {
      console.error(`Failed to remove member from project ${projectId}:`, error);
      throw error;
    }
  },

  // Project statistics
  getProjectStats: async (projectId: string) => {
    try {
      const response = await api.get(`/api/v1/projects/${projectId}/stats`);
      return response.data;
    } catch (error) {
      console.error(`Failed to fetch stats for project ${projectId}:`, error);
      throw error;
    }
  }
};