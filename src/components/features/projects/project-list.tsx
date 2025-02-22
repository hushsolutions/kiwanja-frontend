import { Card } from "@/components/ui/card";
import {
  Clock,
  Users,
  MoreVertical,
  AlertCircle,
  PauseCircle,
  CheckCircle2,
} from "lucide-react";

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
];

const statusIcons = {
  active: <CheckCircle2 className="h-4 w-4 text-green-500" />,
  on_hold: <PauseCircle className="h-4 w-4 text-yellow-500" />,
  delayed: <AlertCircle className="h-4 w-4 text-red-500" />,
};

export function ProjectList() {
  return (
    <div className="space-y-4">
      {projects.map((project) => (
        <Card key={project.id} className="hover:shadow-lg transition-shadow">
          <div className="p-6">
            <div className="flex items-center gap-4">
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-lg">{project.name}</h3>
                  <button className="text-muted-foreground hover:text-foreground">
                    <MoreVertical className="h-5 w-5" />
                  </button>
                </div>
                <p className="text-sm text-muted-foreground">
                  {project.description}
                </p>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-6">
              <div className="flex items-center gap-2">
                {statusIcons[project.status as keyof typeof statusIcons]}
                <span className="text-sm capitalize">{project.status}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">
                  {new Date(project.deadline).toLocaleDateString()}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">{project.teamSize} members</span>
              </div>
              <span className="text-sm bg-primary/10 text-primary px-2 py-0.5 rounded capitalize">
                {project.priority}
              </span>
            </div>

            <div className="mt-4 space-y-1">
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
          </div>
        </Card>
      ))}
    </div>
  );
}
