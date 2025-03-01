/* eslint-disable @typescript-eslint/no-explicit-any */
import api from "@/lib/utils/api";

export const projectService = {
  getProjects: async (filters: any = {}) => {
    const response = await api.get("/api/v1/projects", { params: filters });
    return response.data;
  },
  
  getProjectById: async (id: string) => {
    const response = await api.get(`/api/v1/projects/${id}`);
    return response.data;
  },
  
  createProject: async (projectData: any) => {
    const response = await api.post("/api/v1/projects", projectData);
    return response.data;
  },
  
  updateProject: async (id: string, projectData: any) => {
    const response = await api.put(`/api/v1/projects/${id}`, projectData);
    return response.data;
  },
  
  deleteProject: async (id: string) => {
    const response = await api.delete(`/api/v1/projects/${id}`);
    return response.data;
  }
};