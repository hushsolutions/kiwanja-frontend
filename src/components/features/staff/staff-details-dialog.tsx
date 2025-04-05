import { useState, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { fetchStaffMember, fetchStaffStats, fetchAttendanceHistory } from "@/redux/thunks/staffThunks";
import { selectCurrentStaff, selectStaffLoading, selectStaffError } from "@/redux/selectors/staffSelectors";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle 
} from "@/components/ui/dialog";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { MapPin, Briefcase, Clock, CheckCircle2, Loader2, BarChart3, Calendar } from "lucide-react";
import {  StaffStats, StaffAttendance } from "@/types/staff";

interface StaffDetailsDialogProps {
  staffId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function StaffDetailsDialog({
  staffId,
  open,
  onOpenChange,
}: StaffDetailsDialogProps) {
  const dispatch = useAppDispatch();
  const staff = useAppSelector(selectCurrentStaff);
  const loading = useAppSelector(selectStaffLoading);
  const error = useAppSelector(selectStaffError);
  const [activeTab, setActiveTab] = useState("overview");
  const [stats, setStats] = useState<StaffStats | null>(null);
  const [attendanceHistory, setAttendanceHistory] = useState<StaffAttendance[]>([]);

  useEffect(() => {
    if (open && staffId) {
      dispatch(fetchStaffMember(staffId));
    }
  }, [dispatch, staffId, open]);

  useEffect(() => {
    if (open && staffId && activeTab === "stats") {
      dispatch(fetchStaffStats(staffId))
        .unwrap()
        .then((data) => setStats(data))
        .catch((error) => console.error("Failed to fetch staff stats:", error));
    }
  }, [dispatch, staffId, activeTab, open]);

  useEffect(() => {
    if (open && staffId && activeTab === "attendance") {
      const threeMonthsAgo = new Date();
      threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);
      
      dispatch(fetchAttendanceHistory({
        id: staffId,
        startDate: threeMonthsAgo.toISOString().split('T')[0],
        endDate: new Date().toISOString().split('T')[0]
      }))
        .unwrap()
        .then((data) => setAttendanceHistory(data))
        .catch((error) => console.error("Failed to fetch attendance history:", error));
    }
  }, [dispatch, staffId, activeTab, open]);

  const formatDate = (dateString?: string) => {
    return dateString ? new Date(dateString).toLocaleString() : "N/A";
  };

