/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Clock } from "lucide-react";
import { StaffDetailsDialog } from "./staff-details-dialog";
import { mockStaff } from "@/data/mock-staff";
import { useFilteredStaff } from "@/hooks/use-filtered-staff";

export function StaffList() {
  const [selectedStaff, setSelectedStaff] = useState<any>(null);
  const filteredStaff = useFilteredStaff(mockStaff);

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

  return (
    <>
      <div className="space-y-4">
        {filteredStaff.map((staff) => (
          <Card
            key={staff.id}
            className="hover:shadow-lg transition-shadow cursor-pointer"
            onClick={() => setSelectedStaff(staff)}
          >
            <div className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                    {staff.role.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-medium">{staff.role}</h3>
                    <p className="text-sm text-muted-foreground">
                      {staff.currentTask || "No active task"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Badge
                    variant="outline"
                    className={getStatusColor(staff.status)}
                  >
                    {staff.status.replace("_", " ")}
                  </Badge>
                  {staff.status === "active" && staff.currentTask && (
                    <Badge variant="default" className="bg-primary">
                      On Task
                    </Badge>
                  )}
                </div>
              </div>

              <div className="mt-4 flex items-center gap-6">
                {staff.location && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    <span>
                      {staff.location.latitude.toFixed(4)},{" "}
                      {staff.location.longitude.toFixed(4)}
                    </span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock className="h-4 w-4" />
                  <span>
                    Last active:{" "}
                    {staff.location
                      ? new Date(staff.location.lastUpdate).toLocaleString()
                      : new Date(staff.updatedAt).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </Card>
        ))}

        {filteredStaff.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <p className="text-lg font-medium">No staff members found</p>
            <p className="text-sm text-muted-foreground">
              Try adjusting your filters or search term
            </p>
          </div>
        )}
      </div>

      {selectedStaff && (
        <StaffDetailsDialog
          staff={selectedStaff}
          open={!!selectedStaff}
          onOpenChange={(open) => !open && setSelectedStaff(null)}
        />
      )}
    </>
  );
}
