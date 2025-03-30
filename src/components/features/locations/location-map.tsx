/* eslint-disable @typescript-eslint/no-unused-vars */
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
import { fetchGeofences } from "@/redux/thunks/geofenceThunks";
import { selectAllGeofences, selectGeofencesByProject } from "@/redux/selectors/geofenceSelectors";
import { useLocationWebsocket } from "@/lib/hooks/use-location-webhook";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";

// Default center coordinates (Nairobi area)
const DEFAULT_CENTER = [-1.2921, 36.8219]; // Nairobi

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
  
  // Get geofences from Redux store
  const allGeofences = useAppSelector(selectAllGeofences);
  const projectGeofences = useAppSelector(state => 
    projectId && projectId !== "all" 
      ? selectGeofencesByProject(state, projectId) 
      : allGeofences
  );
  
  // Connect to WebSocket for real-time location updates
  const { staffLocations, connected, error, reconnect } = useLocationWebsocket({
    projectId: projectId !== "all" ? projectId : undefined,
  });

  // Fetch geofences on component mount and when projectId changes
  useEffect(() => {
    dispatch(fetchGeofences({ 
      project_id: projectId !== "all" ? projectId : undefined,
      active_only: true 
    }));
  }, [dispatch, projectId]);

  // Show websocket connection errors
  useEffect(() => {
    if (error) {
      toast.error("Location service connection error", {
        description: error
      });
    }
  }, [error]);

  useEffect(() => {
    if (map) {
      // Center map on default location
      map.setView([DEFAULT_CENTER[0], DEFAULT_CENTER[1]], 13);
    }
  }, [map]);

  // Generate a color based on geofence type
  const getGeofenceColor = (type: string) => {
    switch (type) {
      case 'work_site':
        return "#2563eb"; // blue
      case 'restricted':
        return "#dc2626"; // red
      case 'checkpoint':
        return "#eab308"; // yellow
      default:
        return "#6b7280"; // gray
    }
  };

  const formatLastUpdate = (timestamp: string | undefined) => {
    if (!timestamp) return "Unknown";
    try {
      return formatDistanceToNow(new Date(timestamp), { addSuffix: true });
    } catch (e) {
      return "Invalid date";
    }
  };

  return (
    <div className="relative h-[calc(100vh-12rem)] rounded-lg overflow-hidden border">
      {/* Staff List Sidebar */}
      <div className="absolute top-4 left-4 z-10 w-64 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 rounded-lg border shadow-lg">
        <div className="p-4">
          <h3 className="font-semibold mb-2">Staff in Field</h3>
          <div className="space-y-2">
            {!connected ? (
              <div className="flex flex-col items-center justify-center p-4 space-y-2">
                <div className="flex items-center">
                  <Loader2 className="h-5 w-5 animate-spin text-muted-foreground mr-2" />
                  <span className="text-sm text-muted-foreground">Connecting to location service...</span>
                </div>
                {error && (
                  <div className="text-xs text-destructive">
                    {error}
                  </div>
                )}
                {error && (
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => reconnect && reconnect()}
                    className="mt-2"
                  >
                    Retry Connection
                  </Button>
                )}
              </div>
            ) : staffLocations.length === 0 ? (
              <div className="text-sm text-muted-foreground p-3">
                No staff members found in this area.
              </div>
            ) : (
              staffLocations.map((staff) => (
                <div
                  key={staff.staff_id}
                  className={`p-3 rounded-lg cursor-pointer transition-colors border ${
                    selectedStaff === staff.staff_id
                      ? "bg-primary/10 border-primary"
                      : "hover:bg-accent"
                  }`}
                  onClick={() => {
                    setSelectedStaff(staff.staff_id);
                    if (staff.location) {
                      // Center map on staff location
                      map?.setView(
                        [staff.location.latitude, staff.location.longitude], 
                        16
                      );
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
                        {"Field Staff"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    <span>{formatLastUpdate(staff.updated_at)}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {isSelectingLocation && (
        <div className="absolute top-4 right-4 z-10 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 p-4 rounded-lg border shadow-lg">
          <p className="text-sm font-medium mb-2">
            Click on the map to select location
          </p>
          <p className="text-xs text-muted-foreground">
            Click anywhere on the map to set the geofence center point
          </p>
        </div>
      )}

      {/* Connection Error */}
      {error && (
        <div className="absolute top-4 right-4 z-10 bg-destructive/90 text-destructive-foreground p-4 rounded-lg border shadow-lg">
          <p className="text-sm font-medium">Connection Error</p>
          <p className="text-xs mb-2">{error}</p>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => reconnect && reconnect()}
            className="bg-background/20 hover:bg-background/40 text-white"
          >
            <Loader2 className="h-3 w-3 mr-1" />
            Retry Connection
          </Button>
        </div>
      )}

      {/* Map */}
      <MapContainer
        center={[DEFAULT_CENTER[0], DEFAULT_CENTER[1]]}
        zoom={13}
        className="h-full w-full"
        style={{ zIndex: 0 }}
        ref={setMap}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {onLocationSelect && (
          <MapClickHandler onLocationSelect={onLocationSelect} />
        )}

        {/* Geofences */}
        {projectGeofences.map((geofence) => (
          <Circle
            key={geofence.id}
            center={[geofence.coordinates.latitude, geofence.coordinates.longitude]}
            radius={geofence.radius}
            pathOptions={{
              color: getGeofenceColor(geofence.type),
              fillColor: getGeofenceColor(geofence.type),
              fillOpacity: 0.1,
            }}
          >
            <Popup>
              <div className="p-2">
                <h3 className="font-medium">{geofence.name}</h3>
                {geofence.description && (
                  <p className="text-sm text-muted-foreground mb-1">
                    {geofence.description}
                  </p>
                )}
                <p className="text-sm text-muted-foreground">
                  Radius: {geofence.radius}m
                </p>
                <p className="text-sm text-muted-foreground">
                  Type: {geofence.type.replace('_', ' ')}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Alerts: {geofence.alert_type.replace('_', ' ')}
                </p>
              </div>
            </Popup>
          </Circle>
        ))}

        {/* Staff Markers */}
        {staffLocations.map((staff) => (
          staff.location && (
            <Marker
              key={staff.staff_id}
              position={[staff.location.latitude, staff.location.longitude]}
              icon={L.divIcon({
                className: "bg-transparent",
                html: `
                  <div class="relative">
                    <div class="absolute -translate-x-1/2 -translate-y-1/2">
                      <div class="h-8 w-8 rounded-full bg-primary text-white flex items-center justify-center shadow-lg">
                        ${staff.name ? staff.name.charAt(0) : "U"}
                      </div>
                      ${
                        staff.status === "active"
                          ? '<div class="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-green-500 border-2 border-white"></div>'
                          : ""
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
                  <p className="text-sm text-muted-foreground">{ "Field Staff"}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <Clock className="h-4 w-4" />
                    <span className="text-sm">
                      Last update: {formatLastUpdate(staff.updated_at)}
                    </span>
                  </div>
                  <Button className="w-full mt-2" size="sm">
                    View Profile
                  </Button>
                </div>
              </Popup>
            </Marker>
          )
        ))}
      </MapContainer>
    </div>
  );
}