/* eslint-disable @typescript-eslint/no-unused-vars */
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Users, AlertCircle, Settings } from "lucide-react";

interface GeofenceManagerProps {
  projectId?: string;
}

// Mock data - replace with real data
const geofences = [
  {
    id: "1",
    name: "Site A - Work Zone",
    type: "work_site",
    radius: 500,
    center: [51.505, -0.09],
    activeStaff: 8,
    alerts: 0,
    status: "active",
  },
  {
    id: "2",
    name: "Site B - Restricted Area",
    type: "restricted",
    radius: 300,
    center: [51.51, -0.1],
    activeStaff: 4,
    alerts: 2,
    status: "active",
  },
  {
    id: "3",
    name: "Checkpoint Alpha",
    type: "checkpoint",
    radius: 200,
    center: [51.515, -0.095],
    activeStaff: 0,
    alerts: 0,
    status: "inactive",
  },
];

const getGeofenceTypeColor = (type: string) => {
  const colors = {
    work_site: "bg-blue-500/10 text-blue-500",
    restricted: "bg-red-500/10 text-red-500",
    checkpoint: "bg-yellow-500/10 text-yellow-500",
  };
  return colors[type as keyof typeof colors] || "bg-gray-500/10 text-gray-500";
};

export function GeofenceManager({ projectId }: GeofenceManagerProps) {
  return (
    <Card className="h-full overflow-hidden">
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="font-semibold">Geofence Areas</h3>
            <p className="text-sm text-muted-foreground">
              Manage your geofenced locations
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              Import
            </Button>
            <Button variant="outline" size="sm">
              Export
            </Button>
          </div>
        </div>

        <div className="space-y-4">
          {geofences.map((geofence) => (
            <Card key={geofence.id} className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className={`p-2 rounded-lg ${getGeofenceTypeColor(
                      geofence.type,
                    )}`}
                  >
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-medium">{geofence.name}</p>
                      <Badge
                        variant={
                          geofence.status === "active" ? "default" : "secondary"
                        }
                        className="text-xs"
                      >
                        {geofence.status}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-4 mt-1">
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Users className="h-4 w-4" />
                        <span>{geofence.activeStaff} active</span>
                      </div>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <MapPin className="h-4 w-4" />
                        <span>{geofence.radius}m radius</span>
                      </div>
                      {geofence.alerts > 0 && (
                        <div className="flex items-center gap-1 text-sm text-red-500">
                          <AlertCircle className="h-4 w-4" />
                          <span>{geofence.alerts} alerts</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0"
                    onClick={() => console.log("View geofence", geofence.id)}
                  >
                    <MapPin className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0"
                    onClick={() => console.log("Edit geofence", geofence.id)}
                  >
                    <Settings className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Activity Timeline */}
              {geofence.alerts > 0 && (
                <div className="mt-4 border-t pt-4">
                  <div className="text-sm font-medium mb-2">Recent Alerts</div>
                  <div className="space-y-2">
                    {[...Array(geofence.alerts)].map((_, index) => (
                      <div
                        key={index}
                        className="flex items-center gap-2 text-sm text-muted-foreground"
                      >
                        <div className="h-2 w-2 rounded-full bg-red-500" />
                        <span>Staff member left zone</span>
                        <span className="text-xs">2 mins ago</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </Card>
          ))}
        </div>
      </div>
    </Card>
  );
}
