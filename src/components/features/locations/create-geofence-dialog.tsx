/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MapPin } from "lucide-react";
import { Label } from "@/components/ui/label";
// import { useToast } from "@/components/ui/use-toast";
import { createGeofence } from "@/redux/thunks/geofenceThunks";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { selectAllProjects } from "@/redux/selectors/projectSelectors";
import { GeofenceCreateData } from "@/types/geofence";
import { fetchProjects } from "@/redux/thunks/projectThunks";

interface CreateGeofenceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedLocation?: { lat: number; lng: number };
}

export function CreateGeofenceDialog({
  open,
  onOpenChange,
  selectedLocation,
}: CreateGeofenceDialogProps) {
  // const { toast } = useToast();
  const dispatch = useAppDispatch();
  const projects = useAppSelector(selectAllProjects);
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState<Partial<GeofenceCreateData>>({
    name: "",
    description: "",
    project_id: "",
    type: "work_site",
    radius: 100,
    alert_type: "entry_exit",
    coordinates: {
      latitude: selectedLocation?.lat || 0,
      longitude: selectedLocation?.lng || 0
    }    
  });

  // Load projects if they're not already loaded
  useEffect(() => {
    if (projects.length === 0) {
      dispatch(fetchProjects({}));
    }
  }, [dispatch, projects.length]);

  // Update coordinates when selectedLocation changes
  useEffect(() => {
    if (selectedLocation) {
      setFormData(prev => ({
        ...prev,
        coordinates: {
          latitude: selectedLocation.lat,
          longitude: selectedLocation.lng
        }
      }));
    }
  }, [selectedLocation]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement> | 
    { target: { name: string; value: string | number } }
  ) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate form data
    if (!formData.name || !formData.project_id || !formData.coordinates) {
      alert("Missing required fields");
      // toast({
      //   title: "Missing required fields",
      //   description: "Please fill out all required fields and select a location on the map.",
      //   variant: "destructive"
      // });
      return;
    }
    
    setLoading(true);
    
    try {
      // Create geofence
      await dispatch(createGeofence(formData as GeofenceCreateData)).unwrap();
      
      alert("Geofence created");
      // toast({
      //   title: "Geofence created",
      //   description: "The geofence has been successfully created."
      // });
      
      // Close dialog and reset form
      onOpenChange(false);
      setFormData({
        name: "",
        description: "",
        project_id: "",
        type: "work_site",
        radius: 100,
        alert_type: "entry_exit",
      });
    } catch (error: any) {
      alert("Failed to create geofence");
      // toast({
      //   title: "Failed to create geofence",
      //   description: error.message || "An unexpected error occurred",
      //   variant: "destructive"
      // });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New Geofence</DialogTitle>
          <DialogDescription>
            Define a new geofence area for your project site.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6 py-4">
          <div className="grid gap-6">
            <div className="space-y-2">
              <Label>Geofence Name</Label>
              <Input 
                name="name"
                value={formData.name || ""}
                onChange={handleChange}
                required 
                placeholder="Enter geofence name" 
              />
            </div>

            <div className="space-y-2">
              <Label>Description</Label>
              <Input 
                name="description"
                value={formData.description || ""}
                onChange={handleChange}
                placeholder="Enter description" 
              />
            </div>

            <div className="space-y-2">
              <Label>Project</Label>
              <Select 
                value={formData.project_id?.toString() || ""} 
                onValueChange={(value) => handleSelectChange("project_id", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select project" />
                </SelectTrigger>
                <SelectContent>
                  {projects.map(project => (
                    <SelectItem key={project.id} value={project.id}>
                      {project.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Radius (meters)</Label>
                <Input 
                  type="number" 
                  name="radius"
                  value={formData.radius || 100}
                  onChange={handleChange}
                  placeholder="Enter radius" 
                  min="50" 
                />
              </div>
              <div className="space-y-2">
                <Label>Type</Label>
                <Select 
                  value={formData.type || "work_site"} 
                  onValueChange={(value) => handleSelectChange("type", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="work_site">Work Site</SelectItem>
                    <SelectItem value="restricted">Restricted Area</SelectItem>
                    <SelectItem value="checkpoint">Checkpoint</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Center Point</Label>
              {selectedLocation ? (
                <div className="flex flex-col gap-2">
                  <div className="p-3 bg-primary/10 rounded-lg flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-primary" />
                    <span>
                      {selectedLocation.lat.toFixed(6)},{" "}
                      {selectedLocation.lng.toFixed(6)}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Click a different location on the map to update
                  </p>
                </div>
              ) : (
                <div className="p-4 border-2 border-dashed rounded-lg text-center">
                  <MapPin className="h-6 w-6 mx-auto mb-2 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">
                    Click on the map to set the center point
                  </p>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label>Alert Settings</Label>
              <Select 
                value={formData.alert_type || "entry_exit"} 
                onValueChange={(value) => handleSelectChange("alert_type", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select alert type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="entry_exit">Entry & Exit</SelectItem>
                  <SelectItem value="entry">Entry Only</SelectItem>
                  <SelectItem value="exit">Exit Only</SelectItem>
                  <SelectItem value="none">No Alerts</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Creating..." : "Create Geofence"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}