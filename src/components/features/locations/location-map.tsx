/* eslint-disable @typescript-eslint/no-unused-vars */
// src/components/features/locations/location-map.tsx
"use client";

import { useEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Circle,
  Marker,
  Popup,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import { Button } from "@/components/ui/button";
import { User, Clock, Loader2 } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { selectLocationProject, selectStaffLocationStatus } from "@/redux/selectors/filtersSelectors";
import { fetchGeofences } from "@/redux/thunks/locationThunks";
import { 
  selectAllGeofences, 
  selectLocationLoading, 
  selectLocationError 
} from "@/redux/selectors/locationSelectors";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useLocationWebsocket } from "@/lib/hooks/use-location-webhook";

// Make sure to include in your public folder or import:
// import 'leaflet/dist/leaflet.css';

interface LocationMapProps {
  projectId?: string;
  onLocationSelect?: (location: { lat: number; lng: number }) => void;
  isSelectingLocation?: boolean;
}

function MapClickHandler({
  onLocationSelect,
}: {
  onLocationSelect: (location: { lat: number; lng: number }) => void;
}) {
  useMapEvents({
    click: (e) => {
      onLocationSelect({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return null;
}

export function LocationMap({
  projectId,
  onLocationSelect,
  isSelectingLocation,
}: LocationMapProps) {
  const dispatch = useAppDispatch();
  const [map, setMap] = useState<L.Map | null>(null);
  const [selectedStaff, setSelectedStaff] = useState<string | null>(null);
  
  // Get geofences from Redux
  const geofences = useAppSelector(selectAllGeofences);
  const loading = useAppSelector(selectLocationLoading);
  const error = useAppSelector(selectLocationError);
  
  // Get filters from Redux
  const projectFilter = useAppSelector(selectLocationProject);
  const staffStatusFilter = useAppSelector(selectStaffLocationStatus);
  
  // Use the location websocket hook
  const { 
    connected, 
    staffLocations, 
    alerts, 
    error: wsError,
    updateFilters 
  } = useLocationWebsocket({
    projectId: projectId || (projectFilter !== 'all' ? projectFilter : undefined),
    status: staffStatusFilter !== 'all' ? staffStatusFilter : undefined
  });

  // Fetch geofences when component mounts or when projectId changes
  useEffect(() => {
    const filters = projectId ? { project_id: projectId } : {};
    dispatch(fetchGeofences(filters));
  }, [dispatch, projectId]);

  useEffect(() => {
    if (map) {
      // Center the map on the first staff member if available, otherwise use a default location
      if (staffLocations.length > 0) {
        map.setView([staffLocations[0].position[0], staffLocations[0].position[1]], 13);
      } else {
        // Nairobi area as default
        map.setView([-1.2921, 36.8219], 13);
      }
    }
  }, [map, staffLocations]);

  // Update WebSocket filters when Redux filters change
  useEffect(() => {
    updateFilters({
      projectId: projectId || (projectFilter !== 'all' ? projectFilter : undefined),
      status: staffStatusFilter !== 'all' ? staffStatusFilter : undefined
    });
  }, [projectId, projectFilter, staffStatusFilter, updateFilters]);

  // Show loading state
  if (loading && geofences.length === 0) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  // Show error state
  if ((error || wsError) && geofences.length === 0 && staffLocations.length === 0) {
    return (
      <Alert variant="destructive" className="mb-6">
        <AlertDescription>
          {error || wsError || "Failed to load location data. Please try again later."}
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="relative h-[calc(100vh-12rem)] rounded-lg overflow-hidden border">
      {/* Staff List Sidebar */}
      <div className="absolute top-4 left-4 w-64 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 rounded-lg border shadow-lg z-20">
      <div className="p-4">
          <h3 className="font-semibold mb-2">Staff in Field ({staffLocations.length})</h3>
          <div className="max-h-[calc(100vh-20rem)] overflow-y-auto space-y-2">
            {staffLocations.map((staff) => (
              <div
                key={staff.id}
                className={`p-3 rounded-lg cursor-pointer transition-colors border ${
                  selectedStaff === staff.id
                    ? "bg-primary/10 border-primary"
                    : "hover:bg-accent"
                }`}
                onClick={() => {
                  setSelectedStaff(staff.id);
                  if (map) {
                    map.setView(staff.position, 16);
                  }
                }}
              >
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                    <User className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">{staff.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {staff.task || "No active task"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                  <Clock className="h-3 w-3" />
                  <span>
                    {new Date(staff?.last_update || '').toLocaleTimeString([], { 
                      hour: '2-digit', 
                      minute: '2-digit' 
                    })}
                  </span>
                  {staff.batteryLevel !== undefined && (
                    <span className={`ml-auto ${staff.batteryLevel < 20 ? 'text-red-500' : ''}`}>
                      {staff.batteryLevel}%
                    </span>
                  )}
                </div>
              </div>
            ))}
            
            {staffLocations.length === 0 && (
              <div className="text-sm text-muted-foreground text-center py-4">
                No staff currently active in the field
              </div>
            )}
          </div>
        </div>
        
        {alerts.length > 0 && (
          <div className="border-t p-4">
            <h3 className="font-semibold mb-2 text-sm">Recent Alerts</h3>
            <div className="max-h-48 overflow-y-auto space-y-2">
              {alerts.slice(0, 5).map((alert, index) => (
                <div key={alert.id || index} className="text-xs p-2 bg-red-50 text-red-700 rounded">
                  <p className="font-medium">
                    {alert.alert_type === 'entry' ? 'Geofence Entry' : 'Geofence Exit'}
                  </p>
                  <p>{new Date(alert.timestamp).toLocaleString()}</p>
                </div>
              ))}
            </div>
          </div>
        )}
        
        <div className="p-2 border-t text-xs text-muted-foreground">
          <div className="flex items-center justify-between">
            <span>Connection status:</span>
            <span className={`flex items-center ${connected ? 'text-green-500' : 'text-red-500'}`}>
              <span className={`mr-1 h-2 w-2 rounded-full ${connected ? 'bg-green-500' : 'bg-red-500'}`}></span>
              {connected ? 'Connected' : 'Disconnected'}
            </span>
          </div>
        </div>
      </div>

      {/* {!isSelectingLocation && (
        <div className="absolute top-4 right-4 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 p-4 rounded-lg border shadow-lg z-30">
        <p className="text-sm font-medium mb-2">
            Click on the map to select location
          </p>
          <p className="text-xs text-muted-foreground">
            Click anywhere on the map to set the geofence center point
          </p>
        </div>
      )} */}

      {/* Map */}
      <MapContainer
        center={[-1.2921, 36.8219]} // Nairobi CBD as default
        zoom={13}
        className="h-full w-full relative z-10"
        whenCreated={setMap}
        zoomControl={false} // Move zoom control to right side
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Add zoom control to the right side to avoid overlap with staff list */}

        {map && L.control.zoom({ position: 'topright' }).addTo(map)}

        {onLocationSelect && (
          <MapClickHandler onLocationSelect={onLocationSelect} />
        )}

        {/* Geofences */}
        {geofences.map((geofence) => (
          <Circle
            key={geofence.id}
            center={[geofence.coordinates.latitude, geofence.coordinates.longitude]}
            radius={geofence.radius}
            pathOptions={{
              color: geofence.type === 'work_site' ? '#2563eb' : 
                     geofence.type === 'restricted' ? '#dc2626' : 
                     geofence.type === 'checkpoint' ? '#ca8a04' : '#2563eb',
              fillColor: geofence.type === 'work_site' ? '#2563eb' : 
                         geofence.type === 'restricted' ? '#dc2626' : 
                         geofence.type === 'checkpoint' ? '#ca8a04' : '#2563eb',
              fillOpacity: 0.1,
              opacity: geofence.is_active ? 0.8 : 0.3,
            }}
          >
            <Popup>
              <div className="p-2">
                <h3 className="font-medium">{geofence.name}</h3>
                <p className="text-sm text-muted-foreground">
                  Radius: {geofence.radius}m
                </p>
                <p className="text-sm text-muted-foreground">
                  Type: {geofence.type}
                </p>
                <p className="text-sm text-muted-foreground">
                  Status: {geofence.is_active ? 'Active' : 'Inactive'}
                </p>
              </div>
            </Popup>
          </Circle>
        ))}

        {/* Staff Markers */}
        {staffLocations.map((staff) => (
          <Marker
            key={staff.id}
            position={[staff.position[0], staff.position[1]]}
            icon={L.divIcon({
              className: "bg-transparent",
              html: `
                <div class="relative">
                  <div class="absolute -translate-x-1/2 -translate-y-1/2">
                    <div class="h-8 w-8 rounded-full bg-primary text-white flex items-center justify-center shadow-lg">
                      ${staff.name.charAt(0).toUpperCase()}
                    </div>
                    ${
                      staff.status === "active" || staff.status === "ACTIVE"
                        ? '<div class="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-green-500 border-2 border-white"></div>'
                        : staff.status === "inactive" || staff.status === "INACTIVE"
                        ? '<div class="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-gray-500 border-2 border-white"></div>'
                        : staff.status === "UNSTABLE" 
                        ? '<div class="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-yellow-500 border-2 border-white"></div>'
                        : '<div class="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-red-500 border-2 border-white"></div>'
                    }
                  </div>
                </div>
              `,
              iconSize: [32, 32],
            })}
          >
            <Popup>
              <div className="p-2">
                <h3 className="font-medium">{staff.name}</h3>
                {staff.task && (
                  <p className="text-sm text-muted-foreground">{staff.task}</p>
                )}
                <div className="flex items-center gap-2 mt-2">
                  <Clock className="h-4 w-4" />
                  <span className="text-sm">
                    Last update: {new Date(staff.last_update || '').toLocaleString()}
                  </span>
                </div>
                {staff.batteryLevel !== undefined && (
                  <p className={`text-sm mt-1 ${staff.batteryLevel < 20 ? 'text-red-500 font-medium' : ''}`}>
                    Battery: {staff.batteryLevel}%
                  </p>
                )}
                <Button className="w-full mt-2" size="sm">
                  View Profile
                </Button>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}