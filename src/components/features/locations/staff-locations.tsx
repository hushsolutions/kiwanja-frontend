/* eslint-disable @typescript-eslint/no-unused-vars */
import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, Phone, AlertCircle, Clock, User, Loader2, Filter, XCircle } from "lucide-react";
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
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { NearbyStaff } from "@/types/staff";
import { fetchStaffList } from "@/redux/thunks/staffThunks";
import { selectStaffError, selectStaffLoading } from "@/redux/selectors/staffSelectors";

interface StaffLocationsProps {
  projectId?: string;
  userRole?: string;
  userId?: string;
}

export function StaffLocations({ projectId, userRole, userId }: StaffLocationsProps) {
  const dispatch = useAppDispatch();
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const isLoading = useAppSelector(selectStaffLoading);
  const error = useAppSelector(selectStaffError);
  const [staffMembers, setStaffMembers] = useState<NearbyStaff[]>([]);
  
  // Connect to websocket for real-time updates
  const { staffLocations, connected, error: wsError } = useLocationWebsocket({
    projectId: projectId !== "all" ? projectId : undefined,
    managerId: userRole === "project_manager" ? userId : undefined,
  });

  // Load initial staff data and refresh when project changes
  useEffect(() => {
    if (userRole === "admin" || userRole === "project_manager") {
      const filters: any = {};
      
      if (projectId && projectId !== "all") {
        filters.project_id = projectId;
      }
      
      if (userRole === "project_manager") {
        filters.manager_id = userId;
      }
      
      dispatch(fetchStaffList(filters));
    }
  }, [dispatch, projectId, userRole, userId]);

  // Update staff list when websocket data changes
  useEffect(() => {
    if (connected && staffLocations.length > 0) {
      setStaffMembers(staffLocations);
    }
  }, [connected, staffLocations]);

  // Show connection errors
  useEffect(() => {
    if (wsError) {
      toast.error("Location service connection error", {
        description: wsError
      });
    }
  }, [wsError]);

  // Filter staff based on status
  const filteredStaff = statusFilter 
    ? staffMembers.filter((staff) => staff.status === statusFilter)
    : staffMembers;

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
      return <Badge variant="default" className="bg-green-500">Online</Badge>;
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

  // Handle view on map button click
  const handleViewOnMap = (staffId: string) => {
    // This would typically center the map on this staff member
    toast.info("View on map functionality", {
      description: "This would center the map on the staff member"
    });
  };

  // Handle contact staff button click
  const handleContactStaff = (staffId: string) => {
    toast.info("Contact functionality", {
      description: "This would open contact options for the staff member"
    });
  };

  if (isLoading || !connected) {
    return (
      <Card className="h-full overflow-hidden">
        <div className="flex items-center justify-center h-full">
          <div className="text-center space-y-2">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2 text-primary" />
            <p className="text-muted-foreground">Loading staff locations...</p>
          </div>
        </div>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="h-full overflow-hidden">
        <div className="flex flex-col items-center justify-center h-full p-6">
          <XCircle className="h-12 w-12 text-destructive mb-4" />
          <h3 className="font-medium text-lg">Error Loading Staff</h3>
          <p className="text-muted-foreground text-center mt-2 mb-4">{error}</p>
          <Button 
            onClick={() => dispatch(fetchStaffList({}))}
            variant="outline"
          >
            Retry
          </Button>
        </div>
      </Card>
    );
  }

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
          </div>
        </div>

        {/* Staff List */}
        <div className="space-y-4 overflow-y-auto max-h-[calc(100vh-20rem)]">
          {filteredStaff.length === 0 ? (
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
            filteredStaff.map((staff) => (
              <Card key={staff.staff_id} className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <User className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">{staff.name}</p>
                      {staff.location && (
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <MapPin className="h-4 w-4" />
                          <span>
                            {staff.location.latitude.toFixed(4)}, {staff.location.longitude.toFixed(4)}
                          </span>
                        </div>
                      )}
                      <p className="text-xs text-muted-foreground mt-1">
                        Field Staff
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="flex items-center gap-2 mb-2">
                        {getStatusBadge(staff.status || "unknown", false)}
                      </div>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Clock className="h-4 w-4" />
                        <span>{formatLastUpdate(staff.updated_at)}</span>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="h-8 w-8 p-0"
                        title="View on map"
                        onClick={() => handleViewOnMap(staff.staff_id)}
                      >
                        <MapPin className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="h-8 w-8 p-0"
                        title="Contact staff"
                        onClick={() => handleContactStaff(staff.staff_id)}
                      >
                        <Phone className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      </div>
    </Card>
  );
}