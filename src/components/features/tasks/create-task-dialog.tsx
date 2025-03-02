 
import { useState, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { selectAllProjects } from "@/redux/selectors/projectSelectors";
import { fetchProjects } from "@/redux/thunks/projectThunks";
import { selectAllStaff } from "@/redux/selectors/staffSelectors";
import { fetchStaffList } from "@/redux/thunks/staffThunks";
import { createTask } from "@/redux/thunks/taskThunk";
import { TaskCreateData } from "@/types/task";
import { selectTasksLoading } from "@/redux/selectors/taskSelector";
interface CreateTaskDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectId?: string;
}

export function CreateTaskDialog({
  open,
  onOpenChange,
  projectId,
}: CreateTaskDialogProps) {
  const loading = useAppSelector(selectTasksLoading);
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  const [formData, setFormData] = useState<TaskCreateData>({
    title: "",
    description: "",
    priority: "low",
    status: "pending",
    start_date: "",
    due_date: "",
    assigned_to: [],
    project_id: projectId || "",
  });
  const dispatch = useAppDispatch();
  const projects = useAppSelector(selectAllProjects);
  const staff = useAppSelector(selectAllStaff);

  useEffect(() => {
    dispatch(fetchProjects({}));
    dispatch(fetchStaffList({}));
  }, [dispatch]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log(formData);
    dispatch(createTask(formData));
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New Task</DialogTitle>
          <DialogDescription>
            Add a new task and assign it to team members.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6 py-4">
          <div className="grid gap-6">
            <div className="space-y-2">
              <Label>Task Title</Label>
              <Input required placeholder="Enter task title" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} />
            </div>

            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea
                placeholder="Enter task description"
                className="min-h-[100px]"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Priority</Label>
                <Select value={formData.priority} onValueChange={(value) => setFormData({ ...formData, priority: value as "low" | "medium" | "high" })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value as "pending" | "in_progress" | "completed" | "blocked" })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="in_progress">In Progress</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="blocked">Blocked</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Start Date</Label>
                <Input type="date" required value={formData.start_date} onChange={(e) => setFormData({ ...formData, start_date: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Due Date</Label>
                <Input type="date" required value={formData.due_date} onChange={(e) => setFormData({ ...formData, due_date: e.target.value })} />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Assign Members</Label>
              <Select
                onValueChange={(value) => {
                  if (!selectedMembers.includes(value)) {
                    const updatedMembers = [...selectedMembers, value];
                    setSelectedMembers(updatedMembers);
                    setFormData({ ...formData, assigned_to: updatedMembers });
                  }
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select members" />
                </SelectTrigger>
                <SelectContent>
                  {staff.map((member) => (
                    <SelectItem key={member.id} value={member.id}>
                      {member.user_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Selected Members */}
              <div className="mt-2 space-y-2">
                {selectedMembers.map((memberId) => {
                  const member = staff.find((m) => m.id === memberId);
                  return (
                    <div
                      key={memberId}
                      className="flex items-center justify-between py-2 px-3 bg-accent rounded-lg"
                    >
                      <span>{member ? member.user_name : "Unknown Member"}</span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-8 text-destructive hover:text-destructive"
                        onClick={() => {
                          const updatedMembers = selectedMembers.filter((id) => id !== memberId);
                          setSelectedMembers(updatedMembers);
                          setFormData({ ...formData, assigned_to: updatedMembers });
                        }}
                      >
                        Remove
                      </Button>
  
                    </div>
                  );
                })}
              </div>
            </div>

              <div className="space-y-2">
                <Label>Project</Label>
                <Select
                  value={formData.project_id}
                  onValueChange={(value) => setFormData({ ...formData, project_id: value })}
                >

                  <SelectTrigger>
                    <SelectValue placeholder="Select project" />
                  </SelectTrigger>
                  <SelectContent>
                    {projects.map((project) => (
                      <SelectItem key={project.id} value={project.id}>
                        {project.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                  </Select>
              </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Creating..." : "Create Task"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
