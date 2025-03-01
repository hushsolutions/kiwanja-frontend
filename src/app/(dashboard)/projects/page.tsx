"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useAppSelector } from "@/redux/hooks";
import {  selectProjectsError } from "@/redux/selectors/projectSelectors";
import { ProjectGrid } from "@/components/features/projects/project-grid";
import { ProjectList } from "@/components/features/projects/project-list";
import { ProjectFilters } from "@/components/features/projects/project-filters";
import { CreateProjectDialog } from "@/components/features/projects/create-project-dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function ProjectsPage() {
  const [view, setView] = useState<"list" | "grid">("grid");
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  
  const error = useAppSelector(selectProjectsError);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Projects</h1>
          <p className="text-muted-foreground">
            Manage and track all your projects
          </p>
        </div>
        <Button onClick={() => setCreateDialogOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          New Project
        </Button>
      </div>

      {/* Error message */}
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Filters */}
      <ProjectFilters />

      {/* View Toggle */}
      <div className="flex justify-end gap-2">
        <Button
          variant={view === "list" ? "default" : "outline"}
          size="sm"
          onClick={() => setView("list")}
        >
          List
        </Button>
        <Button
          variant={view === "grid" ? "default" : "outline"}
          size="sm"
          onClick={() => setView("grid")}
        >
          Grid
        </Button>
      </div>

      {/* Projects */}
      {view === "grid" ? <ProjectGrid /> : <ProjectList />}

      {/* Create Project Dialog */}
      <CreateProjectDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
      />
    </div>
  );
}