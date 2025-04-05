import { Task } from "@/types/task";
import { TaskFilters } from "@/types/filters";

export function filterTasks(tasks: Task[], filters: TaskFilters) {
  return tasks.filter((task) => {
    // Search filter
    if (
      filters.search &&
      !task.title.toLowerCase().includes(filters.search.toLowerCase()) &&
      !task.description?.toLowerCase().includes(filters.search.toLowerCase())
    ) {
      return false;
    }

    // Status filter
    if (filters.status !== "all" && task.status !== filters.status) {
      return false;
    }

    // Priority filter
    if (filters.priority !== "all" && task.priority !== filters.priority) {
      return false;
    }

    // Project filter
    if (filters.project !== "all" && task.projectId !== filters.project) {
      return false;
    }

    // Assignee filter
    if (
      filters.assignee !== "all"
      //  && task.assignedTo.includes(filters.assignee)
    ) 
    {
      return false;
    }

    return true;
  });
}
