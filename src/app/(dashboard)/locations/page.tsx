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
import { selectAllProjects, selectProjectsLoading } from "@/redux/selectors/projectSelectors";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import { useLocationWebsocket } from "@/lib/hooks/use-location-webhook";

export default function LocationsPage() {
  const dispatch = useAppDispatch();
  const projects = useAppSelector(selectAllProjects);
  const isLoadingProjects = useAppSelector(selectProjectsLoading);
  
  const [createGeofenceOpen, setCreateGeofenceOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState("all");
  const [selectedView, setSelectedView] = useState<"map" | "list" | "geofences">("map");
  const [selectedLocation, setSelectedLocation] = useState<{ lat: number; lng: number } | undefined>();
  
  // Get staff count from websocket connection with error handling
  const { staffLocations, alerts, connected, error, reconnect } = useLocationWebsocket({
    projectId: selectedProject !== "all" ? selectedProject : undefined,
  });
  
  // Show websocket connection errors
  useEffect(() => {
    if (error) {
      toast.error("Location service connection issue", {
        description: error,
        action: {
          label: "Retry",
          onClick: () => reconnect()
        }
      });
    }
  }, [error, reconnect]);

  // Fetch projects on component mount
  useEffect(() => {
    dispatch(fetchProjects({}));
  }, [dispatch]);

  const handleLocationSelect = (location: { lat: number; lng: number }) => {
    setSelectedLocation(location);
    setCreateGeofenceOpen(true);
  };
  
  const handleAddGeofence = () => {
    if (selectedView !== "map") {
      setSelectedView("map");
      toast.info("Select location on map", {
        description: "Click on the map to select a location for your geofence"
      });
    } else {
      setCreateGeofenceOpen(true);
    }
  };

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
        <Button onClick={handleAddGeofence}>
          <Plus className="h-4 w-4 mr-2" />
          Add Geofence
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <Select 
          value={selectedProject} 
          onValueChange={setSelectedProject}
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
          <p className="text-2xl font-bold">{staffLocations.length}</p>
          <div className="flex items-center gap-1">
            <p className={`text-xs ${connected ? "text-green-500" : error ? "text-red-500" : "text-yellow-500"}`}>
              {connected ? "Live tracking" : error ? "Connection error" : "Connecting..."}
            </p>
            {error && (
              <button 
                onClick={() => reconnect()} 
                className="text-xs text-blue-500 hover:text-blue-700 underline"
              >
                Retry
              </button>
            )}
            {!connected && !error && (
              <Loader2 className="h-3 w-3 animate-spin text-yellow-500" />
            )}
          </div>
        </Card>

        <Card className="bg-card rounded-lg p-4 space-y-1">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">Active Sites</span>
          </div>
          <p className="text-2xl font-bold">{projects.filter(p => p.status === 'active').length}</p>
          <p className="text-xs text-muted-foreground">
            {projects.length} total projects
          </p>
        </Card>

        <Card className="bg-card rounded-lg p-4 space-y-1">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-green-500" />
            <span className="text-sm text-muted-foreground">Online Staff</span>
          </div>
          <p className="text-2xl font-bold">
            {staffLocations.filter(s => s.status === 'active').length}
          </p>
          {staffLocations.length > 0 && (
            <p className="text-xs text-green-500">
              {Math.round((staffLocations.filter(s => s.status === 'active').length / staffLocations.length) * 100)}% online rate
            </p>
          )}
        </Card>

        <Card className="bg-card rounded-lg p-4 space-y-1">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-yellow-500" />
            <span className="text-sm text-muted-foreground">Alerts</span>
          </div>
          <p className="text-2xl font-bold">{alerts.length}</p>
          <p className="text-xs text-yellow-500">
            {alerts.length > 0 ? "Active alerts" : "No alerts"}
          </p>
        </Card>
      </div>

      {/* Main Content */}
      <div className="h-[600px] rounded-lg border bg-card">
        {selectedView === "map" ? (
          <LocationMap 
            projectId={selectedProject} 
            onLocationSelect={handleLocationSelect}
          />
        ) : selectedView === "list" ? (
          <StaffLocations projectId={selectedProject} />
        ) : (
          <GeofenceManager 
            projectId={selectedProject} 
            onAddGeofence={handleAddGeofence}
          />
        )}
      </div>

      {/* Geofence Dialog */}
      <CreateGeofenceDialog
        open={createGeofenceOpen}
        onOpenChange={setCreateGeofenceOpen}
        selectedLocation={selectedLocation}
      />
    </div>
  );
}