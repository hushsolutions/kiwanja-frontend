/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, MoreVertical, Briefcase, Clock } from "lucide-react";
import { StaffDetailsDialog } from "./staff-details-dialog";

// Mock data
const staffMembers = [
  {
    id: "1",
    name: "Sarah Wilson",
    email: "sarah.wilson@example.com",
    phone: "+1234567890",
    department: "Survey",
    role: "Field Surveyor",
    status: "active",
    location: "Site A",
    currentProject: "Site Survey Alpha",
    tasksCompleted: 45,
    performance: 92,
    avatar: "SW",
  },
  {
    id: "2",
    name: "Mike Johnson",
    email: "mike.johnson@example.com",
    phone: "+1234567891",
    department: "Engineering",
    role: "Field Engineer",
    status: "active",
    location: "Site B",
    currentProject: "Location Mapping Beta",
    tasksCompleted: 38,
    performance: 88,
    avatar: "MJ",
  },
  // Add more mock staff members...
];

export function StaffGrid() {
  const [selectedStaff, setSelectedStaff] = useState<any>(null);

  const getStatusColor = (status: string) => {
    const colors = {
      active: "bg-green-500/10 text-green-500",
      on_leave: "bg-yellow-500/10 text-yellow-500",
      inactive: "bg-red-500/10 text-red-500",
    };
    return (
      colors[status as keyof typeof colors] || "bg-gray-500/10 text-gray-500"
    );
  };

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {staffMembers.map((staff) => (
          <Card
            key={staff.id}
            className="hover:shadow-lg transition-shadow cursor-pointer"
            onClick={() => setSelectedStaff(staff)}
          >
            <div className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-lg font-semibold">
                    {staff.avatar}
                  </div>
                  <div>
                    <h3 className="font-medium">{staff.name}</h3>
                    <p className="text-sm text-muted-foreground">
                      {staff.role}
                    </p>
                  </div>
                </div>
                <Button variant="ghost" size="icon">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </div>

              <div className="mt-4 space-y-3">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Briefcase className="h-4 w-4" />
                  <span>{staff.department}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                  <span>{staff.location}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock className="h-4 w-4" />
                  <span>Last active: 2 hours ago</span>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t flex items-center justify-between">
                <Badge
                  variant="outline"
                  className={getStatusColor(staff.status)}
                >
                  {staff.status.replace("_", " ")}
                </Badge>
                <div className="text-sm">
                  <span className="text-muted-foreground">Performance: </span>
                  <span className="font-medium">{staff.performance}%</span>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {selectedStaff && (
        <StaffDetailsDialog
          staff={selectedStaff}
          open={!!selectedStaff}
          onOpenChange={(open: any) => !open && setSelectedStaff(null)}
        />
      )}
    </>
  );
}
