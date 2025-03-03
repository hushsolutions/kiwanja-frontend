import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Library, Clock, Users } from "lucide-react";
import api from "@/lib/utils/api";
import { formatDistanceToNow } from "date-fns";

interface Project {
  id: string;
  name: string;
  description: string;
  progress: number;
  end_date: string;
  members: string[];
}

export function ProjectList() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        setLoading(true);
        const response = await api.get('/api/v1/projects', { 
          params: { 
            limit: 3,
            sort_by: 'updated_at'
          } 
        });
        if (response.data && response.data.items) {
          setProjects(response.data.items);
        }
      } catch (error) {
        console.error('Failed to fetch projects:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, []);

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="p-4">
            <div className="flex items-center gap-4">
              <div className="p-2 bg-primary/10 rounded-lg">
                <div className="h-5 w-5 bg-muted animate-pulse rounded" />
              </div>
              <div className="flex-1 min-w-0 space-y-2">
                <div className="h-5 w-3/4 bg-muted animate-pulse rounded" />
                <div className="h-4 w-full bg-muted animate-pulse rounded" />
                <div className="h-2 w-full bg-muted animate-pulse rounded" />
              </div>
              <div className="flex gap-4">
                <div className="h-4 w-20 bg-muted animate-pulse rounded" />
                <div className="h-4 w-10 bg-muted animate-pulse rounded" />
              </div>
            </div>
          </Card>
        ))}
      </div>
    );
  }

  if (projects.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">No recent projects found</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {projects.map((project) => (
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
                {project.description || "No description provided"}
              </p>
              {/* Progress bar */}
              <div className="mt-2 w-full bg-muted rounded-full h-2">
                <div
                  className="bg-primary h-2 rounded-full transition-all"
                  style={{ width: `${project.progress || 0}%` }}
                />
              </div>
            </div>
            <div className="flex gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                <span>{formatDistanceToNow(new Date(project.end_date), { addSuffix: true })}</span>
              </div>
              <div className="flex items-center gap-1">
                <Users className="h-4 w-4" />
                <span>{project.members?.length || 0}</span>
              </div>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}