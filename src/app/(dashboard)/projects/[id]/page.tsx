/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Users,
  Calendar,
  MapPin,
  CheckSquare,
  Clock,
  AlertCircle,
} from "lucide-react";

// Mock data - replace with real data fetching
const projectData = {
  id: "1",
  name: "Site Survey Alpha",
  description:
    "Comprehensive site survey for new development project with detailed mapping and analysis.",
  status: "active",
  priority: "high",
  progress: 75,
  startDate: "2024-02-01",
  endDate: "2024-03-15",
  location: "North Zone, Site B",
  manager: "John Doe",
  team: [
    { id: "1", name: "Sarah Wilson", role: "Surveyor" },
    { id: "2", name: "Mike Johnson", role: "Analyst" },
    { id: "3", name: "Emma Davis", role: "Field Agent" },
  ],
  tasks: [
    {
      id: "1",
      title: "Initial Survey",
      status: "completed",
      assignee: "Sarah Wilson",
    },
    {
      id: "2",
      title: "Data Analysis",
      status: "in_progress",
      assignee: "Mike Johnson",
    },
    {
      id: "3",
      title: "Report Generation",
      status: "pending",
      assignee: "Emma Davis",
    },
  ],
};

export default function ProjectDetailsPage() {
  const params = useParams();
  const [activeTab, setActiveTab] = useState("overview");

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{projectData.name}</h1>
          <p className="text-muted-foreground">{projectData.description}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">Edit Project</Button>
          <Button>Add Task</Button>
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
              <p className="text-2xl font-bold">{projectData.progress}%</p>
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
              <p className="text-2xl font-bold">{projectData.team.length}</p>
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
              <p className="text-2xl font-bold">15</p>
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
                {projectData.priority}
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

        <TabsContent value="overview" className="space-y-4">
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
                        {projectData.startDate} to {projectData.endDate}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Location</p>
                      <p>{projectData.location}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Manager</p>
                      <p>{projectData.manager}</p>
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
                      <span>{projectData.progress}%</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full">
                      <div
                        className="h-2 bg-primary rounded-full transition-all duration-300"
                        style={{ width: `${projectData.progress}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="tasks">
          <Card className="p-6">
            <div className="space-y-4">
              {projectData.tasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center justify-between p-4 border rounded-lg"
                >
                  <div className="flex items-center gap-4">
                    <CheckSquare className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="font-medium">{task.title}</p>
                      <p className="text-sm text-muted-foreground">
                        Assigned to: {task.assignee}
                      </p>
                    </div>
                  </div>
                  <span className="text-sm capitalize px-3 py-1 bg-primary/10 rounded-full">
                    {task.status}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="team">
          <Card className="p-6">
            <div className="space-y-4">
              {projectData.team.map((member) => (
                <div
                  key={member.id}
                  className="flex items-center gap-4 p-4 border rounded-lg"
                >
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Users className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">{member.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {member.role}
                    </p>
                  </div>
                  <Button variant="outline" size="sm" className="ml-auto">
                    View Profile
                  </Button>
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="timeline">
          <Card className="p-6">
            <div className="space-y-8">
              {/* Timeline items */}
              <div className="relative pl-8 before:absolute before:left-2 before:top-2 before:h-full before:w-[2px] before:bg-muted">
                {[
                  {
                    date: "2024-02-01",
                    event: "Project Started",
                    type: "milestone",
                  },
                  {
                    date: "2024-02-15",
                    event: "Initial Survey Completed",
                    type: "task",
                  },
                  {
                    date: "2024-02-28",
                    event: "First Phase Review",
                    type: "milestone",
                  },
                  {
                    date: "2024-03-15",
                    event: "Project Deadline",
                    type: "milestone",
                  },
                ].map((item, index) => (
                  <div key={index} className="mb-8 relative">
                    <div className="absolute -left-6 top-2 h-4 w-4 rounded-full bg-primary" />
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">
                        {item.date}
                      </p>
                      <p className="font-medium">{item.event}</p>
                      <span className="text-xs bg-accent px-2 py-1 rounded">
                        {item.type}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Activity Feed */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Recent Activity</h3>
        <div className="space-y-4">
          {[
            {
              user: "Sarah Wilson",
              action: "completed task",
              target: "Initial Survey",
              time: "2 hours ago",
            },
            {
              user: "Mike Johnson",
              action: "updated",
              target: "Data Analysis progress",
              time: "4 hours ago",
            },
            {
              user: "John Doe",
              action: "added new task",
              target: "Field Report Review",
              time: "1 day ago",
            },
          ].map((activity, index) => (
            <div key={index} className="flex items-start gap-4 py-3">
              <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                <Users className="h-4 w-4 text-primary" />
              </div>
              <div className="flex-1">
                <p>
                  <span className="font-medium">{activity.user}</span>{" "}
                  {activity.action}{" "}
                  <span className="font-medium">{activity.target}</span>
                </p>
                <p className="text-sm text-muted-foreground">{activity.time}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
