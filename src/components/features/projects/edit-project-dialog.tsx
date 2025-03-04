import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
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
import { Calendar } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { updateProject } from "@/redux/thunks/projectThunks";
import { selectProjectsLoading, selectProjectsError } from "@/redux/selectors/projectSelectors";
import { Project } from "@/types/project";

// Form schema for validation
const projectSchema = z.object({
  name: z.string().min(3, "Project name must be at least 3 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  status: z.enum(["active", "on_hold", "completed", "delayed"]),
  priority: z.enum(["high", "medium", "low"]),
  location: z.string().optional(),
  progress: z.number().min(0).max(100).optional(),
  startDate: z.string().refine((date) => !isNaN(Date.parse(date)), {
    message: "Start date is required",
  }),
  endDate: z.string().refine((date) => !isNaN(Date.parse(date)), {
    message: "End date is required",
  }),
}).refine((data) => new Date(data.startDate) <= new Date(data.endDate), {
  message: "End date must be after start date",
  path: ["endDate"],
});

type ProjectFormData = z.infer<typeof projectSchema>;

interface EditProjectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  project: Project;
}

export function EditProjectDialog({
  open,
  onOpenChange,
  project,
}: EditProjectDialogProps) {
  const dispatch = useAppDispatch();
  const loading = useAppSelector(selectProjectsLoading);
  const error = useAppSelector(selectProjectsError);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm<ProjectFormData>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      name: project.name,
      description: project.description || "",
      status: project.status,
      priority: project.priority,
      location: project.location || "",
      progress: project.progress,
      startDate: project.startDate,
      endDate: project.endDate,
    },
  });

  // Update form values when project changes
  useEffect(() => {
    if (project && open) {
      reset({
        name: project.name,
        description: project.description || "",
        status: project.status,
        priority: project.priority,
        location: project.location || "",
        progress: project.progress,
        startDate: project.startDate,
        endDate: project.endDate,
      });
    }
  }, [project, reset, open]);

  const onSubmit = async (data: ProjectFormData) => {
    try {
      await dispatch(updateProject({ 
        id: project.id, 
        ...data 
      })).unwrap();
      
      // Close dialog on success
      onOpenChange(false);
    } catch (error) {
      // Error is handled by the thunk and displayed in the UI
      console.error("Failed to update project:", error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Project</DialogTitle>
          <DialogDescription>Make changes to {project.name}</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 py-4">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="grid gap-6">
            <div className="space-y-2">
              <Label>Project Name</Label>
              <Input 
                {...register("name")} 
                placeholder="Enter project name" 
                disabled={loading}
                className={errors.name ? "border-destructive" : ""}
              />
              {errors.name && (
                <p className="text-sm text-destructive">{errors.name.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea
                {...register("description")}
                placeholder="Enter project description"
                className={`min-h-[100px] ${errors.description ? "border-destructive" : ""}`}
                disabled={loading}
              />
              {errors.description && (
                <p className="text-sm text-destructive">{errors.description.message}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Priority</Label>
                <Select 
                  defaultValue={project.priority} 
                  onValueChange={(value) => setValue("priority", value as "high" | "medium" | "low")}
                  disabled={loading}
                >
                  <SelectTrigger className={errors.priority ? "border-destructive" : ""}>
                    <SelectValue placeholder="Select priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
                {errors.priority && (
                  <p className="text-sm text-destructive">{errors.priority.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label>Status</Label>
                <Select 
                  defaultValue={project.status} 
                  onValueChange={(value) => setValue("status", value as "active" | "on_hold" | "completed" | "delayed")}
                  disabled={loading}
                >
                  <SelectTrigger className={errors.status ? "border-destructive" : ""}>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="on_hold">On Hold</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="delayed">Delayed</SelectItem>
                  </SelectContent>
                </Select>
                {errors.status && (
                  <p className="text-sm text-destructive">{errors.status.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Progress ({watch('progress')}%)</Label>
              <Input 
                type="range" 
                min="0" 
                max="100" 
                step="5"
                {...register("progress", { valueAsNumber: true })} 
                disabled={loading}
                className={errors.progress ? "border-destructive" : ""}
              />
              {errors.progress && (
                <p className="text-sm text-destructive">{errors.progress.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label>Location</Label>
              <Input 
                {...register("location")} 
                placeholder="Enter project location" 
                disabled={loading}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Start Date</Label>
                <div className="relative">
                  <Input 
                    type="date" 
                    {...register("startDate")}
                    className={`w-full ${errors.startDate ? "border-destructive" : ""}`}
                    disabled={loading}
                  />
                  <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                </div>
                {errors.startDate && (
                  <p className="text-sm text-destructive">{errors.startDate.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label>End Date</Label>
                <div className="relative">
                  <Input 
                    type="date" 
                    {...register("endDate")}
                    className={`w-full ${errors.endDate ? "border-destructive" : ""}`}
                    disabled={loading}
                  />
                  <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                </div>
                {errors.endDate && (
                  <p className="text-sm text-destructive">{errors.endDate.message}</p>
                )}
              </div>
            </div>

            {/* <div className="space-y-2">
              <Label>Team Members</Label>
              <div className="bg-muted p-4 rounded-lg">
                <p className="text-sm text-muted-foreground">
                  {project.members && project.members.length > 0 ? (
                    `${project.members.length} members assigned`
                  ) : (
                    "No team members assigned"
                  )}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Team member management will be available in a separate interface
                </p>
              </div>
            </div> */}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}