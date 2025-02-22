/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Clock, Users, MoreVertical, Plus } from "lucide-react";
import { TaskDetails } from "./task-details";

// Mock data
const mockTasks = {
  pending: [
    {
      id: "1",
      title: "Initial site survey",
      description: "Conduct preliminary site survey and documentation",
      priority: "high",
      dueDate: "2024-03-01",
      assignee: { id: "1", name: "Sarah Wilson" },
      project: { id: "1", name: "Site Survey Alpha" },
    },
    // Add more pending tasks...
  ],
  in_progress: [
    {
      id: "2",
      title: "Data analysis",
      description: "Analyze collected survey data",
      priority: "medium",
      dueDate: "2024-03-05",
      assignee: { id: "2", name: "Mike Johnson" },
      project: { id: "1", name: "Site Survey Alpha" },
    },
    // Add more in-progress tasks...
  ],
  completed: [
    {
      id: "3",
      title: "Equipment setup",
      description: "Set up and calibrate survey equipment",
      priority: "high",
      dueDate: "2024-02-28",
      assignee: { id: "3", name: "Emma Davis" },
      project: { id: "1", name: "Site Survey Alpha" },
    },
    // Add more completed tasks...
  ],
  blocked: [
    {
      id: "4",
      title: "Final report",
      description: "Prepare final survey report",
      priority: "medium",
      dueDate: "2024-03-10",
      assignee: { id: "1", name: "Sarah Wilson" },
      project: { id: "1", name: "Site Survey Alpha" },
    },
    // Add more blocked tasks...
  ],
};

export function TaskBoard() {
  const [selectedTask, setSelectedTask] = useState<any>(null);

  const statusColors = {
    pending: "bg-yellow-100 dark:bg-yellow-900",
    in_progress: "bg-blue-100 dark:bg-blue-900",
    completed: "bg-green-100 dark:bg-green-900",
    blocked: "bg-red-100 dark:bg-red-900",
  };

  const renderTaskCard = (task: any) => (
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
            <span>{task.dueDate}</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center">
              <Users className="h-4 w-4 text-primary" />
            </div>
            <span className="text-sm">{task.assignee.name}</span>
          </div>
        </div>
      </div>
    </Card>
  );

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {Object.entries(mockTasks).map(([status, tasks]) => (
          <div key={status} className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div
                  className={`w-2 h-2 rounded-full ${
                    statusColors[status as keyof typeof statusColors]
                  }`}
                />
                <h3 className="font-medium capitalize">
                  {status.replace("_", " ")}
                </h3>
                <span className="text-muted-foreground text-sm">
                  ({tasks.length})
                </span>
              </div>
              <Button variant="ghost" size="sm">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <div className="p-2 rounded-lg bg-accent/50 min-h-[500px]">
              {tasks.map((task) => renderTaskCard(task))}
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
