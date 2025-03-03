// src/components/features/locations/create-geofence-dialog.tsx
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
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
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { createGeofence } from "@/redux/thunks/locationThunks";
import { selectLocationLoading, selectLocationError } from "@/redux/selectors/locationSelectors";
import { selectAllProjects } from "@/redux/selectors/projectSelectors";
import { fetchProjects } from "@/redux/thunks/projectThunks";
import { GeofenceCreateData } from "@/types/location";

// Form schema for validation
const geofenceSchema = z.object({
  name: z.string().min(1, "Name is required").max(100, "Name must be 100 characters or less"),
  type: z.enum(["work_site", "restricted", "checkpoint"]),
  description: z.string().optional(),
  radius: z.coerce.number().min(50, "Radius must be at least 50 meters"),
  alert_type: z.enum(["entry_exit", "entry", "exit", "none"]),
  project_id: z.string().uuid("Please select a valid project"),
});

type GeofenceFormData = z.infer<typeof geofenceSchema>;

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
  const dispatch = useAppDispatch();
  const loading = useAppSelector(selectLocationLoading);
  const error = useAppSelector(selectLocationError);
  const projects = useAppSelector(selectAllProjects);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
    reset,
  } = useForm<GeofenceFormData>({
    resolver: zodResolver(geofenceSchema),
    defaultValues: {
      type: "work_site",
      alert_type: "entry_exit",
      radius: 100,
    },
  });

  // Fetch projects when dialog opens
  useEffect(() => {
    if (open) {
      dispatch(fetchProjects({}));
    }
  }, [dispatch, open]);

  // Reset form when dialog closes
  useEffect(() => {
    if (!open) {
      reset();
    }
  }, [open, reset]);

  const onSubmit = async (data: GeofenceFormData) => {
    if (!selectedLocation) {
      return; // Prevent submission without location
    }

    const geofenceData: GeofenceCreateData = {
      ...data,
      coordinates: {
        latitude: selectedLocation.lat,
        longitude: selectedLocation.lng,
      },
    };

    try {
      await dispatch(createGeofence(geofenceData)).unwrap();
      onOpenChange(false);
    } catch (err) {
      console.error("Failed to create geofence:", err);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto" style={{ zIndex: 9999, position: "fixed" }}>
        <DialogHeader>
          <DialogTitle>Create New Geofence</DialogTitle>
          <DialogDescription>
            Define a new geofence area for your project site.
          </DialogDescription>
        </DialogHeader>
        
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 py-4">
          <div className="grid gap-6">
            <div className="space-y-2">
              <Label>Geofence Name</Label>
              <Input 
                {...register("name")} 
                placeholder="Enter geofence name" 
                className={errors.name ? "border-destructive" : ""}
              />
              {errors.name && (
                <p className="text-sm text-destructive">{errors.name.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label>Description</Label>
              <Input 
                {...register("description")} 
                placeholder="Enter description" 
              />
            </div>

            <div className="space-y-2">
              <Label>Project</Label>
              <Select 
                onValueChange={(value) => setValue("project_id", value)}
              >
                <SelectTrigger className={errors.project_id ? "border-destructive" : ""}>
                  <SelectValue placeholder="Select project" />
                </SelectTrigger>
                <SelectContent className="z-[10000]">
                  {projects.map((project) => (
                    <SelectItem key={project.id} value={project.id}>
                      {project.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.project_id && (
                <p className="text-sm text-destructive">{errors.project_id.message}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Radius (meters)</Label>
                <Input 
                  type="number" 
                  placeholder="Enter radius" 
                  min="50" 
                  {...register("radius")}
                  className={errors.radius ? "border-destructive" : ""}
                />
                {errors.radius && (
                  <p className="text-sm text-destructive">{errors.radius.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label>Type</Label>
                <Select
                  defaultValue="work_site"
                  onValueChange={(value) => setValue("type", value as "work_site" | "restricted" | "checkpoint")}
                >
                  <SelectTrigger className={errors.type ? "border-destructive" : ""}>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent className="z-[10000]">
                    <SelectItem value="work_site">Work Site</SelectItem>
                    <SelectItem value="restricted">Restricted Area</SelectItem>
                    <SelectItem value="checkpoint">Checkpoint</SelectItem>
                  </SelectContent>
                </Select>
                {errors.type && (
                  <p className="text-sm text-destructive">{errors.type.message}</p>
                )}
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
                defaultValue="entry_exit"
                onValueChange={(value) => setValue("alert_type", value as "entry_exit" | "entry" | "exit" | "none")}
              >
                <SelectTrigger className={errors.alert_type ? "border-destructive" : ""}>
                  <SelectValue placeholder="Select alert type" />
                </SelectTrigger>
                <SelectContent className="z-[10000]">
                  <SelectItem value="entry_exit">Entry & Exit</SelectItem>
                  <SelectItem value="entry">Entry Only</SelectItem>
                  <SelectItem value="exit">Exit Only</SelectItem>
                  <SelectItem value="none">No Alerts</SelectItem>
                </SelectContent>
              </Select>
              {errors.alert_type && (
                <p className="text-sm text-destructive">{errors.alert_type.message}</p>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={loading || !selectedLocation}
            >
              {loading ? "Creating..." : "Create Geofence"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}