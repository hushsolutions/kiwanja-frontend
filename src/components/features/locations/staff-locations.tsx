/* eslint-disable @typescript-eslint/no-unused-vars */
import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, Phone, AlertCircle, Clock, User, Loader2, Filter } from "lucide-react";
import { useLocationWebsocket } from "@/lib/hooks/use-location-webhook";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAppDispatch } from "@/redux/hooks";

interface StaffLocationsProps {
  projectId?: string;
}

export function StaffLocations({ projectId }: StaffLocationsProps) {
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const dispatch = useAppDispatch();
  // Use the websocket hook to get real-time staff locations
  const { staffLocations, connected, error, alerts } = useLocationWebsocket({
    projectId: projectId !== "all" ? projectId : undefined,
  });

  // Show connection errors
  useEffect(() => {
    if (error) {
      toast.error("Location service connection error", {
        description: error
      });
    }
  }, [error]);

  // Filter staff based on status
  const filteredStaff = statusFilter 
    ? staffLocations.filter((staff) => staff.status === statusFilter)
    : staffLocations;

  const getStatusBadge = (status: string, hasAlerts: boolean) => {
    if (hasAlerts) {
      return (
        <Badge variant="destructive" className="flex gap-1">
          <AlertCircle className="h-3 w-3" />
          Geofence Alert
        </Badge>
      );
    }
    
    if (status === "active") {
      return <Badge variant="default" className="bg-green-500">On Site</Badge>;
    } else if (status === "inactive") {
      return <Badge variant="secondary">Offline</Badge>;
    } else {
      return <Badge variant="outline">Unknown</Badge>;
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
    <Card className="h-full overflow-hidden">
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="font-semibold">Staff Locations</h3>
            <p className="text-sm text-muted-foreground">
              Real-time staff location tracking
            </p>
          </div>
          <div className="flex items-center gap-3">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2">
                  <Filter className="h-4 w-4" />
                  {statusFilter ? `Status: ${statusFilter}` : "All Statuses"}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Filter by Status</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setStatusFilter(null)}>
                  All Statuses
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setStatusFilter("active")}>
                  Active
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setStatusFilter("inactive")}>
                  Inactive
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            
            <Button variant="outline" size="sm">
              Export Data
            </Button>
          </div>
        </div>

        {!connected ? (
          <div className="flex items-center justify-center h-40">
            <div className="text-center">
              <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2 text-muted-foreground" />
              <p className="text-muted-foreground">Connecting to location service...</p>
            </div>
          </div>
        ) : filteredStaff.length === 0 ? (
          <div className="text-center py-8 border-2 border-dashed rounded-lg">
            <User className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
            <h3 className="font-medium mb-1">No Staff Found</h3>
            <p className="text-sm text-muted-foreground">
              {statusFilter 
                ? `No staff members with status "${statusFilter}" found`
                : "No staff members are currently tracked in this area"}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredStaff.map((staff) => {
              const hasAlerts = alerts.some(alert => alert.staff_id === staff.id);
              
              return (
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
                          <span>{staff.current_location ? 
                            `${staff.current_location.latitude.toFixed(4)}, ${staff.current_location.longitude.toFixed(4)}` : 
                            "Location unknown"}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          {"Field Staff"}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <div className="flex items-center gap-2 mb-2">
                          {getStatusBadge(staff.status || "unknown", hasAlerts)}
                        </div>
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <Clock className="h-4 w-4" />
                          <span>{formatLastUpdate(staff.last_update)}</span>
                        </div>
                      </div>

                      <div className="flex flex-col gap-2">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-8 w-8 p-0"
                          title="View on map"
                        >
                          <MapPin className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-8 w-8 p-0"
                          title="Contact staff"
                        >
                          <Phone className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                  
                  {/* Show alert details if there are any */}
                  {hasAlerts && (
                    <div className="mt-3 pt-3 border-t">
                      <div className="flex items-start gap-2 text-destructive">
                        <AlertCircle className="h-4 w-4 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium">Geofence Alert</p>
                          <p className="text-xs">
                            Staff member has left their assigned geofence area
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        )}

        {error && (
          <div className="mt-4 p-4 border rounded-md bg-destructive/10 text-destructive">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5" />
              <p className="font-medium">Connection Error</p>
            </div>
            <p className="ml-7 text-sm">{error}</p>
          </div>
        )}
      </div>
    </Card>
  );
}