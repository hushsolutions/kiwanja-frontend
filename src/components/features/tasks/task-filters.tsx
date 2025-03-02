import { useEffect, useState } from "react";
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
import { fetchProjects } from "@/redux/thunks/projectThunks";
import { selectAllProjects } from "@/redux/selectors/projectSelectors";
import { Search, Loader2 } from "lucide-react";
import api from "@/lib/utils/api";

interface StaffMember {
  id: string;
  user_name: string;
  user_email?: string;
  department?: string;
}

export function TaskFilters() {
  const dispatch = useAppDispatch();
  const [staffMembers, setStaffMembers] = useState<StaffMember[]>([]);
  const [staffLoading, setStaffLoading] = useState(false);

  const searchQuery = useAppSelector(selectTaskSearch);
  const status = useAppSelector(selectTaskStatus);
  const priority = useAppSelector(selectTaskPriority);
  const project = useAppSelector(selectTaskProject);
  const assignee = useAppSelector(selectTaskAssignee);
  
  // Fetch projects from Redux store
  const projects = useAppSelector(selectAllProjects);

  // Fetch projects on component mount
  useEffect(() => {
    dispatch(fetchProjects({}));
  }, [dispatch]);

  // Fetch staff members
  useEffect(() => {
    const fetchStaffMembers = async () => {
      try {
        setStaffLoading(true);
        // Using the staff API endpoint to get all active staff members
        const response = await api.get("/api/v1/staff", { 
          params: { status: "active", page_size: 100 }
        });
        
        if (response.data && response.data.items) {
          setStaffMembers(response.data.items);
        }
      } catch (error) {
        console.error("Failed to fetch staff members:", error);
      } finally {
        setStaffLoading(false);
      }
    };

    fetchStaffMembers();
  }, []);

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
            {projects.map((proj) => (
              <SelectItem key={proj.id} value={proj.id}>
                {proj.name}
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
            {staffLoading ? (
              <div className="flex items-center justify-center py-2">
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                <span>Loading...</span>
              </div>
            ) : (
              staffMembers.map((staff) => (
                <SelectItem key={staff.id} value={staff.id}>
                  {staff.user_name}
                </SelectItem>
              ))
            )}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}