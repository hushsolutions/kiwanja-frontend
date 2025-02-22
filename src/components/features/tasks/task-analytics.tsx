"use client";

import { Card } from "@/components/ui/card";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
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

// Mock data - replace with real data
const taskTrendData = [
  { date: "01/02", completed: 5, created: 8 },
  { date: "02/02", completed: 7, created: 6 },
  { date: "03/02", completed: 4, created: 5 },
  { date: "04/02", completed: 8, created: 7 },
  { date: "05/02", completed: 6, created: 4 },
];

const tasksByStatus = [
  { status: "Pending", value: 12 },
  { status: "In Progress", value: 8 },
  { status: "Completed", value: 15 },
  { status: "Blocked", value: 3 },
];

const tasksByPriority = [
  { priority: "High", tasks: 8 },
  { priority: "Medium", tasks: 12 },
  { priority: "Low", tasks: 5 },
];

const COLORS = ["#2563eb", "#16a34a", "#dc2626", "#ca8a04"];

export function TaskAnalytics() {
  return (
    <div className="space-y-6">
      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Total Tasks</p>
            <p className="text-2xl font-bold">38</p>
            <p className="text-xs text-muted-foreground">
              +12% from last month
            </p>
          </div>
        </Card>
        <Card className="p-4">
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Completion Rate</p>
            <p className="text-2xl font-bold">78%</p>
            <p className="text-xs text-green-600">↑ 5% increase</p>
          </div>
        </Card>
        <Card className="p-4">
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">
              Avg Time to Complete
            </p>
            <p className="text-2xl font-bold">3.2 days</p>
            <p className="text-xs text-red-600">↓ 0.5 days slower</p>
          </div>
        </Card>
        <Card className="p-4">
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Overdue Tasks</p>
            <p className="text-2xl font-bold">4</p>
            <p className="text-xs text-green-600">↓ 2 less than last week</p>
          </div>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Task Trend */}
        <Card className="p-6">
          <h3 className="font-medium mb-6">Task Trend</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={taskTrendData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="completed"
                stroke="#16a34a"
                strokeWidth={2}
              />
              <Line
                type="monotone"
                dataKey="created"
                stroke="#2563eb"
                strokeWidth={2}
              />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        {/* Task Distribution */}
        <Card className="p-6">
          <h3 className="font-medium mb-6">Task Distribution</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <h4 className="text-sm font-medium mb-4">By Status</h4>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={tasksByStatus}
                    dataKey="value"
                    nameKey="status"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label
                  >
                    {tasksByStatus.map((_, index) => (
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
              <h4 className="text-sm font-medium mb-4">By Priority</h4>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={tasksByPriority}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="priority" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="tasks" fill="#2563eb" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </Card>
      </div>

      {/* Task Insights */}
      <Card className="p-6">
        <h3 className="font-medium mb-4">Task Insights</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="space-y-2">
            <p className="text-sm font-medium">Most Active Project</p>
            <p className="text-lg">Site Survey Alpha</p>
            <p className="text-sm text-muted-foreground">15 active tasks</p>
          </div>
          <div className="space-y-2">
            <p className="text-sm font-medium">Most Productive Member</p>
            <p className="text-lg">Sarah Wilson</p>
            <p className="text-sm text-muted-foreground">12 tasks completed</p>
          </div>
          <div className="space-y-2">
            <p className="text-sm font-medium">Upcoming Deadlines</p>
            <p className="text-lg">8 tasks due this week</p>
            <p className="text-sm text-muted-foreground">3 high priority</p>
          </div>
        </div>
      </Card>
    </div>
  );
}
