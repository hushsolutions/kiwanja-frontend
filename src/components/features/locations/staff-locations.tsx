/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, Phone, AlertCircle, Clock, User, Loader2 } from "lucide-react";
import api from "@/lib/utils/api";
import { useEffect, useState } from "react";
import { formatDistanceToNow } from "date-fns";

interface StaffLocationsProps {
  projectId?: string;
}

interface StaffLocation {
  id: string;
  user_name: string;
  current_location: {
    latitude: number;
    longitude: number;
    timestamp: string;
  };
  status: string;
  is_inside_geofence?: boolean;
  department?: string;
  contact_info?: string;
}

export function StaffLocations({ projectId }: StaffLocationsProps) {
  const [staffLocations, setStaffLocations] = useState<StaffLocation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStaffLocations = async () => {
      setLoading(true);
      try {
        // Use params to filter by project if needed
        const params = projectId && projectId !== "all" ? { project_id: projectId } : {};
        const response = await api.get('/api/v1/staff', { params });
        
        // Filter to only include staff with location data
        const staffWithLocation = response.data.items.filter((staff: any) => staff.current_location);
        setStaffLocations(staffWithLocation);
      } catch (error) {
        console.error('Failed to fetch staff locations:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStaffLocations();
    
    // Set up polling for real-time updates
    const interval = setInterval(fetchStaffLocations, 30000); // Update every 30 seconds
    
    return () => clearInterval(interval);
  }, [projectId]);
  
  // Format the last update time
  const getTimeDistance = (timestamp: string) => {
    try {
      return formatDistanceToNow(new Date(timestamp), { addSuffix: true });
    } catch (e) {
      return 'unknown time';
    }
  };

  // Format coordinates as a string
  const formatCoordinates = (lat: number, lng: number) => {
    return `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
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
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-40">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : staffLocations.length === 0 ? (
          <div className="text-center py-12">
            <MapPin className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium">No location data available</h3>
            <p className="text-muted-foreground">
              No staff members with location data found
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {staffLocations.map((staff) => (
              <Card key={staff.id} className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <User className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">{staff.user_name}</p>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <MapPin className="h-4 w-4" />
                        <span>{staff.department || "Field location"}</span>
                      </div>
                      {staff.current_location && (
                        <p className="text-xs text-muted-foreground mt-1">
                          {formatCoordinates(
                            staff.current_location.latitude,
                            staff.current_location.longitude
                          )}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="flex items-center gap-2 mb-2">
                        {staff.is_inside_geofence === false ? (
                          <Badge variant="destructive" className="flex gap-1">
                            <AlertCircle className="h-3 w-3" />
                            Out of zone
                          </Badge>
                        ) : (
                          <Badge variant="default" className="bg-green-500">
                            On Site
                          </Badge>
                        )}
                      </div>
                      {staff.current_location && (
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <Clock className="h-4 w-4" />
                          <span>{getTimeDistance(staff.current_location.timestamp)}</span>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col gap-2">
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                        <MapPin className="h-4 w-4" />
                      </Button>
                      {staff.contact_info && (
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                          <Phone className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
}