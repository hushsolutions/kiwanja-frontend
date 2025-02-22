import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import {
  setProjectSearch,
  setProjectStatus,
  setPriority,
  setSortBy,
} from "@/redux/slices/projectFiltersSlice";
import {
  selectProjectSearch,
  selectProjectStatus,
  selectProjectPriority,
  selectProjectSortBy,
} from "@/redux/selectors/filtersSelectors";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search } from "lucide-react";

export function ProjectFilters() {
  const dispatch = useAppDispatch();

  const searchQuery = useAppSelector(selectProjectSearch);
  const status = useAppSelector(selectProjectStatus);
  const priority = useAppSelector(selectProjectPriority);
  const sortBy = useAppSelector(selectProjectSortBy);

  return (
    <div className="flex flex-col sm:flex-row gap-4">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search projects..."
          value={searchQuery}
          onChange={(e) => dispatch(setProjectSearch(e.target.value))}
          className="pl-9"
        />
      </div>
      <div className="flex gap-2">
        <Select
          value={status}
          onValueChange={(
            value: "all" | "active" | "on_hold" | "completed" | "delayed",
          ) => dispatch(setProjectStatus(value))}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="on_hold">On Hold</SelectItem>
            <SelectItem value="delayed">Delayed</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={priority}
          onValueChange={(value: "all" | "high" | "medium" | "low") =>
            dispatch(setPriority(value))
          }
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Priority" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Priorities</SelectItem>
            <SelectItem value="high">High</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="low">Low</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={sortBy}
          onValueChange={(value: "recent" | "name" | "deadline") =>
            dispatch(setSortBy(value))
          }
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="recent">Most Recent</SelectItem>
            <SelectItem value="name">Name</SelectItem>
            <SelectItem value="deadline">Deadline</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
