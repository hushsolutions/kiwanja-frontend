/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react/no-unescaped-entities */
import { useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Users, AlertCircle, Settings, Loader2, Plus } from "lucide-react";
import { useAppSelector, useAppDispatch } from "@/redux/hooks";
import { 
  selectAllGeofences, 
  selectGeofencesByProject,
  selectGeofencesLoading 
} from "@/redux/selectors/geofenceSelectors";
import { fetchGeofences, updateGeofence } from "@/redux/thunks/geofenceThunks";
import { toast } from "sonner";

interface GeofenceManagerProps {
  projectId?: string;
  onAddGeofence?: () => void;
  userRole?: "admin" | "project_manager" | "field_staff";  // <-- Add userRole
}

const getGeofenceTypeColor = (type: string) => {
  const colors = {
    work_site: "bg-blue-500/10 text-blue-500",
    restricted: "bg-red-500/10 text-red-500",
    checkpoint: "bg-yellow-500/10 text-yellow-500",
  };
  return colors[type as keyof typeof colors] || "bg-gray-500/10 text-gray-500";
};

export function GeofenceManager({ projectId, onAddGeofence }: GeofenceManagerProps) {
  const dispatch = useAppDispatch();
  
  // Get geofences from Redux
  const allGeofences = useAppSelector(selectAllGeofences);
  const geofences = useAppSelector(state => 
    projectId && projectId !== "all" 
      ? selectGeofencesByProject(state, projectId) 
      : allGeofences
  );
  const loading = useAppSelector(selectGeofencesLoading);
  
  // Fetch geofences on component mount and when projectId changes
  useEffect(() => {
    dispatch(fetchGeofences({ 
      project_id: projectId !== "all" ? projectId : undefined 
    }));
  }, [dispatch, projectId]);
  
  const handleViewGeofence = (geofenceId: string) => {
    // Could be implemented to center map on this geofence
    toast.info("View geofence", {
      description: `Viewing geofence ${geofenceId}`
    });
  };
  
  const handleEditGeofence = (geofenceId: string) => {
    // Could open an edit dialog
    toast.info("Edit geofence", {
      description: `Editing geofence ${geofenceId}`
    });
  };

  const handleToggleGeofenceStatus = async (geofenceId: string, isActive: boolean) => {
    try {
      await dispatch(updateGeofence({ 
        id: geofenceId, 
        is_active: !isActive 
      })).unwrap();
      
      toast.success(`Geofence ${isActive ? 'deactivated' : 'activated'}`, {
        description: `Geofence status updated successfully`
      });
    } catch (error: any) {
      toast.error("Failed to update geofence", {
        description: error.message || "An unexpected error occurred"
      });
    }
  };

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
            {onAddGeofence && (
              <Button size="sm" onClick={onAddGeofence}>
                <Plus className="h-4 w-4 mr-2" />
                Add New
              </Button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-40">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : geofences.length === 0 ? (
          <div className="text-center py-8 border-2 border-dashed rounded-lg">
            <MapPin className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
            <h3 className="font-medium mb-1">No Geofences</h3>
            <p className="text-sm text-muted-foreground mb-4">
              You haven't created any geofences yet.
            </p>
            {onAddGeofence && (
              <Button size="sm" onClick={onAddGeofence}>
                <Plus className="h-4 w-4 mr-2" />
                Add Geofence
              </Button>
            )}
          </div>
        ) : (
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
                            geofence.is_active ? "default" : "secondary"
                          }
                          className="text-xs cursor-pointer hover:opacity-80"
                          onClick={() => handleToggleGeofenceStatus(geofence.id, geofence.is_active)}
                        >
                          {geofence.is_active ? "active" : "inactive"}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-4 mt-1">
                        {geofence.current_occupants !== undefined && (
                          <div className="flex items-center gap-1 text-sm text-muted-foreground">
                            <Users className="h-4 w-4" />
                            <span>{geofence.current_occupants} active</span>
                          </div>
                        )}
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <MapPin className="h-4 w-4" />
                          <span>{geofence.radius}m radius</span>
                        </div>
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <AlertCircle className="h-4 w-4" />
                          <span>{geofence.alert_type.replace("_", " ")}</span>
                        </div>
                      </div>
                      {geofence.description && (
                        <p className="text-sm mt-2 text-muted-foreground">
                          {geofence.description}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0"
                      onClick={() => handleViewGeofence(geofence.id)}
                      title="View on map"
                    >
                      <MapPin className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0"
                      onClick={() => handleEditGeofence(geofence.id)}
                      title="Edit geofence"
                    >
                      <Settings className="h-4 w-4" />
                    </Button>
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