import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import {
  setStaffSearch,
  setStaffStatus,
  setStaffTask,
} from "@/redux/slices/staffFiltersSlice";
import {
  selectStaffSearch,
  selectStaffStatus,
  selectStaffTask,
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
import { mockTasks } from "@/data/mock-tasks";

export function StaffFilters() {
  const dispatch = useAppDispatch();

  const searchQuery = useAppSelector(selectStaffSearch);
  const status = useAppSelector(selectStaffStatus);
  const currentTask = useAppSelector(selectStaffTask);

  return (
    <div className="flex flex-col sm:flex-row gap-4">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search staff..."
          value={searchQuery}
          onChange={(e) => dispatch(setStaffSearch(e.target.value))}
          className="pl-9"
        />
      </div>
      <div className="flex gap-2">
        <Select
          value={status}
          onValueChange={(value: "all" | "active" | "inactive" | "on_leave") =>
            dispatch(setStaffStatus(value))
          }
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="inactive">Inactive</SelectItem>
            <SelectItem value="on_leave">On Leave</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={currentTask}
          onValueChange={(value) => dispatch(setStaffTask(value))}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter by task" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Tasks</SelectItem>
            {mockTasks.map((task) => (
              <SelectItem key={task.id} value={task.id}>
                {task.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