  if (loading && !staff) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[800px]">
          <div className="flex justify-center items-center h-40">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  if (error || !staff) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[800px]">
          <DialogHeader>
            <DialogTitle>Error</DialogTitle>
          </DialogHeader>
          <div className="py-6">
            <p className="text-destructive">
              {error || "Failed to load staff details"}
            </p>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[900px] h-[80vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center text-xl font-semibold">
                {staff.user_name?.charAt(0) || "S"}
              </div>
              <div>
                <DialogTitle className="text-2xl">{staff.user_name}</DialogTitle>
                <p className="text-muted-foreground">
                  {staff.department} • {staff.user_email}
                </p>
              </div>
            </div>
            
            <Badge
              variant="outline"
              className={
                staff.status === "active"
                  ? "bg-green-500/10 text-green-500"
                  : staff.status === "inactive"
                  ? "bg-red-500/10 text-red-500"
                  : "bg-yellow-500/10 text-yellow-500"
              }
            >
              {staff.status.replace("_", " ")}
            </Badge>
          </div>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-6">
          <TabsList className="grid grid-cols-2 gap-4 w-full">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            {/* <TabsTrigger value="stats">Performance</TabsTrigger> */}
            <TabsTrigger value="attendance">Attendance</TabsTrigger>
            {/* <TabsTrigger value="location">Location History</TabsTrigger> */}
          </TabsList>

          <TabsContent value="overview" className="space-y-6 mt-6">
            {/* Status Card */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Current Status</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Badge
                      variant="outline"
                      className={
                        staff.status === "active"
                          ? "bg-green-500/10 text-green-500"
                          : staff.status === "inactive"
                          ? "bg-red-500/10 text-red-500"
                          : "bg-yellow-500/10 text-yellow-500"
                      }
                    >
                      {staff.status.replace("_", " ")}
                    </Badge>
                    {staff.current_task && (
                      <Badge variant="default">On Task</Badge>
                    )}
                  </div>
                  
                  {staff.current_project && (
                    <div className="flex items-center gap-3">
                      <Briefcase className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="text-sm text-muted-foreground">Current Project</p>
                        <p>{staff.current_project}</p>
                      </div>
                    </div>
                  )}
                  
                  {staff.current_task && (
                    <div className="flex items-center gap-3">
                      <CheckCircle2 className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="text-sm text-muted-foreground">Current Task</p>
                        <p>{staff.current_task}</p>
                      </div>
                    </div>
                  )}
                </div>
                
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <Clock className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Last Update</p>
                      <p>{formatDate(staff.updated_at)}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <Calendar className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Joined</p>
                      <p>{formatDate(staff.created_at)}</p>
                    </div>
                  </div>
                </div>
              </div>
            </Card>

            {/* Location Information */}
            {staff.current_location && (
              <Card className="p-6">
                <h3 className="text-lg font-semibold mb-4">Current Location</h3>
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <MapPin className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Coordinates</p>
                      <p>
                        {staff.current_location.latitude.toFixed(6)}, {staff.current_location.longitude.toFixed(6)}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <Clock className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Location Updated</p>
                      <p>{formatDate(staff.current_location.last_updated)}</p>
                    </div>
                  </div>
                  
                  {staff.current_location.battery_level !== undefined && (
                    <div className="bg-accent/50 p-3 rounded-lg">
                      <div className="flex justify-between">
                        <span className="text-sm">Battery Level</span>
                        <span className="font-medium">{staff.current_location.battery_level}%</span>
                      </div>
                      <div className="h-2 bg-muted mt-2 rounded-full">
                        <div
                          className="h-2 bg-primary rounded-full transition-all duration-300"
                          style={{ width: `${staff.current_location.battery_level}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </Card>
            )}

            {/* Contact Information */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Contact Information</h3>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-muted-foreground">Email</p>
                  <p>{staff.user_email}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Contact Details</p>
                  <p>{staff.contact_info || "No contact information provided"}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Department</p>
                  <p>{staff.department}</p>
                </div>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="stats">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Staff Performance</h3>
              {loading ? (
                <div className="flex justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : stats ? (
                <div className="space-y-6">
                  {/* Task Statistics */}
                  <div>
                    <h4 className="font-medium text-sm text-muted-foreground mb-3">Task Statistics</h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="bg-accent/50 p-4 rounded-lg">
                        <p className="text-sm text-muted-foreground">Total Tasks</p>
                        <p className="text-2xl font-semibold">{stats.task_stats.total_tasks}</p>
                      </div>
                      <div className="bg-accent/50 p-4 rounded-lg">
                        <p className="text-sm text-muted-foreground">Completed</p>
                        <p className="text-2xl font-semibold">{stats.task_stats.completed_tasks}</p>
                      </div>
                      <div className="bg-accent/50 p-4 rounded-lg">
                        <p className="text-sm text-muted-foreground">Current</p>
                        <p className="text-2xl font-semibold">{stats.task_stats.current_tasks}</p>
                      </div>
                      <div className="bg-accent/50 p-4 rounded-lg">
                        <p className="text-sm text-muted-foreground">Completion Rate</p>
                        <p className="text-2xl font-semibold">{stats.task_stats.completion_rate}%</p>
                      </div>
                    </div>
                  </div>

                  {/* Attendance Statistics */}
                  <div>
                    <h4 className="font-medium text-sm text-muted-foreground mb-3">Attendance Statistics</h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="bg-accent/50 p-4 rounded-lg">
                        <p className="text-sm text-muted-foreground">Present Days</p>
                        <p className="text-2xl font-semibold">{stats.attendance_stats.present_days}</p>
                      </div>
                      <div className="bg-accent/50 p-4 rounded-lg">
                        <p className="text-sm text-muted-foreground">Late Days</p>
                        <p className="text-2xl font-semibold">{stats.attendance_stats.late_days}</p>
                      </div>
                      <div className="bg-accent/50 p-4 rounded-lg">
                        <p className="text-sm text-muted-foreground">Absent Days</p>
                        <p className="text-2xl font-semibold">{stats.attendance_stats.absent_days}</p>
                      </div>
                      <div className="bg-accent/50 p-4 rounded-lg">
                        <p className="text-sm text-muted-foreground">Attendance Rate</p>
                        <p className="text-2xl font-semibold">{stats.attendance_stats.attendance_rate}%</p>
                      </div>
                    </div>
                  </div>

                  {/* Completion Rate Graph - Placeholder */}
                  <div className="mt-6">
                    <h4 className="font-medium mb-3">Completion Rate Trend</h4>
                    <div className="h-[200px] bg-accent/50 flex items-center justify-center rounded-lg">
                      <div className="flex items-center gap-2">
                        <BarChart3 className="h-5 w-5 text-muted-foreground" />
                        <p className="text-muted-foreground">Analytics charts will be implemented in the next phase</p>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="py-8 text-center">
                  <p className="text-muted-foreground">No performance statistics available</p>
                </div>
              )}
            </Card>
          </TabsContent>

          <TabsContent value="attendance">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Attendance History</h3>
              {loading ? (
                <div className="flex justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : attendanceHistory && attendanceHistory.length > 0 ? (
                <div className="space-y-4">
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left py-3 px-4">Date</th>
                          <th className="text-left py-3 px-4">Check In</th>
                          <th className="text-left py-3 px-4">Check Out</th>
                          <th className="text-left py-3 px-4">Status</th>
                          <th className="text-left py-3 px-4">Notes</th>
                        </tr>
                      </thead>
                      <tbody>
                        {attendanceHistory.map((record) => (
                          <tr key={record.id} className="border-b hover:bg-accent/50">
                            <td className="py-3 px-4">{new Date(record.date).toLocaleDateString()}</td>
                            <td className="py-3 px-4">{new Date(record.check_in).toLocaleTimeString()}</td>
                            <td className="py-3 px-4">{new Date(record.check_out).toLocaleTimeString()}</td>
                            <td className="py-3 px-4">
                              <Badge
                                variant="outline"
                                className={
                                  record.status === "present"
                                    ? "bg-green-500/10 text-green-500"
                                    : record.status === "absent"
                                    ? "bg-red-500/10 text-red-500"
                                    : record.status === "late"
                                    ? "bg-yellow-500/10 text-yellow-500"
                                    : "bg-blue-500/10 text-blue-500"
                                }
                              >
                                {record.status}
                              </Badge>
                            </td>
                            <td className="py-3 px-4">{record.notes || "-"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="py-8 text-center">
                  <p className="text-muted-foreground">No attendance records available</p>
                </div>
              )}
            </Card>
          </TabsContent>

          <TabsContent value="location">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Location History</h3>
              <div className="py-8 text-center">
                <p className="text-muted-foreground">Location history tracking will be implemented in the next phase</p>
                
                {staff.current_location && (
                  <div className="mt-8 max-w-lg mx-auto">
                    <h4 className="font-medium mb-3">Current Location</h4>
                    <div className="flex items-center gap-3 p-4 bg-accent/50 rounded-lg">
                      <MapPin className="h-5 w-5 text-primary" />
                      <div>
                        <p className="font-medium">
                          {staff.current_location.latitude.toFixed(6)}, {staff.current_location.longitude.toFixed(6)}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Updated: {formatDate(staff.current_location.timestamp)}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}