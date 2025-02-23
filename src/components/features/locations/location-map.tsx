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
import { User, Clock } from "lucide-react";

// Nairobi area mock data
const mockStaffLocations = [
  {
    id: "1",
    name: "Sarah Wilson",
    task: "Site Survey",
    position: [-1.2921, 36.8219], // Near CBD
    status: "active",
    lastUpdate: "2 mins ago",
  },
  {
    id: "2",
    name: "Mike Johnson",
    task: "Equipment Setup",
    position: [-1.3182, 36.8172], // Near Kilimani
    status: "active",
    lastUpdate: "5 mins ago",
  },
];

const mockGeofences = [
  {
    id: "1",
    name: "CBD Site",
    center: [-1.2921, 36.8219],
    radius: 500, // meters
    color: "#2563eb",
  },
  {
    id: "2",
    name: "Kilimani Zone",
    center: [-1.3182, 36.8172],
    radius: 300, // meters
    color: "#16a34a",
  },
];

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
  const [map, setMap] = useState<L.Map | null>(null);
  const [selectedStaff, setSelectedStaff] = useState<string | null>(null);

  useEffect(() => {
    if (map) {
      // Center on Nairobi CBD
      map.setView([-1.2921, 36.8219], 13);
    }
  }, [map]);

  return (
    <div className="relative h-[calc(100vh-12rem)] rounded-lg overflow-hidden border">
      {/* Staff List Sidebar */}
      <div className="absolute top-4 left-4 z-[1000] w-64 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 rounded-lg border shadow-lg">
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

      {isSelectingLocation && (
        <div className="absolute top-4 right-4 z-[1000] bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 p-4 rounded-lg border shadow-lg">
          <p className="text-sm font-medium mb-2">
            Click on the map to select location
          </p>
          <p className="text-xs text-muted-foreground">
            Click anywhere on the map to set the geofence center point
          </p>
        </div>
      )}

      {/* Map */}
      <MapContainer
        center={[-1.2921, 36.8219]} // Nairobi CBD
        zoom={13}
        className="h-full w-full"
        whenCreated={setMap}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {onLocationSelect && (
          <MapClickHandler onLocationSelect={onLocationSelect} />
        )}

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
