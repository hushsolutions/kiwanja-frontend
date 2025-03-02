/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect } from "react";
import { useAppDispatch } from "@/redux/hooks";
import { getNearbyStaff } from "@/redux/thunks/staffThunks";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MapPin, User, Clock, AlertCircle, Loader2 } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { NearbyStaff } from "@/types/staff";

interface NearbyStaffComponentProps {
  defaultLocation?: { latitude: number; longitude: number };
  projectId?: string;
  onSelect?: (staff: NearbyStaff) => void;
}

export function NearbyStaffComponent({
  defaultLocation = { latitude: -1.2921, longitude: 36.8219 }, // Default to Nairobi
  projectId,
  onSelect,
}: NearbyStaffComponentProps) {
  const dispatch = useAppDispatch();
  
  const [location, setLocation] = useState(defaultLocation);
  const [radius, setRadius] = useState(1000); // Default 1km radius
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [nearbyStaff, setNearbyStaff] = useState<NearbyStaff[]>([]);
  const [selectedProject, setSelectedProject] = useState<string | undefined>(projectId);
  const [useCurrentLocation, setUseCurrentLocation] = useState(false);

  // Get current location
  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      setLoading(true);
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
          setUseCurrentLocation(true);
          setLoading(false);
        },
        (err) => {
          setError(`Error getting location: ${err.message}`);
          setUseCurrentLocation(false);
          setLoading(false);
        }
      );
    } else {
      setError("Geolocation is not supported by this browser");
    }
  };

  // Fetch nearby staff
  const fetchNearbyStaff = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const params = {
        latitude: location.latitude,
        longitude: location.longitude,
        radius,
        ...(selectedProject ? { project_id: selectedProject } : {})
      };

      const result = await dispatch(getNearbyStaff(params)).unwrap();
      setNearbyStaff(result);
    } catch (err: any) {
      setError(err.message || "Failed to fetch nearby staff");
      setNearbyStaff([]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch nearby staff when location or radius changes
  useEffect(() => {
    if (location) {
      fetchNearbyStaff();
    }
  }, [location, radius, selectedProject]);

  // Format distance to be more readable
  const formatDistance = (meters: number) => {
    if (meters < 1000) {
      return `${meters.toFixed(0)}m`;
    } else {
      return `${(meters / 1000).toFixed(2)}km`;
    }
  };

  return (
    <div className="space-y-6">
      {/* Location and filters */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Find Nearby Staff</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Latitude</Label>
              <Input
                type="number"
                step="0.000001"
                value={location.latitude}
                onChange={(e) => 
                  setLocation({ ...location, latitude: parseFloat(e.target.value) })
                }
                disabled={useCurrentLocation || loading}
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
                disabled={useCurrentLocation || loading}
              />
            </div>
            
            <Button
              variant="outline"
              onClick={getCurrentLocation}
              disabled={loading}
            >
              {loading ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <MapPin className="h-4 w-4 mr-2" />
              )}
              Use Current Location
            </Button>
          </div>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Radius (meters)</Label>
              <Select
                value={radius.toString()}
                onValueChange={(value) => setRadius(parseInt(value))}
                disabled={loading}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select radius" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="500">500m</SelectItem>
                  <SelectItem value="1000">1km</SelectItem>
                  <SelectItem value="2000">2km</SelectItem>
                  <SelectItem value="5000">5km</SelectItem>
                  <SelectItem value="10000">10km</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label>Project Filter (Optional)</Label>
              <Select
                value={selectedProject}
                onValueChange={setSelectedProject}
                disabled={loading}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Filter by project" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Projects</SelectItem>
                  {/* In a real app, we would fetch and map through projects here */}
                  <SelectItem value="1">Project 1</SelectItem>
                  <SelectItem value="2">Project 2</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <Button
              onClick={fetchNearbyStaff}
              disabled={loading}
            >
              {loading ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <MapPin className="h-4 w-4 mr-2" />
              )}
              Search Area
            </Button>
          </div>
        </div>
      </Card>
      
      {/* Error Display */}
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      
      {/* Results */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Nearby Staff</h3>
          <p className="text-sm text-muted-foreground">
            {nearbyStaff.length} staff members found
          </p>
        </div>
        
        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : nearbyStaff.length === 0 ? (
          <Card className="p-6 text-center">
            <MapPin className="h-8 w-8 mx-auto text-muted-foreground" />
            <p className="mt-2 text-muted-foreground">
              No staff members found in this area
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {nearbyStaff.map((staff) => (
              <Card 
                key={staff.id} 
                className="p-4 cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => onSelect && onSelect(staff)}
              >
                <div className="flex items-center space-x-4">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <User className="h-5 w-5 text-primary" />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <p className="font-medium">{staff.user_name}</p>
                    <p className="text-sm text-muted-foreground truncate">
                      {staff.user_email}
                    </p>
                  </div>
                  
                  <div className="text-right">
                    <div className="inline-flex items-center bg-primary/10 px-2 py-1 rounded-full text-xs text-primary">
                      <MapPin className="h-3 w-3 mr-1" />
                      {formatDistance(staff.distance)}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      <Clock className="h-3 w-3 inline mr-1" />
                      {new Date(staff.last_update).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}