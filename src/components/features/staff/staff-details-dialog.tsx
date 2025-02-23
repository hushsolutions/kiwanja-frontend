/* eslint-disable @typescript-eslint/no-unused-vars */
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { MapPin, Briefcase, Clock, CheckCircle2 } from "lucide-react";
import { Staff } from "@/types/staff";

interface StaffDetailsDialogProps {
  staff: Staff;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function StaffDetailsDialog({
  staff,
  open,
  onOpenChange,
}: StaffDetailsDialogProps) {
  const [activeTab, setActiveTab] = useState("overview");

  const formatLocation = (location: Staff["location"]) => {
    if (!location) return "No location data";
    return `${location.latitude.toFixed(6)}, ${location.longitude.toFixed(6)}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[900px] h-[80vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center text-xl font-semibold">
                {staff.role.charAt(0)}
              </div>
              <div>
                <DialogTitle className="text-2xl">{staff.role}</DialogTitle>
                <p className="text-muted-foreground">
                  {staff.currentTask || "No active task"}
                </p>
              </div>
            </div>
          </div>
        </DialogHeader>

        <Tabs defaultValue="overview" className="mt-6">
          <TabsList className="grid grid-cols-3 gap-4 w-full">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="tasks">Tasks</TabsTrigger>
            <TabsTrigger value="activity">Activity Log</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6 mt-6">
            {/* Status Card */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Current Status</h3>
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
                  {staff.currentTask && (
                    <Badge variant="default">On Task</Badge>
                  )}
                </div>
              </div>
            </Card>

            {/* Location Information */}
            {staff.location && (
              <Card className="p-6">
                <h3 className="text-lg font-semibold mb-4">Location</h3>
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <MapPin className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">
                        Current Location
                      </p>
                      <p>{formatLocation(staff.location)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Clock className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">
                        Last Updated
                      </p>
                      <p>{formatDate(staff.location.lastUpdate)}</p>
                    </div>
                  </div>
                </div>
              </Card>
            )}

            {/* Project Information */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Assignment</h3>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Briefcase className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Current Project
                    </p>
                    <p>Project ID: {staff.projectId}</p>
                  </div>
                </div>
                {staff.currentTask && (
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">
                        Current Task
                      </p>
                      <p>{staff.currentTask}</p>
                    </div>
                  </div>
                )}
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="tasks">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Recent Tasks</h3>
              <p className="text-muted-foreground">No recent tasks available</p>
            </Card>
          </TabsContent>

          <TabsContent value="activity">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Activity History</h3>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Clock className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Last Active</p>
                    <p>{formatDate(staff.updatedAt)}</p>
                  </div>
                </div>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
