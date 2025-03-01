/* eslint-disable react/no-unescaped-entities */
"use client";

import { useAuth } from "@/lib/hooks/use-auth";
import { Card } from "@/components/ui/card";
import { MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProjectList } from "@/components/dashboard/project-list";
import { StaffActivity } from "@/components/dashboard/staff-activity";

export default function DashboardPage() {
  const { user } = useAuth();
  console.log("User:", user);
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">
          Welcome back, {user?.full_name?.split(" ")[0]}
        </h1>
        <p className="text-muted-foreground">
          Here's what's happening with your projects today.
        </p>
      </div>

      {/*  */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="col-span-2">
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Recent Projects</h2>
              <Button variant="outline" size="sm">
                View All
              </Button>
            </div>
            <ProjectList />
          </div>
        </Card>

        <div className="space-y-6">
          <Card>
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold">Staff Activity</h2>
                <Button variant="outline" size="sm">
                  View All
                </Button>
              </div>
              <StaffActivity />
            </div>
          </Card>

          <Card>
            <div className="p-6">
              <h2 className="text-lg font-semibold mb-4">Today's Tasks</h2>
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="h-2 w-2 rounded-full bg-green-500" />
                  <div className="flex-1">
                    <p className="text-sm font-medium">Completed</p>
                    <p className="text-lg font-semibold">8</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="h-2 w-2 rounded-full bg-yellow-500" />
                  <div className="flex-1">
                    <p className="text-sm font-medium">In Progress</p>
                    <p className="text-lg font-semibold">5</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="h-2 w-2 rounded-full bg-red-500" />
                  <div className="flex-1">
                    <p className="text-sm font-medium">Pending</p>
                    <p className="text-lg font-semibold">3</p>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Location Overview */}
      <Card>
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Active Locations</h2>
            <Button variant="outline" size="sm">
              View Map
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((site) => (
              <div
                key={site}
                className="flex items-center gap-3 p-3 rounded-lg bg-accent/50"
              >
                <div className="p-2 bg-background rounded-lg">
                  <MapPin className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium">Site {site}</p>
                  <p className="text-sm text-muted-foreground">
                    4 staff active
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* Latest Updates */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <div className="p-6">
            <h2 className="text-lg font-semibold mb-4">System Updates</h2>
            <div className="space-y-4">
              {[
                {
                  title: "New Feature Added",
                  description: "Location tracking precision improved",
                  time: "2 hours ago",
                },
                {
                  title: "System Maintenance",
                  description: "Scheduled maintenance completed",
                  time: "5 hours ago",
                },
              ].map((update, index) => (
                <div key={index} className="flex gap-4 items-start">
                  <div className="h-2 w-2 mt-2 rounded-full bg-primary" />
                  <div>
                    <p className="font-medium">{update.title}</p>
                    <p className="text-sm text-muted-foreground">
                      {update.description}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {update.time}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>

        <Card>
          <div className="p-6">
            <h2 className="text-lg font-semibold mb-4">Team Performance</h2>
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Task Completion Rate</span>
                  <span className="font-medium">85%</span>
                </div>
                <div className="h-2 bg-muted rounded-full">
                  <div className="h-2 bg-primary rounded-full w-[85%]" />
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Average Response Time</span>
                  <span className="font-medium">92%</span>
                </div>
                <div className="h-2 bg-muted rounded-full">
                  <div className="h-2 bg-primary rounded-full w-[92%]" />
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
