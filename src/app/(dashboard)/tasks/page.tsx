"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { TaskList } from "@/components/features/tasks/task-list";
import { TaskBoard } from "@/components/features/tasks/task-board";
import {
  TaskFilters,
  type TaskFilters as TaskFiltersType,
} from "@/components/features/tasks/task-filters";
import { TaskAnalytics } from "@/components/features/tasks/task-analytics";
import { CreateTaskDialog } from "@/components/features/tasks/create-task-dialog";
import { LayoutGrid, List, Plus, BarChart2 } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function TasksPage() {
  const [view, setView] = useState<"list" | "board">("board");
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"tasks" | "analytics">("tasks");

  const handleFiltersChange = (filters: TaskFiltersType) => {
    // Apply filters to tasks
    console.log("Filters changed:", filters);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Tasks</h1>
          <p className="text-muted-foreground">
            Manage and track all project tasks
          </p>
        </div>
        <Button onClick={() => setCreateDialogOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          New Task
        </Button>
      </div>

      {/* Main Content */}
      <Tabs
        value={activeTab}
        onValueChange={(value: string) =>
          setActiveTab(value as "tasks" | "analytics")
        }
      >
        <TabsList>
          <TabsTrigger value="tasks" className="flex items-center gap-2">
            <List className="h-4 w-4" />
            Tasks
          </TabsTrigger>
          <TabsTrigger value="analytics" className="flex items-center gap-2">
            <BarChart2 className="h-4 w-4" />
            Analytics
          </TabsTrigger>
        </TabsList>

        <TabsContent value="tasks" className="space-y-6">
          {/* Filters */}
          <TaskFilters onFiltersChange={handleFiltersChange} />

          {/* View Toggle */}
          <div className="flex justify-end gap-2">
            <Button
              variant={view === "list" ? "default" : "outline"}
              size="sm"
              onClick={() => setView("list")}
            >
              <List className="h-4 w-4 mr-2" />
              List
            </Button>
            <Button
              variant={view === "board" ? "default" : "outline"}
              size="sm"
              onClick={() => setView("board")}
            >
              <LayoutGrid className="h-4 w-4 mr-2" />
              Board
            </Button>
          </div>

          {/* Tasks View */}
          <div className="mt-6">
            {view === "list" ? <TaskList /> : <TaskBoard />}
          </div>
        </TabsContent>

        <TabsContent value="analytics">
          <TaskAnalytics />
        </TabsContent>
      </Tabs>

      {/* Dialogs */}
      <CreateTaskDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
      />
    </div>
  );
}
