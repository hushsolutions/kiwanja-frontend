import { useState, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { fetchStaffList } from "@/redux/thunks/staffThunks";
import { 
  selectAllStaff, 
  selectStaffLoading, 
  selectStaffError 
} from "@/redux/selectors/staffSelectors";
import { selectStaffFilters } from "@/redux/selectors/filtersSelectors";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  User, 
  MapPin, 
  Clock, 
  Phone, 
  Mail, 
  MoreVertical, 
  Edit, 
  Calendar, 
  BarChart2, 
  Loader2, 
  AlertCircle
} from "lucide-react";
import { StaffDetailsDialog } from "./staff-details-dialog";
import { UpdateStaffLocation } from "./update-staff-location";
import { StaffAttendanceForm } from "./staff-attendance-form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Staff } from "@/types/staff";

export function StaffList() {
  const dispatch = useAppDispatch();
  const staff = useAppSelector(selectAllStaff);
  const loading = useAppSelector(selectStaffLoading);
  const error = useAppSelector(selectStaffError);
  const filters = useAppSelector(selectStaffFilters);
  
  const [selectedStaffId, setSelectedStaffId] = useState<string | null>(null);
  const [locationUpdateOpen, setLocationUpdateOpen] = useState(false);
  const [attendanceFormOpen, setAttendanceFormOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<Staff | null>(null);

  useEffect(() => {
    dispatch(fetchStaffList({
      search: filters.search,
      status: filters.status !== 'all' ? filters.status : undefined,
      department: filters.department !== 'all' ? filters.department : undefined
    }));
  }, [dispatch, filters]);

  const getStatusColor = (status: string) => {
    const colors = {
      active: "bg-green-500/10 text-green-500",
      inactive: "bg-red-500/10 text-red-500",
      on_leave: "bg-yellow-500/10 text-yellow-500",
    };
    return (
      colors[status as keyof typeof colors] || "bg-gray-500/10 text-gray-500"
    );
  };

  const handleOpenDetails = (staffId: string) => {
    setSelectedStaffId(staffId);
  };

  const handleLocationUpdate = (staff: Staff) => {
    setSelectedStaff(staff);
    setLocationUpdateOpen(true);
  };

  const handleRecordAttendance = (staff: Staff) => {
    setSelectedStaff(staff);
    setAttendanceFormOpen(true);
  };

  if (loading && staff.length === 0) {
    return (
      <div className="flex justify-center items-center h-40">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error && staff.length === 0) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  if (staff.length === 0) {
    return (
      <div className="text-center py-12">
        <User className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
        <h3 className="text-lg font-medium">No staff members found</h3>
        <p className="text-muted-foreground">
          Try adjusting your filters or adding new staff members.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-4">
        {staff.map((member) => (
          <Card
            key={member.id}
            className="overflow-hidden hover:shadow-md transition-all duration-200"
          >
            <div className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-md font-semibold">
                    {member.user_name?.charAt(0) || "S"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium">{member.user_name}</h3>
                    <p className="text-sm text-muted-foreground">
                      {member.department}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Badge
                    variant="outline"
                    className={getStatusColor(member.status)}
                  >
                    {member.status.replace("_", " ")}
                  </Badge>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleOpenDetails(member.id)}>
                        <User className="h-4 w-4 mr-2" />
                        View Details
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleLocationUpdate(member)}>
                        <MapPin className="h-4 w-4 mr-2" />
                        Update Location
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleRecordAttendance(member)}>
                        <Calendar className="h-4 w-4 mr-2" />
                        Record Attendance
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Edit className="h-4 w-4 mr-2" />
                        Edit Staff
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <BarChart2 className="h-4 w-4 mr-2" />
                        View Statistics
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap md:flex-nowrap md:gap-6">
                <div className="space-y-2 w-full md:w-1/2">
                  <div className="flex items-center gap-2 text-sm">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <span className="truncate">{member.user_email}</span>
                  </div>

                  {member.contact_info && (
                    <div className="flex items-center gap-2 text-sm">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      <span>{member.contact_info}</span>
                    </div>
                  )}
                </div>

                <div className="space-y-2 w-full md:w-1/2 mt-2 md:mt-0">
                  {member.current_task && (
                    <div className="flex items-center gap-2 text-sm">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span className="truncate">{member.current_task}</span>
                    </div>
                  )}

                  {member.current_location && (
                    <div className="flex items-center gap-2 text-sm">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      <span>
                        Last seen: {member.current_location.timestamp ? new Date(member.current_location.timestamp).toLocaleTimeString() : "Unknown"}
                      </span>
                    </div>
                  )}

                  {member.current_project && (
                    <div className="text-sm text-muted-foreground">
                      <span className="font-medium">Project:</span> {member.current_project}
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-4 flex gap-2 justify-end">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => handleRecordAttendance(member)}
                >
                  <Calendar className="h-4 w-4 mr-2" />
                  Attendance
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => handleLocationUpdate(member)}
                >
                  <MapPin className="h-4 w-4 mr-2" />
                  Location
                </Button>
                <Button 
                  size="sm"
                  onClick={() => handleOpenDetails(member.id)}
                >
                  View Profile
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Staff Details Dialog */}
      {selectedStaffId && (
        <StaffDetailsDialog 
          staffId={selectedStaffId}
          open={!!selectedStaffId}
          onOpenChange={(open) => {
            if (!open) setSelectedStaffId(null);
          }}
        />
      )}

      {/* Location Update Sheet */}
      <Sheet open={locationUpdateOpen} onOpenChange={setLocationUpdateOpen}>
        <SheetContent side="right" className="overflow-y-auto w-full sm:max-w-md">
          <SheetHeader>
            <SheetTitle>Update Staff Location</SheetTitle>
            <SheetDescription>
              Update the current location for {selectedStaff?.user_name}
            </SheetDescription>
          </SheetHeader>
          
          {selectedStaff && (
            <div className="py-6">
              <UpdateStaffLocation 
                staff={selectedStaff}
                onSuccess={() => {
                  setLocationUpdateOpen(false);
                  // Refresh data
                  dispatch(fetchStaffList({}));
                }}
                onCancel={() => setLocationUpdateOpen(false)}
              />
            </div>
          )}
        </SheetContent>
      </Sheet>

      {/* Attendance Form Sheet */}
      <Sheet open={attendanceFormOpen} onOpenChange={setAttendanceFormOpen}>
        <SheetContent side="right" className="overflow-y-auto w-full sm:max-w-md">
          <SheetHeader>
            <SheetTitle>Record Attendance</SheetTitle>
            <SheetDescription>
              Record attendance for {selectedStaff?.user_name}
            </SheetDescription>
          </SheetHeader>
          
          {selectedStaff && (
            <div className="py-6">
              <StaffAttendanceForm 
                staff={selectedStaff}
                onSuccess={() => {
                  setAttendanceFormOpen(false);
                  // Refresh data
                  dispatch(fetchStaffList({}));
                }}
              />
            </div>
          )}
        </SheetContent>
      </Sheet>
    </>
  );
}