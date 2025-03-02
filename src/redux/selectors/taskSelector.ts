import { RootState } from "@/redux/store";

// Base selectors
export const selectTasksState = (state: RootState) => state.tasks;
export const selectAllTasks = (state: RootState) => state.tasks.tasks;
export const selectCurrentTask = (state: RootState) => state.tasks.currentTask;
export const selectTasksLoading = (state: RootState) => state.tasks.loading;
export const selectTasksError = (state: RootState) => state.tasks.error;

// Derived selectors
export const selectTaskById = (state: RootState, taskId: string) => 
  state.tasks.tasks.find(task => task.id === taskId);

export const selectTasksByProject = (state: RootState, projectId: string) => 
  state.tasks.tasks.filter(task => task.projectId === projectId);

export const selectTasksByStatus = (state: RootState, status: string) => 
  state.tasks.tasks.filter(task => task.status === status);

export const selectTasksByPriority = (state: RootState, priority: string) => 
  state.tasks.tasks.filter(task => task.priority === priority);

export const selectTasksByUser = (state: RootState, userId: string) => 
  state.tasks.tasks.filter(task => task.assigned_to?.includes(userId));

export const selectTasksCount = (state: RootState) => state.tasks.tasks.length;

export const selectTasksGroupedByStatus = (state: RootState) => {
  const tasks = state.tasks.tasks;
  return {
    pending: tasks.filter(task => task.status === 'pending'),
    in_progress: tasks.filter(task => task.status === 'in_progress'),
    completed: tasks.filter(task => task.status === 'completed'),
    blocked: tasks.filter(task => task.status === 'blocked'),
  };
};

export const selectTaskStats = (state: RootState) => {
  const tasks = state.tasks.tasks;
  
  if (!tasks.length) return {
    total: 0,
    completed: 0,
    pending: 0,
    in_progress: 0,
    blocked: 0,
    completion_rate: 0
  };
  
  const completed = tasks.filter(task => task.status === 'completed').length;
  const pending = tasks.filter(task => task.status === 'pending').length;
  const in_progress = tasks.filter(task => task.status === 'in_progress').length;
  const blocked = tasks.filter(task => task.status === 'blocked').length;
  
  return {
    total: tasks.length,
    completed,
    pending,
    in_progress,
    blocked,
    completion_rate: (completed / tasks.length) * 100
  };
};