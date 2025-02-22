"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { StaffGrid } from "@/components/features/staff/staff-grid";
import { StaffList } from "@/components/features/staff/staff-list";
import { StaffFilters } from "@/components/features/staff/staff-filters";
import { Grid, List } from "lucide-react";

export default function StaffPage() {
  const [view, setView] = useState<"grid" | "list">("grid");

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Staff Management</h1>
        <p className="text-muted-foreground">
          Manage and monitor field staff performance
        </p>
      </div>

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
    </div>
  );
}
