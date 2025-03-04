/* eslint-disable @typescript-eslint/no-unused-vars */
import { useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Clock, Users, BarChart3, Loader2 } from "lucide-react";
import Link from "next/link";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { fetchProjects } from "@/redux/thunks/projectThunks";
import { selectAllProjects, selectProjectsLoading, selectProjectsError } from "@/redux/selectors/projectSelectors";
import { selectProjectFilters } from "@/redux/selectors/filtersSelectors";
import { Alert, AlertDescription } from "@/components/ui/alert";

export function ProjectList() {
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

  if (projects.length === 0) {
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
    <div className="space-y-4">
      {projects?.map((project) => (
        <Link href={`/projects/${project.id}`} key={project.id}>
          <Card key={project.id} className="hover:shadow-lg transition-shadow">
            <div className="p-6">
              <div className="flex items-center gap-4">
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-lg">{project.name}</h3>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="opacity-0 group-hover:opacity-100"
                    >
                      <BarChart3 className="h-4 w-4" />
                    </Button>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {project.description}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center gap-6">
                <div className="flex items-center gap-2">
                  <span
                    className={`text-sm px-2 py-1 rounded-full capitalize ${
                      project.status === "active"
                        ? "bg-green-500/10 text-green-500"
                        : project.status === "on_hold"
                        ? "bg-yellow-500/10 text-yellow-500"
                        : project.status === "completed"
                        ? "bg-blue-500/10 text-blue-500"
                        : "bg-red-500/10 text-red-500"
                    }`}
                  >
                    {project.status.replace("_", " ")}
                  </span>
                </div>
                {/* <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">
                    {new Date(project.endDate).toLocaleDateString()}
                  </span>
                </div> */}
                {/* <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">
                    {project.members?.length || 0} members
                  </span>
                </div> */}
                <span className="text-sm bg-primary/10 text-primary px-2 py-1 rounded capitalize">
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
        </Link>
      ))}
    </div>
  );
}