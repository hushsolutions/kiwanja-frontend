import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

// Mock data - you can move this to a separate file or fetch from API
const performanceData = [
  { month: "Jan", completed: 85, target: 80 },
  { month: "Feb", completed: 88, target: 80 },
  { month: "Mar", completed: 92, target: 85 },
  { month: "Apr", completed: 90, target: 85 },
  { month: "May", completed: 93, target: 90 },
];

const staffDistribution = [
  { name: "On Site", value: 18 },
  { name: "In Transit", value: 4 },
  { name: "Off Duty", value: 8 },
];

const locationData = [
  { location: "Site A", staff: 12, completion: 75 },
  { location: "Site B", staff: 8, completion: 60 },
  { location: "Site C", staff: 6, completion: 85 },
  { location: "Site D", staff: 4, completion: 45 },
];

const COLORS = ["#2563eb", "#16a34a", "#dc2626", "#ca8a04"];

export function ReportsContent() {
  return (
    <Tabs defaultValue="overview" className="space-y-4">
      <TabsList>
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="staff">Staff Performance</TabsTrigger>
        <TabsTrigger value="locations">Location Analytics</TabsTrigger>
        <TabsTrigger value="trends">Trends</TabsTrigger>
      </TabsList>

      <TabsContent value="overview">
        <div className="grid gap-6 md:grid-cols-2">
          <Card className="p-6">
            <h3 className="font-semibold mb-4">Performance Trends</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={performanceData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="completed"
                  stroke="#2563eb"
                  strokeWidth={2}
                />
                <Line
                  type="monotone"
                  dataKey="target"
                  stroke="#16a34a"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </Card>

          <Card className="p-6">
            <h3 className="font-semibold mb-4">Staff Distribution</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={staffDistribution}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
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
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </Card>

          <Card className="p-6 md:col-span-2">
            <h3 className="font-semibold mb-4">Location Performance</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={locationData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="location" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="staff" fill="#2563eb" />
                <Bar dataKey="completion" fill="#16a34a" />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </div>
      </TabsContent>

      <TabsContent value="staff">
        <Card className="p-6">
          <h3 className="font-semibold mb-4">Staff Performance Details</h3>
          <div className="space-y-4">
            {/* Add staff performance content here */}
            <p className="text-muted-foreground">
              Detailed staff metrics coming soon...
            </p>
          </div>
        </Card>
      </TabsContent>

      <TabsContent value="locations">
        <Card className="p-6">
          <h3 className="font-semibold mb-4">Location Analytics</h3>
          <div className="space-y-4">
            {/* Add location analytics content here */}
            <p className="text-muted-foreground">
              Detailed location metrics coming soon...
            </p>
          </div>
        </Card>
      </TabsContent>

      <TabsContent value="trends">
        <Card className="p-6">
          <h3 className="font-semibold mb-4">Performance Trends</h3>
          <div className="space-y-4">
            {/* Add trends content here */}
            <p className="text-muted-foreground">
              Trend analysis coming soon...
            </p>
          </div>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
