/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect } from "react";
import { useAppDispatch } from "@/redux/hooks";
import { updateStaffLocation } from "@/redux/thunks/staffThunks";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { MapPin, Loader2, AlertCircle, Check } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Staff } from "@/types/staff";

interface UpdateStaffLocationProps {
  staff: Staff;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function UpdateStaffLocation({
  staff,
  onSuccess,
  onCancel,
}: UpdateStaffLocationProps) {
  const dispatch = useAppDispatch();
  
  const [location, setLocation] = useState<{
    latitude: number;
    longitude: number;
    accuracy?: number;
    accuracy_level?: "HIGH" | "MEDIUM" | "LOW";
    battery_level?: number;
    is_moving?: boolean;
  }>({
    latitude: staff.current_location?.latitude || 0,
    longitude: staff.current_location?.longitude || 0,
    accuracy: staff.current_location?.accuracy,
    accuracy_level: staff.current_location?.accuracy_level,
    battery_level: staff.current_location?.battery_level,
    is_moving: staff.current_location?.is_moving,
  });
  
  const [projectId, setProjectId] = useState<string | undefined>(
    staff.current_project
  );
  const [taskId, setTaskId] = useState<string | undefined>();
  const [useCurrentLocation, setUseCurrentLocation] = useState(false);
  const [includeDeviceInfo, setIncludeDeviceInfo] = useState(true);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  
  // Get current location
  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            ...location,
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
            accuracy_level: position.coords.accuracy <= 10 
              ? "HIGH" 
              : position.coords.accuracy <= 50 
              ? "MEDIUM" 
              : "LOW",
          });
          setUseCurrentLocation(true);
          setError(null);
        },
        (err) => {
          setError(`Error getting location: ${err.message}`);
          setUseCurrentLocation(false);
        }
      );
    } else {
      setError("Geolocation is not supported by this browser");
    }
  };
  
  // Get battery level if supported
//   const getBatteryInfo = async () => {
//     if (
//       "getBattery" in navigator || 
//       // @ts-ignore - Some browsers implement this differently
//       ("battery" in navigator && "level" in navigator.battery)
//     ) {
//       try {
//         const battery = await (
//           'getBattery' in navigator
//             ? (navigator as any).getBattery()
//             : Promise.resolve((navigator as any).battery)
//         );
        
//         setLocation({
//           ...location,
//           battery_level: Math.round(battery.level * 100),
//         });
//       } catch (err) {
//         console.error("Error getting battery info:", err);
//       }
//     }
//   };
  
  // Effect to get battery info
//   useEffect(() => {
//     if (includeDeviceInfo) {
//       getBatteryInfo();
//     }
//   }, []);
  
  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!location.latitude || !location.longitude) {
      setError("Location coordinates are required");
      return;
    }
    
    try {
      setLoading(true);
      setError(null);
      setSuccess(null);
      
      // Prepare location data
      const locationData = {
        location: {
          latitude: location.latitude,
          longitude: location.longitude,
          timestamp: new Date().toISOString(),
          ...((includeDeviceInfo && location.accuracy) 
            ? { accuracy: location.accuracy } 
            : {}),
          ...((includeDeviceInfo && location.accuracy_level) 
            ? { accuracy_level: location.accuracy_level } 
            : {}),
          ...((includeDeviceInfo && location.battery_level) 
            ? { battery_level: location.battery_level } 
            : {}),
          ...((includeDeviceInfo && location.is_moving !== undefined) 
            ? { is_moving: location.is_moving } 
            : {}),
        },
        ...(projectId ? { project_id: projectId } : {}),
        ...(taskId ? { task_id: taskId } : {}),
      };
      
      // Update location
      await dispatch(
        updateStaffLocation({
          id: staff.id,
          ...locationData,
        })
      ).unwrap();
      
      setSuccess("Location updated successfully");
      
      if (onSuccess) {
        onSuccess();
      }
    } catch (err: any) {
      setError(err.message || "Failed to update location");
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">Update Staff Location</h3>
        <div className="text-sm text-muted-foreground">
          Staff: {staff.user_name}
        </div>
      </div>
      
      {/* Success message */}
      {success && (
        <Alert className="mb-4 bg-green-500/10 text-green-500 border-green-500/20">
          <Check className="h-4 w-4" />
          <AlertDescription>{success}</AlertDescription>
        </Alert>
      )}
      
      {/* Error message */}
      {error && (
        <Alert variant="destructive" className="mb-4">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label className="flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              Location Coordinates
            </Label>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={getCurrentLocation}
              disabled={loading}
            >
              {useCurrentLocation ? "Location Captured" : "Use Current Location"}
            </Button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Latitude</Label>
              <Input
                type="number"
                step="0.000001"
                value={location.latitude}
                onChange={(e) => 
                  setLocation({ ...location, latitude: parseFloat(e.target.value) })
                }
                required
                disabled={loading || useCurrentLocation}
              />
            </div>
            
            <div className="space-y-2">
              <Label>Longitude</Label>
              <Input
                type="number"
                step="0.000001"
                value={location.longitude}
                onChange={(e) => 
                  setLocation({ ...location, longitude: parseFloat(e.target.value) })
                }
                required
                disabled={loading || useCurrentLocation}
              />
            </div>
          </div>
          
          {useCurrentLocation && location.accuracy && (
            <div className="text-sm p-3 bg-accent/50 rounded-lg">
              <p>
                Accuracy: {location.accuracy.toFixed(1)} meters ({location.accuracy_level})
              </p>
            </div>
          )}
        </div>
        
        <div className="flex items-center space-x-2">
          <Checkbox
            id="include-device-info"
            checked={includeDeviceInfo}
            onCheckedChange={(checked) => 
              setIncludeDeviceInfo(checked as boolean)
            }
            disabled={loading}
          />
          <label
            htmlFor="include-device-info"
            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
          >
            Include device information (battery, accuracy)
          </label>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Project</Label>
            <Select
              value={projectId}
              onValueChange={setProjectId}
              disabled={loading}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select project" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">No Project</SelectItem>
                {/* In a real app, we would map through available projects */}
                <SelectItem value="1">Project 1</SelectItem>
                <SelectItem value="2">Project 2</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="space-y-2">
            <Label>Current Task</Label>
            <Select
              value={taskId}
              onValueChange={setTaskId}
              disabled={loading || !projectId}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select task" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">No Task</SelectItem>
                {/* In a real app, we would map through available tasks for the selected project */}
                <SelectItem value="1">Task 1</SelectItem>
                <SelectItem value="2">Task 2</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        
        <div className="space-y-2">
          <Label>Is Moving?</Label>
          <Select
            value={location.is_moving ? "true" : "false"}
            onValueChange={(value) => 
              setLocation({ ...location, is_moving: value === "true" })
            }
            disabled={loading || !includeDeviceInfo}
          >
            <SelectTrigger>
              <SelectValue placeholder="Is staff moving?" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="true">Yes</SelectItem>
              <SelectItem value="false">No</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        <div className="flex justify-end gap-3 pt-2">
          {onCancel && (
            <Button 
              type="button" 
              variant="outline" 
              onClick={onCancel}
              disabled={loading}
            >
              Cancel
            </Button>
          )}
          
          <Button type="submit" disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Updating...
              </>
            ) : (
              "Update Location"
            )}
          </Button>
        </div>
      </form>
    </Card>
  );
}