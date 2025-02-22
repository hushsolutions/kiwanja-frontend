import { Project } from "@/types/project";
import { ProjectFilters } from "@/types/filters";

export function filterProjects(projects: Project[], filters: ProjectFilters) {
  return projects
    .filter((project) => {
      // Search filter
      if (
        filters.search &&
        !project.name.toLowerCase().includes(filters.search.toLowerCase()) &&
        !project.description
          ?.toLowerCase()
          .includes(filters.search.toLowerCase())
      ) {
        return false;
      }

      // Status filter
      if (filters.status !== "all" && project.status !== filters.status) {
        return false;
      }

      // Priority filter
      if (filters.priority !== "all" && project.priority !== filters.priority) {
        return false;
      }

      return true;
    })
    .sort((a, b) => {
      switch (filters.sortBy) {
        case "name":
          return a.name.localeCompare(b.name);
        case "deadline":
          return new Date(a.endDate).getTime() - new Date(b.endDate).getTime();
        case "recent":
        default:
          return (
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
      }
    });
}
