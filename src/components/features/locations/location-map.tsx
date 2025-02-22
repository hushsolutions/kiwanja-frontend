import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Circle, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Clock, User } from "lucide-react";

// Mock data - replace with real data
const mockStaffLocations = [
  {
    id: "1",
    name: "Sarah Wilson",
    task: "Site Survey",
    position: [51.505, -0.09],
    status: "active",
    lastUpdate: "2 mins ago",
  },
  {
    id: "2",
    name: "Mike Johnson",
    task: "Equipment Setup",
    position: [51.51, -0.1],
    status: "active",
    lastUpdate: "5 mins ago",
  },
];

const mockGeofences = [
  {
    id: "1",
    name: "Site A",
    center: [51.505, -0.09],
    radius: 500, // meters
    color: "#2563eb",
  },
  {
    id: "2",
    name: "Site B",
    center: [51.51, -0.1],
    radius: 300, // meters
    color: "#16a34a",
  },
];

interface LocationMapProps {
  projectId?: string;
}

export function LocationMap({ projectId }: LocationMapProps) {
  const [map, setMap] = useState<L.Map | null>(null);
  const [selectedStaff, setSelectedStaff] = useState<string | null>(null);

  useEffect(() => {
    if (map && mockStaffLocations.length > 0) {
      const bounds = L.latLngBounds(
        mockStaffLocations.map((staff) => staff.position),
      );
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [map]);

  return (
    <div className="relative h-[calc(100vh-12rem)] rounded-lg overflow-hidden border">
      {/* Staff List Sidebar */}
      <div className="absolute top-4 left-4 z-[410] w-64 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 rounded-lg border shadow-lg">
        <div className="p-4">
          <h3 className="font-semibold mb-2">Staff in Field</h3>
          <div className="space-y-2">
            {mockStaffLocations.map((staff) => (
              <div
                key={staff.id}
                className={`p-3 rounded-lg cursor-pointer transition-colors border ${
                  selectedStaff === staff.id
                    ? "bg-primary/10 border-primary"
                    : "hover:bg-accent"
                }`}
                onClick={() => {
                  setSelectedStaff(staff.id);
                  map?.setView(staff.position, 16);
                }}
              >
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                    <User className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">{staff.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {staff.task}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                  <Clock className="h-3 w-3" />
                  <span>{staff.lastUpdate}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Map */}
      <MapContainer
        center={[51.505, -0.09]}
        zoom={13}
        className="h-full w-full"
        whenCreated={setMap}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          className="dark:invert" // Invert colors in dark mode
        />

        {/* Geofences */}
        {mockGeofences.map((geofence) => (
          <Circle
            key={geofence.id}
            center={geofence.center}
            radius={geofence.radius}
            pathOptions={{
              color: geofence.color,
              fillColor: geofence.color,
              fillOpacity: 0.1,
            }}
          >
            <Popup>
              <div className="p-2">
                <h3 className="font-medium">{geofence.name}</h3>
                <p className="text-sm text-muted-foreground">
                  Radius: {geofence.radius}m
                </p>
              </div>
            </Popup>
          </Circle>
        ))}

        {/* Staff Markers */}
        {mockStaffLocations.map((staff) => (
          <Marker
            key={staff.id}
            position={staff.position}
            icon={L.divIcon({
              className: "bg-transparent",
              html: `
                <div class="relative">
                  <div class="absolute -translate-x-1/2 -translate-y-1/2">
                    <div class="h-8 w-8 rounded-full bg-primary text-white flex items-center justify-center shadow-lg">
                      ${staff.name.charAt(0)}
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
                <p className="text-sm text-muted-foreground">{staff.task}</p>
                <div className="flex items-center gap-2 mt-2">
                  <Clock className="h-4 w-4" />
                  <span className="text-sm">
                    Last update: {staff.lastUpdate}
                  </span>
                </div>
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
