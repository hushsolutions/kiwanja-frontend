/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { StaffList } from "@/components/features/staff/staff-list";
import { StaffGrid } from "@/components/features/staff/staff-grid";
import { StaffFilters } from "@/components/features/staff/staff-filters";
import { NearbyStaffComponent } from "@/components/features/staff/nearby-staff-component";
import { BulkAssignStaffDialog } from "@/components/features/staff/bulk-assign-staff";
import { AddStaffDialog } from "@/components/features/staff/add-staff-dialog";
import { 
  Users, 
  UserPlus, 
  Grid, 
  List, 
  MapPin, 
  BarChart2,
  UsersRound
} from "lucide-react";
import { Project } from "@/types/project";
import { StaffAnalytics } from "@/components/features/staff/staff-analytics-component";

export default function StaffPage() {
  const [view, setView] = useState<"grid" | "list">("grid");
  const [tab, setTab] = useState<"all" | "nearby" | "analytics">("all");
  const [addStaffDialogOpen, setAddStaffDialogOpen] = useState(false);
  const [bulkAssignDialogOpen, setBulkAssignDialogOpen] = useState(false);
  
  // Placeholder for a selected project (in a real app, this would come from a route param or state)
  const selectedProject: Project = {
    id: "1",
    name: "Sample Project",
    description: "This is a sample project",
    status: "active",
    progress: 50,
    priority: "high",
    startDate: "2024-01-01",
    endDate: "2024-12-31",
    members: ["1", "2", "3"],
    teamSize: undefined,
    managerId: "",
    createdAt: "",
    updatedAt: ""
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Staff Management</h1>
          <p className="text-muted-foreground">
            Manage and monitor field staff
          </p>
        </div>
        <div className="flex gap-2">
          {/* <Button 
            variant="outline"
            onClick={() => setBulkAssignDialogOpen(true)}
          >
            <UsersRound className="h-4 w-4 mr-2" />
            Bulk Assign
          </Button> */}
          <Button onClick={() => setAddStaffDialogOpen(true)}>
            <UserPlus className="h-4 w-4 mr-2" />
            Add Staff
          </Button>
        </div>
      </div>

      {/* Tabs Navigation */}
      <Tabs value={tab} onValueChange={(value: string) => setTab(value as "all" | "nearby" | "analytics")} className="w-full">
        {/* <TabsList className="grid grid-cols-1 w-full max-w-md mx-auto"> */}
          {/* <TabsTrigger value="all" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            All Staff
          </TabsTrigger> */}
          {/* <TabsTrigger value="nearby" className="flex items-center gap-2">
            <MapPin className="h-4 w-4" />
            Nearby
          </TabsTrigger> */}
          {/* <TabsTrigger value="analytics" className="flex items-center gap-2">
            <BarChart2 className="h-4 w-4" />
            Analytics
          </TabsTrigger> */}
        {/* </TabsList> */}

        <TabsContent value="all" className="space-y-6">
          {/* Filters */}
          <StaffFilters />

          {/* View Toggle */}
          <div className="flex justify-end gap-2">
            <Button
              variant={view === "list" ? "default" : "outline"}
              size="sm"
              onClick={() => setView("list")}
            >
              <List className="h-4 w-4 mr-2" />
              List
            </Button>
            <Button
              variant={view === "grid" ? "default" : "outline"}
              size="sm"
              onClick={() => setView("grid")}
            >
              <Grid className="h-4 w-4 mr-2" />
              Grid
            </Button>
          </div>

          {/* Staff View */}
          {view === "grid" ? <StaffGrid /> : <StaffList />}
        </TabsContent>

        <TabsContent value="nearby">
          <Card className="p-6">
            <NearbyStaffComponent />
          </Card>
        </TabsContent>

        {/* <TabsContent value="analytics">
            <StaffAnalytics />
        </TabsContent> */}
      </Tabs>

      {/* Dialogs */}
      <AddStaffDialog 
        open={addStaffDialogOpen} 
        onOpenChange={setAddStaffDialogOpen} 
      />
      
      <BulkAssignStaffDialog
        open={bulkAssignDialogOpen}
        onOpenChange={setBulkAssignDialogOpen}
        project={{
          ...selectedProject,
          teamSize: 0,
          managerId: "",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }}
        onSuccess={() => {
          // Refresh staff list after successful assignment
          // In a real app, you would dispatch the appropriate action
          console.log("Staff assigned successfully");
        }}
      />
    </div>
  );
}