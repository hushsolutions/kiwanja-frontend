"use client";

import { Card } from "@/components/ui/card";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

// Mock data
const performanceTrend = [
  { month: "Jan", avgPerformance: 85, totalTasks: 120 },
  { month: "Feb", avgPerformance: 88, totalTasks: 145 },
  { month: "Mar", avgPerformance: 92, totalTasks: 168 },
  { month: "Apr", avgPerformance: 90, totalTasks: 155 },
  { month: "May", avgPerformance: 93, totalTasks: 180 },
];

const staffDistribution = [
  { department: "Survey", count: 12 },
  { department: "Engineering", count: 8 },
  { department: "Inspection", count: 6 },
];

const taskCompletion = [
  { name: "On Time", value: 75 },
  { name: "Delayed", value: 15 },
  { name: "Overdue", value: 10 },
];

const COLORS = ["#2563eb", "#16a34a", "#dc2626", "#ca8a04"];

export function StaffAnalytics() {
  return (
    <div className="space-y-6">
      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Total Staff</p>
            <p className="text-2xl font-bold">26</p>
            <p className="text-xs text-green-600">↑ 4 new this month</p>
          </div>
        </Card>
        <Card className="p-4">
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Average Performance</p>
            <p className="text-2xl font-bold">92%</p>
            <p className="text-xs text-green-600">↑ 3% increase</p>
          </div>
        </Card>
        <Card className="p-4">
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Active in Field</p>
            <p className="text-2xl font-bold">18</p>
            <p className="text-xs text-muted-foreground">69% of total staff</p>
          </div>
        </Card>
        <Card className="p-4">
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">
              Task Completion Rate
            </p>
            <p className="text-2xl font-bold">88%</p>
            <p className="text-xs text-green-600">↑ 5% increase</p>
          </div>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Performance Trend */}
        <Card className="p-6">
          <h3 className="font-medium mb-6">Performance Trend</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={performanceTrend}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="avgPerformance"
                stroke="#2563eb"
                name="Avg Performance"
                strokeWidth={2}
              />
              <Line
                type="monotone"
                dataKey="totalTasks"
                stroke="#16a34a"
                name="Total Tasks"
                strokeWidth={2}
              />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        {/* Staff Distribution */}
        <Card className="p-6">
          <h3 className="font-medium mb-6">Staff Distribution</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <h4 className="text-sm font-medium mb-4">By Department</h4>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={staffDistribution}
                    dataKey="count"
                    nameKey="department"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label
                  >
                    {staffDistribution.map((_, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div>
              <h4 className="text-sm font-medium mb-4">Task Completion</h4>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={taskCompletion}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label
                  >
                    {taskCompletion.map((_, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </Card>
      </div>

      {/* Top Performers */}
      <Card className="p-6">
        <h3 className="font-medium mb-4">Top Performers</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            {
              name: "Sarah Wilson",
              role: "Field Surveyor",
              performance: 96,
              tasksCompleted: 45,
            },
            {
              name: "Mike Johnson",
              role: "Field Engineer",
              performance: 94,
              tasksCompleted: 38,
            },
            {
              name: "Emma Davis",
              role: "Quality Inspector",
              performance: 92,
              tasksCompleted: 42,
            },
          ].map((staff, index) => (
            <div key={index} className="space-y-2">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center font-medium">
                  {index + 1}
                </div>
                <div>
                  <p className="font-medium">{staff.name}</p>
                  <p className="text-sm text-muted-foreground">{staff.role}</p>
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span>Performance</span>
                  <span className="font-medium">{staff.performance}%</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary rounded-full"
                    style={{ width: `${staff.performance}%` }}
                  />
                </div>
                <p className="text-sm text-muted-foreground">
                  {staff.tasksCompleted} tasks completed
                </p>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
