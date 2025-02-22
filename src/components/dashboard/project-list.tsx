import { Card } from "@/components/ui/card";
import { Library, Clock, Users } from "lucide-react";

interface Project {
  id: string;
  name: string;
  description: string;
  progress: number;
  dueDate: string;
  teamSize: number;
}

const recentProjects: Project[] = [
  {
    id: "1",
    name: "Site Survey Beta",
    description: "Field survey for new construction site",
    progress: 75,
    dueDate: "2024-03-15",
    teamSize: 8,
  },
  {
    id: "2",
    name: "Location Mapping",
    description: "GPS tracking implementation",
    progress: 45,
    dueDate: "2024-03-20",
    teamSize: 5,
  },
  {
    id: "3",
    name: "Staff Training",
    description: "New equipment training program",
    progress: 90,
    dueDate: "2024-03-10",
    teamSize: 12,
  },
];

export function ProjectList() {
  return (
    <div className="space-y-4">
      {recentProjects.map((project) => (
        <Card
          key={project.id}
          className="p-4 hover:bg-accent/50 transition-all duration-300 transform hover:-translate-y-1 hover:shadow-md"
        >
          <div className="flex items-center gap-4">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Library className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-medium truncate">{project.name}</h3>
              <p className="text-sm text-muted-foreground truncate">
                {project.description}
              </p>
              {/* Progress bar */}
              <div className="mt-2 w-full bg-muted rounded-full h-2">
                <div
                  className="bg-primary h-2 rounded-full transition-all"
                  style={{ width: `${project.progress}%` }}
                />
              </div>
            </div>
            <div className="flex gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                <span>{new Date(project.dueDate).toLocaleDateString()}</span>
              </div>
              <div className="flex items-center gap-1">
                <Users className="h-4 w-4" />
                <span>{project.teamSize}</span>
              </div>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
