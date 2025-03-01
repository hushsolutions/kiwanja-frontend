/* eslint-disable react/no-unescaped-entities */
"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EditProjectDialog } from "@/components/features/projects/edit-project-dialog";
import { CreateProjectTaskDialog } from "@/components/features/projects/create-project-task-dialog";
import {
  Users,
  Calendar,
  MapPin,
  CheckSquare,
  Clock,
  AlertCircle,
  Pencil,
  Plus,
  Loader2,
} from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { fetchProjectById } from "@/redux/thunks/projectThunks";
import { 
  selectCurrentProject,
  selectProjectsLoading, 
  selectProjectsError 
} from "@/redux/selectors/projectSelectors";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function ProjectDetailsPage() {
  const [activeTab, setActiveTab] = useState("overview");
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [createTaskDialogOpen, setCreateTaskDialogOpen] = useState(false);
  
  const { id } = useParams<{ id: string }>();
  const dispatch = useAppDispatch();
  
  const project = useAppSelector(selectCurrentProject);
  const loading = useAppSelector(selectProjectsLoading);
  const error = useAppSelector(selectProjectsError);

  useEffect(() => {
    if (id) {
      dispatch(fetchProjectById(id as string));
    }
  }, [dispatch, id]);

  if (loading && !project) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  if (error && !project) {
    return (
      <Alert variant="destructive" className="mb-6">
        <AlertDescription>
          {error} - Unable to load project details. Please try again later.
        </AlertDescription>
      </Alert>
    );
  }

  if (!project) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <p className="text-lg font-medium">Project not found</p>
        <p className="text-sm text-muted-foreground">
          The project you're looking for doesn't exist or has been removed
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{project.name}</h1>
          <p className="text-muted-foreground">{project.description}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setEditDialogOpen(true)}>
            <Pencil className="h-4 w-4 mr-2" />
            Edit Project
          </Button>
          <Button onClick={() => setCreateTaskDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Add Task
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-4">
            <div className="p-2 bg-primary/10 rounded-lg">
              <CheckSquare className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Progress</p>
              <p className="text-2xl font-bold">{project.progress}%</p>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-4">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Users className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Team Size</p>
              <p className="text-2xl font-bold">{project.members?.length || 0}</p>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-4">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Clock className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Days Left</p>
              <p className="text-2xl font-bold">
                {Math.max(0, Math.ceil((new Date(project.endDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)))}
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-4">
            <div className="p-2 bg-primary/10 rounded-lg">
              <AlertCircle className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Priority</p>
              <p className="text-2xl font-bold capitalize">
                {project.priority}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="space-y-4"
      >
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="tasks">Tasks</TabsTrigger>
          <TabsTrigger value="team">Team</TabsTrigger>
          <TabsTrigger value="timeline">Timeline</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <Card className="p-6">
            <div className="grid grid-cols-2 gap-6">
              <div>
                <h3 className="text-lg font-semibold mb-4">Project Details</h3>
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Timeline</p>
                      <p>
                        {new Date(project.startDate).toLocaleDateString()} to {new Date(project.endDate).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  {project.location && (
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-sm text-muted-foreground">Location</p>
                        <p>{project.location}</p>
                      </div>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Manager</p>
                      <p>Project Manager</p> {/* This should be replaced with actual data from API */}
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-4">
                  Progress Overview
                </h3>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>Overall Progress</span>
                      <span>{project.progress}%</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full">
                      <div
                        className="h-2 bg-primary rounded-full transition-all duration-300"
                        style={{ width: `${project.progress}%` }}
                      />
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 mt-4 p-3 bg-accent/50 rounded-lg">
                    <div className={`h-2 w-2 rounded-full ${
                      project.status === "active"
                        ? "bg-green-500"
                        : project.status === "on_hold"
                        ? "bg-yellow-500"
                        : project.status === "completed"
                        ? "bg-blue-500"
                        : "bg-red-500"
                    }`} />
                    <div>
                      <p className="font-medium">Project Status</p>
                      <p className="text-sm text-muted-foreground capitalize">
                        {project.status.replace("_", " ")}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="tasks">
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Project Tasks</h3>
            <p className="text-muted-foreground">Task management will be implemented in the next phase.</p>
          </Card>
        </TabsContent>

        <TabsContent value="team">
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Team Members</h3>
            <p className="text-muted-foreground">Team management will be implemented in the next phase.</p>
          </Card>
        </TabsContent>

        <TabsContent value="timeline">
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Project Timeline</h3>
            <p className="text-muted-foreground">Timeline visualization will be implemented in the next phase.</p>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Dialogs */}
      {project && (
        <>
          <EditProjectDialog
            open={editDialogOpen}
            onOpenChange={setEditDialogOpen}
            project={project}
          />

          <CreateProjectTaskDialog
            open={createTaskDialogOpen}
            onOpenChange={setCreateTaskDialogOpen}
            project={project}
          />
        </>
      )}
    </div>
  );
}