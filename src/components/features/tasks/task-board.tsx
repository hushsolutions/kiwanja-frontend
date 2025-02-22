/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Clock, Users, MoreVertical } from "lucide-react";
import { TaskDetails } from "./task-details";
import { mockTasks } from "@/data/mock-tasks";
import { useFilteredTasks } from "@/hooks/use-filtered-tasks";

export function TaskBoard() {
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const filteredTasks = useFilteredTasks(mockTasks);

  // Group tasks by status
  const groupedTasks = filteredTasks.reduce((acc, task) => {
    if (!acc[task.status]) {
      acc[task.status] = [];
    }
    acc[task.status].push(task);
    return acc;
  }, {} as Record<string, typeof mockTasks>);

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

  const getStatusTitle = (status: string) => {
    switch (status) {
      case "pending":
        return "To Do";
      case "in_progress":
        return "In Progress";
      case "completed":
        return "Done";
      case "blocked":
        return "Blocked";
      default:
        return status;
    }
  };

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {["pending", "in_progress", "completed", "blocked"].map((status) => (
          <div key={status} className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div
                  className={`w-2 h-2 rounded-full ${getStatusColor(status)}`}
                />
                <h3 className="font-medium capitalize">
                  {getStatusTitle(status)}
                </h3>
                <span className="text-muted-foreground text-sm">
                  ({groupedTasks[status]?.length || 0})
                </span>
              </div>
            </div>
            <div className="p-2 rounded-lg bg-accent/50 min-h-[500px]">
              {groupedTasks[status]?.map((task) => (
                <Card
                  key={task.id}
                  className="mb-3 hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => setSelectedTask(task)}
                >
                  <div className="p-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-medium">{task.title}</h3>
                      <Button variant="ghost" size="sm">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                      {task.description}
                    </p>
                    <div className="flex items-center gap-4 mt-4">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Clock className="h-4 w-4" />
                        <span>
                          {new Date(task.dueDate).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center">
                          <Users className="h-4 w-4 text-primary" />
                        </div>
                        <span className="text-sm">
                          {task.assignedTo.length}
                        </span>
                      </div>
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

              {!groupedTasks[status]?.length && (
                <div className="flex items-center justify-center h-20 text-sm text-muted-foreground">
                  No tasks
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {selectedTask && (
        <TaskDetails
          task={selectedTask}
          open={!!selectedTask}
          onOpenChange={(open) => !open && setSelectedTask(null)}
        />
      )}
    </>
  );
}
