"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MapPin, Plus, Users, Map, FileText, Loader2 } from "lucide-react";
import { LocationMap } from "@/components/features/locations/location-map";
import { StaffLocations } from "@/components/features/locations/staff-locations";
import { GeofenceManager } from "@/components/features/locations/geofence-manager";
import { CreateGeofenceDialog } from "@/components/features/locations/create-geofence-dialog";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { fetchProjects } from "@/redux/thunks/projectThunks";
import { 
  selectAllProjects, 
  selectProjectsLoading 
} from "@/redux/selectors/projectSelectors";
import { 
  selectCurrentUser
} from "@/redux/selectors/authSelectors";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import { fetchLocationStats } from "@/hooks/fetch-location-stats";
import { User } from "@/types/auth";
import { ProjectFiltersParams } from "@/types/project";

export default function LocationsPage() {
  const dispatch = useAppDispatch();
  const currentUser = useAppSelector(selectCurrentUser);
  const projects = useAppSelector(selectAllProjects);
  const isLoadingProjects = useAppSelector(selectProjectsLoading);
  
  const [createGeofenceOpen, setCreateGeofenceOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<string>("all");
  const [selectedView, setSelectedView] = useState<"map" | "list" | "geofences">("map");
  const [selectedLocation, setSelectedLocation] = useState<{ lat: number; lng: number } | undefined>();
  const [locationStats, setLocationStats] = useState<any>({
    activeStaffCount: 0,
    totalStaffCount: 0, 
    activeSitesCount: 0,
    totalSitesCount: 0,
    alertsCount: 0
  });
  const [isLoadingStats, setIsLoadingStats] = useState(true);

  // Fetch location stats
  useEffect(() => {
    const loadStats = async () => {
      setIsLoadingStats(true);
      try {
        const stats = await fetchLocationStats();
        if (stats) {
          setLocationStats({
            activeStaffCount: stats.active_staff_count || 0,
            totalStaffCount: stats.total_staff_count || 0,
            activeSitesCount: stats.active_sites_count || 0,
            totalSitesCount: stats.total_sites_count || 0,
            alertsCount: stats.alerts_count || 0
          });
        }
      } catch (error) {
        console.error("Failed to fetch location stats:", error);
      } finally {
        setIsLoadingStats(false);
      }
    };
    
    loadStats();
  }, []);

  // Load projects based on user role
  useEffect(() => {
    const projectFilters = userRoleBasedFilters(currentUser);
    dispatch(fetchProjects(projectFilters as ProjectFiltersParams));
  }, [dispatch, currentUser]);

  // Filter projects based on user role
  const userRoleBasedFilters = (user: User | null) => {
    if (!user) return {};
    
    // Admin sees all projects
    if (user.role === "admin") {
      return {};
    }
    
    // Project manager sees only their projects
    if (user.role === "project_manager") {
      return { manager_id: user.id };
    }
    
    // Field staff sees only projects they're assigned to
    return { staff_id: user.id };
  };

  // Handle project selection change
  const handleProjectChange = (value: string) => {
    setSelectedProject(value);
  };

  const handleLocationSelect = (location: { lat: number; lng: number }) => {
    setSelectedLocation(location);
    setCreateGeofenceOpen(true);
  };
  
  const handleAddGeofence = () => {
    // Check if user has permission to create geofences
    if (currentUser?.role === "field_staff") {
      toast.error("Permission denied", {
        description: "You don't have permission to create geofences"
      });
      return;
    }
    
    if (selectedView !== "map") {
      setSelectedView("map");
      toast.info("Select location on map", {
        description: "Click on the map to select a location for your geofence"
      });
    } else {
      setCreateGeofenceOpen(true);
    }
  };

  // Check if user can create geofences
  const canCreateGeofence = currentUser?.role === "admin" || currentUser?.role === "project_manager";

  // Show loading state
  if (isLoadingStats) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="text-center space-y-4">
          <Loader2 className="h-10 w-10 animate-spin mx-auto text-primary" />
          <p className="text-muted-foreground">Loading location data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Locations</h1>
          <p className="text-muted-foreground">
            Track staff and manage geofences
          </p>
        </div>
        {canCreateGeofence && (
          <Button onClick={handleAddGeofence}>
            <Plus className="h-4 w-4 mr-2" />
            Add Geofence
          </Button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <Select 
          value={selectedProject} 
          onValueChange={handleProjectChange}
          disabled={isLoadingProjects}
        >
          <SelectTrigger className="w-[200px]">
            {isLoadingProjects ? (
              <div className="flex items-center">
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                <span>Loading...</span>
              </div>
            ) : (
              <SelectValue placeholder="Select project" />
            )}
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Projects</SelectItem>
            {projects.map(project => (
              <SelectItem key={project.id} value={project.id}>
                {project.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <div className="flex gap-2">
          <Button
            variant={selectedView === "map" ? "default" : "outline"}
            onClick={() => setSelectedView("map")}
          >
            <Map className="h-4 w-4 mr-2" />
            Map View
          </Button>
          <Button
            variant={selectedView === "list" ? "default" : "outline"}
            onClick={() => setSelectedView("list")}
          >
            <FileText className="h-4 w-4 mr-2" />
            List View
          </Button>
          <Button
            variant={selectedView === "geofences" ? "default" : "outline"}
            onClick={() => setSelectedView("geofences")}
          >
            <MapPin className="h-4 w-4 mr-2" />
            Geofences
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-card rounded-lg p-4 space-y-1">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">
              Staff in Field
            </span>
          </div>
          <p className="text-2xl font-bold">{locationStats.activeStaffCount}</p>
          <p className="text-xs text-muted-foreground">
            {locationStats.totalStaffCount} total staff
          </p>
        </Card>

        <Card className="bg-card rounded-lg p-4 space-y-1">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">Active Sites</span>
          </div>
          <p className="text-2xl font-bold">{locationStats.activeSitesCount}</p>
          <p className="text-xs text-muted-foreground">
            {locationStats.totalSitesCount} total sites
          </p>
        </Card>

        <Card className="bg-card rounded-lg p-4 space-y-1">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-green-500" />
            <span className="text-sm text-muted-foreground">Online Rate</span>
          </div>
          <p className="text-2xl font-bold">
            {locationStats.totalStaffCount > 0
              ? Math.round((locationStats.activeStaffCount / locationStats.totalStaffCount) * 100)
              : 0}%
          </p>
          <p className="text-xs text-green-500">
            {locationStats.activeStaffCount} staff online
          </p>
        </Card>

        <Card className="bg-card rounded-lg p-4 space-y-1">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-yellow-500" />
            <span className="text-sm text-muted-foreground">Alerts</span>
          </div>
          <p className="text-2xl font-bold">{locationStats.alertsCount}</p>
          <p className="text-xs text-yellow-500">
            {locationStats.alertsCount > 0 ? "Active alerts" : "No alerts"}
          </p>
        </Card>
      </div>

      {/* Main Content */}
      <div className="h-[600px] rounded-lg border bg-card">
        {selectedView === "map" ? (
          <LocationMap 
            projectId={selectedProject} 
            onLocationSelect={handleLocationSelect}
            isSelectingLocation={createGeofenceOpen}
            userRole={currentUser?.role ?? "field_staff"}
            userId={currentUser?.id}
          />
        ) : selectedView === "list" ? (
          <StaffLocations 
            projectId={selectedProject}
            userRole={currentUser?.role}
            userId={currentUser?.id}
          />
        ) : (
          <GeofenceManager 
            projectId={selectedProject} 
            onAddGeofence={handleAddGeofence}
            userRole={currentUser?.role}
          />
        )}
      </div>

      {/* Geofence Dialog */}
      {canCreateGeofence && (
        <CreateGeofenceDialog
          open={createGeofenceOpen}
          onOpenChange={setCreateGeofenceOpen}
          selectedLocation={selectedLocation}
        />
      )}
    </div>
  );
}