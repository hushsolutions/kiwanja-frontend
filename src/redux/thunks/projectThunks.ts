/* eslint-disable @typescript-eslint/no-explicit-any */
import { createAsyncThunk } from "@reduxjs/toolkit";
import { 
  projectService, 
  ProjectCreateData, 
  ProjectUpdateData,
  ProjectFiltersParams 
} from "@/services/projectService";
import { 
  setLoading, 
  setError, 
  setProjects, 
  setCurrentProject,
  addProject,
  updateProject as updateProjectInStore,
  removeProject 
} from "@/redux/slices/projectsSlice";

export const fetchProjects = createAsyncThunk(
  "projects/fetchProjects",
  async (filters: ProjectFiltersParams = {}, { dispatch }) => {
    try {
      dispatch(setLoading(true));
      const projectsData = await projectService.getProjects(filters);
      
      // Check if the response is in the expected format
      if (projectsData && ('items' in projectsData)) {
        dispatch(setProjects(projectsData));
        return projectsData.items;
      } else {
        // If the API returns just an array directly
        dispatch(setProjects(projectsData));
        return projectsData;
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || "Failed to fetch projects";
      dispatch(setError(errorMessage));
      throw error;
    }
  }
);

export const fetchProjectById = createAsyncThunk(
  "projects/fetchProjectById",
  async (id: string, { dispatch }) => {
    try {
      dispatch(setLoading(true));
      const project = await projectService.getProjectById(id);
      dispatch(setCurrentProject(project));
      return project;
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || `Failed to fetch project ${id}`;
      dispatch(setError(errorMessage));
      throw error;
    }
  }
);

export const createProject = createAsyncThunk(
  "projects/createProject",
  async (projectData: ProjectCreateData, { dispatch }) => {
    try {
      dispatch(setLoading(true));
      const newProject = await projectService.createProject(projectData);
      dispatch(addProject(newProject));
      return newProject;
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || "Failed to create project";
      dispatch(setError(errorMessage));
      throw error;
    }
  }
);

export const updateProject = createAsyncThunk(
  "projects/updateProject",
  async (
    { id, ...projectData }: ProjectUpdateData, 
    { dispatch }
  ) => {
    try {
      dispatch(setLoading(true));
      const updatedProject = await projectService.updateProject(id, { id, ...projectData });
      dispatch(updateProjectInStore(updatedProject));
      return updatedProject;
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || `Failed to update project ${id}`;
      dispatch(setError(errorMessage));
      throw error;
    }
  }
);

export const deleteProject = createAsyncThunk(
  "projects/deleteProject",
  async (id: string, { dispatch }) => {
    try {
      dispatch(setLoading(true));
      await projectService.deleteProject(id);
      dispatch(removeProject(id));
      return id;
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || `Failed to delete project ${id}`;
      dispatch(setError(errorMessage));
      throw error;
    }
  }
);

export const addMemberToProject = createAsyncThunk(
  "projects/addMember",
  async (
    { projectId, userId }: { projectId: string; userId: string }, 
    { dispatch }
  ) => {
    try {
      dispatch(setLoading(true));
      const updatedProject = await projectService.addMemberToProject(projectId, userId);
      dispatch(updateProjectInStore(updatedProject));
      return updatedProject;
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || `Failed to add member to project ${projectId}`;
      dispatch(setError(errorMessage));
      throw error;
    }
  }
);

export const removeMemberFromProject = createAsyncThunk(
  "projects/removeMember",
  async (
    { projectId, userId }: { projectId: string; userId: string }, 
    { dispatch }
  ) => {
    try {
      dispatch(setLoading(true));
      const updatedProject = await projectService.removeMemberFromProject(projectId, userId);
      dispatch(updateProjectInStore(updatedProject));
      return updatedProject;
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || `Failed to remove member from project ${projectId}`;
      dispatch(setError(errorMessage));
      throw error;
    }
  }
);

export const fetchProjectStats = createAsyncThunk(
  "projects/fetchStats",
  async (projectId: string, { dispatch }) => {
    try {
      dispatch(setLoading(true));
      const stats = await projectService.getProjectStats(projectId);
      return stats;
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || `Failed to fetch stats for project ${projectId}`;
      dispatch(setError(errorMessage));
      throw error;
    } finally {
      dispatch(setLoading(false));
    }
  }
);