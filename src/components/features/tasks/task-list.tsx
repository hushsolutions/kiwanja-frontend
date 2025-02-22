/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { mockTasks } from "@/data/mock-tasks";
import { useFilteredTasks } from "@/hooks/use-filtered-tasks";
import { Button } from "@/components/ui/button";
import { Clock, Users, MoreVertical } from "lucide-react";
import { TaskDetails } from "./task-details";

export function TaskList() {
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const filteredTasks = useFilteredTasks(mockTasks);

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

  return (
    <div className="space-y-4">
      {filteredTasks.map((task) => (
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
                <span>{new Date(task.dueDate).toLocaleDateString()}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center">
                  <Users className="h-4 w-4 text-primary" />
                </div>
                <span className="text-sm">
                  {task.assignedTo.length} members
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

      {filteredTasks.length === 0 && (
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
