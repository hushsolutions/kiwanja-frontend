/* eslint-disable @typescript-eslint/no-explicit-any */
// src/components/features/staff/staff-list.tsx
"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  MapPin,
  Phone,
  Mail,
  MoreVertical,
  Briefcase,
  Clock,
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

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
    lastActive: "2 hours ago",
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
    lastActive: "1 hour ago",
  },
  {
    id: "3",
    name: "Emma Davis",
    email: "emma.davis@example.com",
    phone: "+1234567892",
    department: "Inspection",
    role: "Quality Inspector",
    status: "on_leave",
    location: "Site C",
    currentProject: "Quality Assessment",
    tasksCompleted: 42,
    performance: 95,
    avatar: "ED",
    lastActive: "1 day ago",
  },
];

export function StaffList() {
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
    <Card>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Staff Member</TableHead>
            <TableHead>Department</TableHead>
            <TableHead>Location</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Performance</TableHead>
            <TableHead>Last Active</TableHead>
            <TableHead className="w-[50px]"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {staffMembers.map((staff) => (
            <TableRow
              key={staff.id}
              className="cursor-pointer hover:bg-accent/50"
              onClick={() => setSelectedStaff(staff)}
            >
              <TableCell>
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center font-semibold">
                    {staff.avatar}
                  </div>
                  <div>
                    <p className="font-medium">{staff.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {staff.role}
                    </p>
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <Briefcase className="h-4 w-4 text-muted-foreground" />
                  <span>{staff.department}</span>
                </div>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span>{staff.location}</span>
                </div>
              </TableCell>
              <TableCell>
                <Badge
                  variant="outline"
                  className={getStatusColor(staff.status)}
                >
                  {staff.status.replace("_", " ")}
                </Badge>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full transition-all duration-500"
                      style={{ width: `${staff.performance}%` }}
                    />
                  </div>
                  <span className="text-sm font-medium w-9">
                    {staff.performance}%
                  </span>
                </div>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span>{staff.lastActive}</span>
                </div>
              </TableCell>
              <TableCell>
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {/* Staff Details Dialog */}
      {selectedStaff && (
        <Dialog
          open={!!selectedStaff}
          onOpenChange={(open) => !open && setSelectedStaff(null)}
        >
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Staff Details</DialogTitle>
            </DialogHeader>

            <div className="space-y-6">
              {/* Profile Header */}
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center text-xl font-semibold">
                  {selectedStaff.avatar}
                </div>
                <div>
                  <h2 className="text-xl font-semibold">
                    {selectedStaff.name}
                  </h2>
                  <p className="text-muted-foreground">{selectedStaff.role}</p>
                </div>
              </div>

              {/* Contact Information */}
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Email</label>
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                      <span>{selectedStaff.email}</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Phone</label>
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      <span>{selectedStaff.phone}</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Department</label>
                    <div className="flex items-center gap-2">
                      <Briefcase className="h-4 w-4 text-muted-foreground" />
                      <span>{selectedStaff.department}</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Location</label>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      <span>{selectedStaff.location}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Stats */}
              <div className="space-y-4">
                <h3 className="font-medium">Performance Overview</h3>
                <div className="grid grid-cols-3 gap-4">
                  <Card className="p-4">
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">
                        Tasks Completed
                      </p>
                      <p className="text-2xl font-bold">
                        {selectedStaff.tasksCompleted}
                      </p>
                    </div>
                  </Card>
                  <Card className="p-4">
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">
                        Performance
                      </p>
                      <p className="text-2xl font-bold">
                        {selectedStaff.performance}%
                      </p>
                    </div>
                  </Card>
                  <Card className="p-4">
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">
                        Current Project
                      </p>
                      <p className="text-sm font-medium truncate">
                        {selectedStaff.currentProject}
                      </p>
                    </div>
                  </Card>
                </div>
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-2">
                <Button variant="outline">View Full Profile</Button>
                <Button>Send Message</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </Card>
  );
}
