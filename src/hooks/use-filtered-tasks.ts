import { useAppSelector } from "@/redux/hooks";
import { selectTaskFilters } from "@/redux/selectors/filtersSelectors";
import { filterTasks } from "@/lib/utils/task-filters";
import { Task } from "@/types/task";

export function useFilteredTasks(tasks: Task[]) {
  const filters = useAppSelector(selectTaskFilters);
  return filterTasks(tasks, filters);
}
