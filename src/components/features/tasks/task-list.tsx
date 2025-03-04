/* eslint-disable @typescript-eslint/no-unused-vars */
import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Clock, Users, MoreVertical, Loader2, AlertCircle } from "lucide-react";
import { TaskDetails } from "./task-details";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { fetchTasks } from "@/redux/thunks/taskThunk";
import { selectAllTasks, selectTasksLoading, selectTasksError } from "@/redux/selectors/taskSelector";
import { selectTaskFilters } from "@/redux/selectors/filtersSelectors";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Task } from "@/types/task";

export function TaskList() {
  const dispatch = useAppDispatch();
  const tasks = useAppSelector(selectAllTasks);
  const loading = useAppSelector(selectTasksLoading);
  const error = useAppSelector(selectTasksError);
  const filters = useAppSelector(selectTaskFilters);

  console.log(tasks);
  
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  // Fetch tasks when component loads or filters change
  useEffect(() => {
    const apiFilters = {
      search: filters.search || undefined,
      status: filters.status !== 'all' ? filters.status : undefined,
      priority: filters.priority !== 'all' ? filters.priority : undefined,
      project_id: filters.project !== 'all' ? filters.project : undefined,
      assigned_to: filters.assignee !== 'all' ? filters.assignee : undefined
    };
    
    dispatch(fetchTasks(apiFilters));
  }, [dispatch, filters]);

  const getStatusColor = (status: string) => {
    const colors = {
      completed: "bg-green-500/10 text-green-500",
      in_progress: "bg-blue-500/10 text-blue-500",
      pending: "bg-yellow-500/10 text-yellow-500",
      blocked: "bg-red-500/10 text-red-500",
    };
    return (
      colors[status as keyof typeof colors] || "bg-gray-500/10 text-gray-500"
    );
  };

  // Show loading state
  if (loading && tasks.length === 0) {
    return (
      <div className="flex justify-center items-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary mr-2" />
        <p>Loading tasks...</p>
      </div>
    );
  }

  // Show error state
  if (error && tasks.length === 0) {
    return (
      <Alert variant="destructive" className="my-4">
        <AlertCircle className="h-4 w-4 mr-2" />
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-4">
      {tasks.map((task) => (
        <Card
          key={task.id}
          className="hover:shadow-md transition-shadow cursor-pointer"
          onClick={() => setSelectedTask(task)}
        >
          <div className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium">{task.title}</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  {task.description}
                </p>
              </div>
              <Button variant="ghost" size="sm">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </div>

            <div className="flex items-center gap-4 mt-4">
              <span
                className={`text-xs px-2 py-1 rounded-full ${getStatusColor(
                  task.status,
                )}`}
              >
                {task.status.replace("_", " ")}
              </span>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Clock className="h-4 w-4" />
                <span>{new Date(task.due_date).toLocaleDateString()}</span>
              </div>
              {/* <div className="flex items-center gap-2">
                <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center">
                  <Users className="h-4 w-4 text-primary" />
                </div>
                <span className="text-sm">
                  {task.assignees?.length || 0} members
                </span>
              </div> */}
              <span
                className={`text-xs px-2 py-1 rounded-full ${getStatusColor(
                  task.priority,
                )}`}
              >
                {task.priority}
              </span>
            </div>
          </div>
        </Card>
      ))}

      {tasks.length === 0 && !loading && (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <p className="text-lg font-medium">No tasks found</p>
          <p className="text-sm text-muted-foreground">
            Try adjusting your filters or search term
          </p>
        </div>
      )}

      {selectedTask && (
        <TaskDetails
          task={selectedTask}
          open={!!selectedTask}
          onOpenChange={(open) => !open && setSelectedTask(null)}
        />
      )}
    </div>
  );
}