import { useState } from "react";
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
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setLoading(false);
    onOpenChange(false);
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
              <Input required placeholder="Enter geofence name" />
            </div>

            <div className="space-y-2">
              <Label>Description</Label>
              <Input placeholder="Enter description" />
            </div>

            <div className="space-y-2">
              <Label>Project</Label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Select project" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">Site Survey Alpha</SelectItem>
                  <SelectItem value="2">Location Mapping Beta</SelectItem>
                  <SelectItem value="3">Quality Assessment</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Radius (meters)</Label>
                <Input type="number" placeholder="Enter radius" min="50" />
              </div>
              <div className="space-y-2">
                <Label>Type</Label>
                <Select>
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
              <Select>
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
