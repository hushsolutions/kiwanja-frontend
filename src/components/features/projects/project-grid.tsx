import { Card } from "@/components/ui/card";
import {
  Clock,
  Users,
  CheckCircle2,
  AlertCircle,
  PauseCircle,
} from "lucide-react";
import Link from "next/link";
import { useFilteredProjects } from "@/hooks/use-filtered-projects";

// Mock data - replace with API call later
const projectsData = [
  {
    id: "1",
    name: "Site Survey Alpha",
    description: "Conducting comprehensive site survey for new development",
    status: "active",
    progress: 75,
    startDate: "2024-02-01",
    endDate: "2024-03-15",
    location: "North Zone, Site B",
    teamSize: 8,
    priority: "high",
    createdAt: "2024-02-01T08:00:00Z",
    updatedAt: "2024-02-20T10:30:00Z",
    members: ["1", "2", "3"],
  },
  {
    id: "2",
    name: "Location Mapping Beta",
    description: "Implementing GPS tracking system for field staff",
    status: "on_hold",
    progress: 45,
    startDate: "2024-02-15",
    endDate: "2024-03-20",
    location: "South Zone, Site C",
    teamSize: 5,
    priority: "medium",
    createdAt: "2024-02-15T09:00:00Z",
    updatedAt: "2024-02-19T14:20:00Z",
    members: ["4", "5"],
  },
];

const statusIcons = {
  active: <CheckCircle2 className="h-4 w-4 text-green-500" />,
  on_hold: <PauseCircle className="h-4 w-4 text-yellow-500" />,
  delayed: <AlertCircle className="h-4 w-4 text-red-500" />,
  completed: <CheckCircle2 className="h-4 w-4 text-blue-500" />,
};

export function ProjectGrid() {
  const filteredProjects = useFilteredProjects(projectsData);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {filteredProjects.map((project) => (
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
                  <span>{new Date(project.endDate).toLocaleDateString()}</span>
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
