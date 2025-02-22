// src/hooks/use-filtered-projects.ts
import { useAppSelector } from "@/redux/hooks";
import { selectProjectFilters } from "@/redux/selectors/filtersSelectors";
import { filterProjects } from "@/lib/utils/project-filters";
import { Project } from "@/types/project";
import { ProjectFilters } from "@/types/filters";

export function useFilteredProjects(projects: Project[]) {
  const filters = useAppSelector(selectProjectFilters) as ProjectFilters;
  return filterProjects(projects, filters);
}
