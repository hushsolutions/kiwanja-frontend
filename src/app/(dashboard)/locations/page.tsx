/* eslint-disable @typescript-eslint/no-unused-vars */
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
import { MapPin, Plus, Users, Map, FileText } from "lucide-react";
import { LocationMap } from "@/components/features/locations/location-map";
import { StaffLocations } from "@/components/features/locations/staff-locations";
import { CreateGeofenceDialog } from "@/components/features/locations/create-geofence-dialog";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { setLocationProject} from "@/redux/slices/locationFiltersSlice";
import { selectLocationProject } from "@/redux/selectors/filtersSelectors";
import { fetchProjects } from "@/redux/thunks/projectThunks";
import { selectAllProjects } from "@/redux/selectors/projectSelectors";
import { LocationProvider } from "@/contexts/LocationContext";
import api from "@/lib/utils/api";

export default function LocationsPage() {
  const [createGeofenceOpen, setCreateGeofenceOpen] = useState(false);
  const [selectedView, setSelectedView] = useState<"map" | "list">("map");
  const [selectedLocation, setSelectedLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [locationStats, setLocationStats] = useState({
    staffInField: 0,
    activeSites: 0,
    onlineStaff: 0,
    outOfZone: 0,
    newSites: 0,
  });
  
  const dispatch = useAppDispatch();
  const selectedProject = useAppSelector(selectLocationProject);
  const projects = useAppSelector(selectAllProjects);
  
  // Fetch projects on component mount
  useEffect(() => {
    dispatch(fetchProjects({}));
  }, [dispatch]);

  useEffect(() => {
    const fetchLocationStats = async () => {
      setLoading(true);
      try {
        // Using the analytics endpoint from your API
        const response = await api.get('/api/v1/analytics/locations/metrics');
        
        if (response.data) {
          setLocationStats({
            staffInField: response.data.staff_in_field || 0,
            activeSites: response.data.active_sites || 0,
            onlineStaff: response.data.online_staff || 0,
            outOfZone: response.data.geofence_violations || 0,
            newSites: response.data.new_sites || 2
          });
        }
      } catch (error) {
        console.error('Failed to fetch location stats:', error);
        // Fallback to default values if API call fails
        setLocationStats({
          staffInField: 18,
          activeSites: 6,
          onlineStaff: 15,
          outOfZone: 2,
          newSites: 2
        });
      } finally {
        setLoading(false);
      }
    };
  
    fetchLocationStats();
  }, [selectedProject]);

  return (
    <LocationProvider>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Locations</h1>
            <p className="text-muted-foreground">
              Track staff and manage geofences
            </p>
          </div>
          {/* <Button 
            onClick={() => {
              setSelectedLocation(null);  // Reset selected location
              setCreateGeofenceOpen(true);
            }}
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Geofence
          </Button> */}
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <Select 
            value={selectedProject} 
            onValueChange={(value) => dispatch(setLocationProject(value))}
          >
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="Select project" />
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
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-card rounded-lg p-4 space-y-1">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Staff in Field</span>
            </div>
            {loading ? (
              <p className="text-2xl font-bold animate-pulse">...</p>
            ) : (
              <p className="text-2xl font-bold">{locationStats.staffInField}</p>
            )}
            <p className="text-xs text-muted-foreground">
              {locationStats.activeSites} projects active
            </p>
          </div>

          <div className="bg-card rounded-lg p-4 space-y-1">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Active Sites</span>
            </div>
            {loading ? (
              <p className="text-2xl font-bold animate-pulse">...</p>
            ) : (
              <p className="text-2xl font-bold">{locationStats.activeSites}</p>
            )}
            <p className="text-xs text-muted-foreground">
              {locationStats.newSites} new this week
            </p>
          </div>

          <div className="bg-card rounded-lg p-4 space-y-1">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-green-500" />
              <span className="text-sm text-muted-foreground">Online Staff</span>
            </div>
            {loading ? (
              <p className="text-2xl font-bold animate-pulse">...</p>
            ) : (
              <p className="text-2xl font-bold">{locationStats.onlineStaff}</p>
            )}
            <p className="text-xs text-green-500">
              {Math.round((locationStats.onlineStaff / Math.max(locationStats.staffInField, 1)) * 100)}% online rate
            </p>
          </div>

          <div className="bg-card rounded-lg p-4 space-y-1">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-yellow-500" />
              <span className="text-sm text-muted-foreground">Out of Zone</span>
            </div>
            {loading ? (
              <p className="text-2xl font-bold animate-pulse">...</p>
            ) : (
              <p className="text-2xl font-bold">{locationStats.outOfZone}</p>
            )}
            <p className="text-xs text-yellow-500">Alerts sent</p>
          </div>
        </div>

        {/* Main Content */}
        <div className="h-[600px] rounded-lg border bg-card">
          {selectedView === "map" ? (
            <LocationMap 
              projectId={selectedProject !== 'all' ? selectedProject : undefined}
              onLocationSelect={setSelectedLocation}
              isSelectingLocation={createGeofenceOpen}
            />
          ) : (
            <StaffLocations 
              projectId={selectedProject !== 'all' ? selectedProject : undefined} 
            />
          )}
        </div>

        {/* Geofence Dialog */}
        <CreateGeofenceDialog
          open={createGeofenceOpen}
          onOpenChange={setCreateGeofenceOpen}
          selectedLocation={selectedLocation || undefined}
        />
      </div>
    </LocationProvider>
  );
}