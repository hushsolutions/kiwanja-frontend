/* eslint-disable @typescript-eslint/no-unused-vars */
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, Phone, AlertCircle, Clock, User } from "lucide-react";

interface StaffLocationsProps {
  projectId?: string;
}

// Mock data - replace with real data
const staffLocations = [
  {
    id: "1",
    name: "Sarah Wilson",
    location: "Site A - North Zone",
    status: "active",
    lastUpdate: "2 mins ago",
    coordinates: "51.505, -0.09",
    alert: null,
  },
  {
    id: "2",
    name: "Mike Johnson",
    location: "Site B - Construction Area",
    status: "active",
    lastUpdate: "5 mins ago",
    coordinates: "51.51, -0.1",
    alert: "Out of zone",
  },
];

export function StaffLocations({ projectId }: StaffLocationsProps) {
  return (
    <Card className="h-full overflow-hidden">
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="font-semibold">Staff Locations</h3>
            <p className="text-sm text-muted-foreground">
              Real-time staff location tracking
            </p>
          </div>
          <Button variant="outline" size="sm">
            Export Data
          </Button>
        </div>

        <div className="space-y-4">
          {staffLocations.map((staff) => (
            <Card key={staff.id} className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <User className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">{staff.name}</p>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <MapPin className="h-4 w-4" />
                      <span>{staff.location}</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {staff.coordinates}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="flex items-center gap-2 mb-2">
                      {staff.alert ? (
                        <Badge variant="destructive" className="flex gap-1">
                          <AlertCircle className="h-3 w-3" />
                          {staff.alert}
                        </Badge>
                      ) : (
                        <Badge variant="default" className="bg-green-500">
                          On Site
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Clock className="h-4 w-4" />
                      <span>{staff.lastUpdate}</span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                      <MapPin className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                      <Phone className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </Card>
  );
}
