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
import { User, Clock, Loader2, AlertCircle } from "lucide-react";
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
  userRole?: string;
  userId?: string;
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
  userRole,
  userId
}: LocationMapProps) {
  const dispatch = useAppDispatch();
  const [map, setMap] = useState<L.Map | null>(null);
  const [selectedStaff, setSelectedStaff] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Get geofences from Redux store
  const allGeofences = useAppSelector(selectAllGeofences);
  const projectGeofences = useAppSelector(state => 
    projectId && projectId !== "all" 
      ? selectGeofencesByProject(state, projectId) 
      : allGeofences
  );
  
  // Connect to WebSocket for real-time location updates
  // The backend filters based on user role permissions
  const { staffLocations, connected, error, reconnect } = useLocationWebsocket({
    projectId: projectId !== "all" ? projectId : undefined,
    managerId: userRole === "project_manager" ? userId : undefined,
  });

  // Fetch geofences on component mount and when projectId changes
  useEffect(() => {
    setLoading(true);
    const loadData = async () => {
      try {
        await dispatch(fetchGeofences({ 
          project_id: projectId !== "all" ? projectId : undefined,
          active_only: true 
        })).unwrap();
      } catch (err) {
        console.error("Failed to fetch geofences:", err);
      } finally {
        setLoading(false);
      }
    };
    
    loadData();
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
    if (map && !loading && connected) {
      if (staffLocations.length > 0) {
        // If staff locations exist, try to fit bounds to include all staff
        const bounds = L.latLngBounds(
          staffLocations
            .filter(s => s.location)
            .map(s => [s.location.latitude, s.location.longitude])
        );
        
        if (bounds.isValid()) {
          map.fitBounds(bounds, { padding: [100, 100] });
        } else {
          // Default center if no valid bounds
          map.setView([DEFAULT_CENTER[0], DEFAULT_CENTER[1]], 13);
        }
      } else {
        // Center map on default location
        map.setView([DEFAULT_CENTER[0], DEFAULT_CENTER[1]], 13);
      }
    }
  }, [map, staffLocations, loading, connected]);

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
  
  // Show loading state while everything initializes
  if (loading && !connected) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center space-y-2">
          <Loader2 className="h-10 w-10 animate-spin mx-auto mb-2 text-primary" />
          <p className="text-muted-foreground">Initializing map...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-full rounded-lg overflow-hidden border">
      {/* Staff List Sidebar */}
      <div className="absolute top-4 left-4 z-10 w-64 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 rounded-lg border shadow-lg">
        <div className="p-4">
          <h3 className="font-semibold mb-2">Staff in Field</h3>
          <div className="space-y-2 max-h-[400px] overflow-y-auto">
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
                    if (staff.location && map) {
                      // Center map on staff location
                      map.setView(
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
                        Field Staff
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

        {/* Location selector click handler */}
        {onLocationSelect && !isSelectingLocation && (
          <div className="absolute top-4 right-4 z-10 bg-white p-2 rounded-lg shadow-lg">
            <p className="text-sm font-medium">Click on map to select location</p>
          </div>
        )}
        
        {onLocationSelect && (
          <MapClickHandler onLocationSelect={onLocationSelect} />
        )}

        {/* Geofences */}
        {connected && projectGeofences.map((geofence) => (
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
        {connected && staffLocations.map((staff) => (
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
                          : '<div class="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-gray-500 border-2 border-white"></div>'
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
                  <p className="text-sm text-muted-foreground">Field Staff</p>
                  <div className="flex items-center gap-2 mt-2">
                    <Clock className="h-4 w-4" />
                    <span className="text-sm">
                      Last update: {formatLastUpdate(staff.updated_at)}
                    </span>
                  </div>
                  
                  {staff.status === "active" ? (
                    <div className="flex items-center gap-2 mt-1 text-green-500 text-sm">
                      <div className="w-2 h-2 rounded-full bg-green-500"></div>
                      <span>Online</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 mt-1 text-gray-500 text-sm">
                      <div className="w-2 h-2 rounded-full bg-gray-500"></div>
                      <span>Offline</span>
                    </div>
                  )}
                  
                  <Button className="w-full mt-2" size="sm">
                    View Details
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