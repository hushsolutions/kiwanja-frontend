import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import {
  setTaskSearch,
  setTaskStatus,
  setTaskPriority,
  setTaskAssignee,
  setTaskProject,
} from "@/redux/slices/taskFiltersSlice";
import {
  selectTaskSearch,
  selectTaskStatus,
  selectTaskPriority,
  selectTaskProject,
  selectTaskAssignee,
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
import { mockProjects } from "@/data/mock-projects";

const staffMembers = [
  { id: "1", name: "Sarah Wilson" },
  { id: "2", name: "Mike Johnson" },
  { id: "3", name: "Emma Davis" },
  { id: "4", name: "John Smith" },
  { id: "5", name: "Lisa Brown" },
];

export function TaskFilters() {
  const dispatch = useAppDispatch();

  const searchQuery = useAppSelector(selectTaskSearch);
  const status = useAppSelector(selectTaskStatus);
  const priority = useAppSelector(selectTaskPriority);
  const project = useAppSelector(selectTaskProject);
  const assignee = useAppSelector(selectTaskAssignee);

  return (
    <div className="flex flex-col sm:flex-row gap-4">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search tasks..."
          value={searchQuery}
          onChange={(e) => dispatch(setTaskSearch(e.target.value))}
          className="pl-9"
        />
      </div>
      <div className="flex gap-2">
        <Select
          value={status}
          onValueChange={(
            value: "all" | "completed" | "pending" | "in_progress" | "blocked",
          ) => dispatch(setTaskStatus(value))}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="in_progress">In Progress</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="blocked">Blocked</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={priority}
          onValueChange={(value: "all" | "high" | "medium" | "low") =>
            dispatch(setTaskPriority(value))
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
          value={project}
          onValueChange={(value) => dispatch(setTaskProject(value))}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Project" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Projects</SelectItem>
            {mockProjects.map((project) => (
              <SelectItem key={project.id} value={project.id}>
                {project.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={assignee}
          onValueChange={(value) => dispatch(setTaskAssignee(value))}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Assignee" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Staff</SelectItem>
            {staffMembers.map((staff) => (
              <SelectItem key={staff.id} value={staff.id}>
                {staff.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
