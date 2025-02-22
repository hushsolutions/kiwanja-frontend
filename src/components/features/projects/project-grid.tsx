"use client";

import { Card } from "@/components/ui/card";
import {
  Clock,
  Users,
  MoreVertical,
  CheckCircle2,
  AlertCircle,
  PauseCircle,
} from "lucide-react";
import Link from "next/link";

// Mock data - replace with real data later
const projects = [
  {
    id: "1",
    name: "Site Survey Alpha",
    description: "Conducting comprehensive site survey for new development",
    status: "active",
    progress: 75,
    deadline: "2024-03-15",
    teamSize: 8,
    priority: "high",
  },
  {
    id: "2",
    name: "Location Mapping Beta",
    description: "Implementing GPS tracking system for field staff",
    status: "on_hold",
    progress: 45,
    deadline: "2024-03-20",
    teamSize: 5,
    priority: "medium",
  },
  // Add more mock projects
];

const statusIcons = {
  active: <CheckCircle2 className="h-4 w-4 text-green-500" />,
  on_hold: <PauseCircle className="h-4 w-4 text-yellow-500" />,
  delayed: <AlertCircle className="h-4 w-4 text-red-500" />,
};

export function ProjectGrid() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {projects.map((project) => (
        <Link href={`/projects/${project.id}`} key={project.id}>
          <Card className="h-full hover:shadow-lg transition-shadow">
            <div className="p-6 space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-lg">{project.name}</h3>
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {project.description}
                  </p>
                </div>
                <button className="text-muted-foreground hover:text-foreground">
                  <MoreVertical className="h-5 w-5" />
                </button>
              </div>

              {/* Progress bar */}
              <div className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span>Progress</span>
                  <span>{project.progress}%</span>
                </div>
                <div className="h-2 bg-muted rounded-full">
                  <div
                    className="h-2 bg-primary rounded-full transition-all duration-300"
                    style={{ width: `${project.progress}%` }}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span>{new Date(project.deadline).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <span>{project.teamSize}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2 border-t">
                {statusIcons[project.status as keyof typeof statusIcons]}
                <span className="text-sm capitalize">{project.status}</span>
                <span className="ml-auto text-sm bg-primary/10 text-primary px-2 py-0.5 rounded capitalize">
                  {project.priority}
                </span>
              </div>
            </div>
          </Card>
        </Link>
      ))}
    </div>
  );
}
