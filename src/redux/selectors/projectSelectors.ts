import { RootState } from "@/redux/store";

// Base selectors
export const selectProjectsState = (state: RootState) => state.projects;
export const selectAllProjects = (state: RootState) => state.projects.projects || [];
export const selectCurrentProject = (state: RootState) => state.projects.currentProject;
export const selectProjectsLoading = (state: RootState) => state.projects.loading;
export const selectProjectsError = (state: RootState) => state.projects.error;

// Derived selectors
export const selectProjectById = (state: RootState, projectId: string) => 
  state.projects.projects.find(project => project.id === projectId);

export const selectActiveProjects = (state: RootState) => 
  (state.projects.projects || []).filter(project => project.status === 'active');

export const selectCompletedProjects = (state: RootState) => 
  (state.projects.projects || []).filter(project => project.status === 'completed');

export const selectProjectsByPriority = (state: RootState, priority: string) => 
  (state.projects.projects || []).filter(project => project.priority === priority);

export const selectProjectProgress = (state: RootState) => {
  const projects = state.projects.projects || [];
  if (projects.length === 0) return 0;
  
  const totalProgress = projects.reduce((sum, project) => sum + project.progress, 0);
  return totalProgress / projects.length;
};

export const selectProjectsCount = (state: RootState) => 
  (state.projects.projects || []).length;

export const selectProjectsStats = (state: RootState) => {
  const projects = state.projects.projects || [];
  
  const statusCount = {
    active: 0,
    on_hold: 0,
    completed: 0,
    delayed: 0
  };
  
  const priorityCount = {
    high: 0,
    medium: 0,
    low: 0
  };
  
  projects.forEach(project => {
    // Count by status
    if (project.status === 'active') statusCount.active += 1;
    else if (project.status === 'on_hold') statusCount.on_hold += 1;
    else if (project.status === 'completed') statusCount.completed += 1;
    else if (project.status === 'delayed') statusCount.delayed += 1;
    
    // Count by priority
    if (project.priority === 'high') priorityCount.high += 1;
    else if (project.priority === 'medium') priorityCount.medium += 1;
    else if (project.priority === 'low') priorityCount.low += 1;
  });
  
  return {
    totalProjects: projects.length,
    byStatus: statusCount,
    byPriority: priorityCount
  };
};