/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from "react";
import { useAppDispatch } from "@/redux/hooks";
import { recordStaffAttendance } from "@/redux/thunks/staffThunks";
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
import { Textarea } from "@/components/ui/textarea";
import { MapPin, Clock, Calendar, Check, Loader2, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Staff, StaffAttendance } from "@/types/staff";

interface StaffAttendanceFormProps {
  staff: Staff;
  onSuccess?: (attendance: StaffAttendance) => void;
}

export function StaffAttendanceForm({ staff, onSuccess }: StaffAttendanceFormProps) {
  const dispatch = useAppDispatch();
  
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [checkInTime, setCheckInTime] = useState(
    new Date().toTimeString().split(' ')[0].substring(0, 5)
  );
  const [checkOutTime, setCheckOutTime] = useState(
    new Date(new Date().getTime() + 8 * 60 * 60 * 1000)
      .toTimeString()
      .split(' ')[0]
      .substring(0, 5)
  );
  const [status, setStatus] = useState<"present" | "absent" | "late" | "half_day">("present");
  const [notes, setNotes] = useState("");
  const [useCurrentLocation, setUseCurrentLocation] = useState(false);
  const [location, setLocation] = useState<{
    latitude: number;
    longitude: number;
    accuracy?: number;
    accuracy_level?: "HIGH" | "MEDIUM" | "LOW";
  } | null>(null);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Get current location
  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const accuracy = position.coords.accuracy;
          const accuracyLevel: "HIGH" | "MEDIUM" | "LOW" = 
            accuracy <= 10 ? "HIGH" : 
            accuracy <= 50 ? "MEDIUM" : "LOW";
            
          setLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy,
            accuracy_level: accuracyLevel as "HIGH" | "MEDIUM" | "LOW" // Ensure accuracy_level is always defined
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

  // Format dates for API
  const formatDateTime = (date: string, time: string) => {
    return `${date}T${time}:00Z`;
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      setError(null);
      setSuccess(null);
      
      // Prepare attendance data
      const attendanceData = {
        date: date,
        check_in: formatDateTime(date, checkInTime),
        check_out: formatDateTime(date, checkOutTime),
        status: status,
        notes: notes,
        ...(useCurrentLocation && location
          ? {
              location: {
                latitude: location.latitude,
                longitude: location.longitude,
                accuracy: location.accuracy ?? 0, // Ensure accuracy is always a number
                accuracy_level: location.accuracy_level ?? "LOW", // Ensure accuracy_level is always defined
                timestamp: new Date().toISOString(),
                battery_level: 100, // Placeholder, replace with actual battery level if available
                is_moving: false, // Placeholder, replace with actual moving status if available
              },
            }
          : {})
      };
      
      // Record attendance
      const result = await dispatch(
        recordStaffAttendance({
          id: staff.id,
          ...attendanceData,
        })
      ).unwrap();
      
      setSuccess("Attendance recorded successfully");
      
      // Reset form
      setNotes("");
      
      if (onSuccess) {
        onSuccess(result);
      }
    } catch (err: any) {
      setError(err.message || "Failed to record attendance");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">Record Attendance</h3>
        <div className="text-sm text-muted-foreground">
          Staff ID: {staff.id}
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Date
            </Label>
            <Input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
              disabled={loading}
            />
          </div>
          
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Status
            </Label>
            <Select
              value={status}
              onValueChange={(value: "present" | "absent" | "late" | "half_day") => 
                setStatus(value)
              }
              disabled={loading}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="present">Present</SelectItem>
                <SelectItem value="absent">Absent</SelectItem>
                <SelectItem value="late">Late</SelectItem>
                <SelectItem value="half_day">Half Day</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Check In Time
            </Label>
            <Input
              type="time"
              value={checkInTime}
              onChange={(e) => setCheckInTime(e.target.value)}
              required
              disabled={loading || status === "absent"}
            />
          </div>
          
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Check Out Time
            </Label>
            <Input
              type="time"
              value={checkOutTime}
              onChange={(e) => setCheckOutTime(e.target.value)}
              required
              disabled={loading || status === "absent"}
            />
          </div>
        </div>
        
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label className="flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              Location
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
          
          {useCurrentLocation && location && (
            <div className="text-sm p-3 bg-accent/50 rounded-lg">
              <p>
                Latitude: {location.latitude.toFixed(6)}, Longitude:{" "}
                {location.longitude.toFixed(6)}
              </p>
              {location.accuracy && (
                <p className="mt-1">
                  Accuracy: {location.accuracy.toFixed(1)} meters ({location.accuracy_level})
                </p>
              )}
            </div>
          )}
        </div>
        
        <div className="space-y-2">
          <Label>Notes (Optional)</Label>
          <Textarea
            placeholder="Add any relevant notes about this attendance record"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            disabled={loading}
          />
        </div>
        
        <div className="flex justify-end pt-2">
          <Button type="submit" disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Recording...
              </>
            ) : (
              "Record Attendance"
            )}
          </Button>
        </div>
      </form>
    </Card>
  );
}