/* eslint-disable @typescript-eslint/no-unused-vars */
import { useEffect } from "react";
import { Card } from "@/components/ui/card";
import {
  Clock,
  Users,
  CheckCircle2,
  AlertCircle,
  PauseCircle,
  Loader2,
} from "lucide-react";
import Link from "next/link";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { fetchProjects } from "@/redux/thunks/projectThunks";
import { selectAllProjects, selectProjectsLoading, selectProjectsError } from "@/redux/selectors/projectSelectors";
import { selectProjectFilters } from "@/redux/selectors/filtersSelectors";
import { Alert, AlertDescription } from "@/components/ui/alert";

const statusIcons = {
  active: <CheckCircle2 className="h-4 w-4 text-green-500" />,
  on_hold: <PauseCircle className="h-4 w-4 text-yellow-500" />,
  delayed: <AlertCircle className="h-4 w-4 text-red-500" />,
  completed: <CheckCircle2 className="h-4 w-4 text-blue-500" />,
};

export function ProjectGrid() {
  const dispatch = useAppDispatch();
  const projects = useAppSelector(selectAllProjects);
  const loading = useAppSelector(selectProjectsLoading);
  const error = useAppSelector(selectProjectsError);
  const filters = useAppSelector(selectProjectFilters);

  useEffect(() => {
    // Convert Redux filter format to API filter format
    const apiFilters = {
      status: filters.status !== 'all' ? filters.status : undefined,
      priority: filters.priority !== 'all' ? filters.priority : undefined,
      search: filters.search || undefined,
      sort_by: filters.sortBy === 'name' ? 'name' : 
               filters.sortBy === 'deadline' ? 'end_date' : 'created_at'
    };
    
    dispatch(fetchProjects(apiFilters));
  }, [dispatch, filters]);

  if (loading && projects.length === 0) {
    return (
      <div className="flex justify-center items-center h-40">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error && projects.length === 0) {
    return (
      <Alert variant="destructive" className="mb-6">
        <AlertDescription>
          {error} - Please try again later or contact support.
        </AlertDescription>
      </Alert>
    );
  }

  if (!Array.isArray(projects) || projects.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <p className="text-lg font-medium">No projects found</p>
        <p className="text-sm text-muted-foreground">
          Try adjusting your filters or create a new project
        </p>
      </div>
    );
  }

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
                {/* <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span>{new Date(project.endDate || project.endDate).toLocaleDateString()}</span>
                </div> */}
                {/* <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <span>{project.members?.length || 0}</span>
                </div> */}
              </div>

              <div className="flex items-center gap-2 pt-2 border-t">
                {statusIcons[(project.status || "active") as keyof typeof statusIcons]}
                <span className="text-sm capitalize">{(project.status || "").replace('_', ' ')}</span>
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