/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
// src/components/features/staff/staff-analytics.tsx
import { useState, useEffect } from "react";
import { useAppDispatch } from "@/redux/hooks";
import { fetchStaffList } from "@/redux/thunks/staffThunks";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { 
  Users, 
  CalendarCheck,
  BarChart as BarChartIcon,
  PieChart as PieChartIcon,
  Calendar,
  Check,
  X,
  AlertTriangle,
  Briefcase
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Staff } from "@/types/staff";

// Mock data for now - in a real app, these would come from API calls
const performanceData = [
  { month: "Jan", completed: 85, target: 80 },
  { month: "Feb", completed: 88, target: 80 },
  { month: "Mar", completed: 92, target: 85 },
  { month: "Apr", completed: 90, target: 85 },
  { month: "May", completed: 93, target: 90 },
  { month: "Jun", completed: 89, target: 90 },
  { month: "Jul", completed: 94, target: 92 },
];

const attendanceData = [
  { month: "Jan", present: 21, late: 2, absent: 0 },
  { month: "Feb", present: 18, late: 1, absent: 1 },
  { month: "Mar", present: 22, late: 0, absent: 0 },
  { month: "Apr", present: 20, late: 1, absent: 1 },
  { month: "May", present: 21, late: 2, absent: 0 },
  { month: "Jun", present: 19, late: 1, absent: 2 },
  { month: "Jul", present: 20, late: 2, absent: 0 },
];

const statusDistribution = [
  { name: "Active", value: 18 },
  { name: "On Leave", value: 3 },
  { name: "Inactive", value: 2 },
];

const departmentDistribution = [
  { name: "Field Operations", value: 12 },
  { name: "Technical Support", value: 6 },
  { name: "Management", value: 3 },
  { name: "Admin", value: 2 },
];

const projectAssignments = [
  { project: "Site Survey Alpha", staff: 8 },
  { project: "Location Mapping Beta", staff: 6 },
  { project: "Quality Assessment", staff: 5 },
  { project: "Infrastructure Setup", staff: 4 },
];

const COLORS = ["#2563eb", "#16a34a", "#dc2626", "#ca8a04", "#8b5cf6"];

export function StaffAnalytics() {
  const dispatch = useAppDispatch();
  const [staffData, setStaffData] = useState<Staff[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [timeRange, setTimeRange] = useState("month");
  const [department, setDepartment] = useState("all");

  // Fetch staff data
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const result = await dispatch(fetchStaffList({})).unwrap();
        setStaffData(result);
      } catch (err: any) {
        setError(err.message || "Failed to fetch staff data");
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, [dispatch]);

  // Calculate quick stats from staff data
  const totalStaff = staffData.length;
  const activeStaff = staffData.filter(staff => staff.status === "active").length;
  const onLeaveStaff = staffData.filter(staff => staff.status === "on_leave").length;
  const inactiveStaff = staffData.filter(staff => staff.status === "inactive").length;
  
  // Calculate active percentage
  const activePercentage = totalStaff > 0 ? (activeStaff / totalStaff) * 100 : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Staff Analytics Dashboard</h2>
        <div className="flex gap-4">
          <Select
            value={timeRange}
            onValueChange={setTimeRange}
          >
            <SelectTrigger className="w-[160px]">
              <Calendar className="h-4 w-4 mr-2" />
              <SelectValue placeholder="Time Range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="week">This Week</SelectItem>
              <SelectItem value="month">This Month</SelectItem>
              <SelectItem value="quarter">This Quarter</SelectItem>
              <SelectItem value="year">This Year</SelectItem>
            </SelectContent>
          </Select>
          
          <Select
            value={department}
            onValueChange={setDepartment}
          >
            <SelectTrigger className="w-[180px]">
              <Briefcase className="h-4 w-4 mr-2" />
              <SelectValue placeholder="Department" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Departments</SelectItem>
              <SelectItem value="field">Field Operations</SelectItem>
              <SelectItem value="tech">Technical Support</SelectItem>
              <SelectItem value="management">Management</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-4">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Users className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Staff</p>
              <p className="text-2xl font-bold">{totalStaff}</p>
              <p className="text-xs text-muted-foreground">
                From {departmentDistribution.length} departments
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-4">
            <div className="p-2 bg-green-500/10 rounded-lg">
              <Check className="h-5 w-5 text-green-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Active Staff</p>
              <p className="text-2xl font-bold">{activeStaff}</p>
              <p className="text-xs text-green-500">
                {activePercentage.toFixed(1)}% of total
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-4">
            <div className="p-2 bg-yellow-500/10 rounded-lg">
              <AlertTriangle className="h-5 w-5 text-yellow-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">On Leave</p>
              <p className="text-2xl font-bold">{onLeaveStaff}</p>
              <p className="text-xs text-yellow-500">
                {totalStaff > 0 ? ((onLeaveStaff / totalStaff) * 100).toFixed(1) : 0}% of total
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-4">
            <div className="p-2 bg-red-500/10 rounded-lg">
              <X className="h-5 w-5 text-red-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Inactive</p>
              <p className="text-2xl font-bold">{inactiveStaff}</p>
              <p className="text-xs text-red-500">
                {totalStaff > 0 ? ((inactiveStaff / totalStaff) * 100).toFixed(1) : 0}% of total
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Charts */}
      <Tabs defaultValue="performance" className="space-y-4">
        <TabsList>
          <TabsTrigger value="performance" className="flex items-center gap-2">
            <BarChartIcon className="h-4 w-4" />
            Performance Metrics
          </TabsTrigger>
          <TabsTrigger value="attendance" className="flex items-center gap-2">
            <CalendarCheck className="h-4 w-4" />
            Attendance Trends
          </TabsTrigger>
          <TabsTrigger value="distribution" className="flex items-center gap-2">
            <PieChartIcon className="h-4 w-4" />
            Staff Distribution
          </TabsTrigger>
          <TabsTrigger value="projects" className="flex items-center gap-2">
            <Briefcase className="h-4 w-4" />
            Project Allocation
          </TabsTrigger>
        </TabsList>

        <TabsContent value="performance" className="space-y-4">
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
                  name="Tasks Completed"
                  strokeWidth={2}
                />
                <Line
                  type="monotone"
                  dataKey="target"
                  stroke="#16a34a"
                  name="Target"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                />
              </LineChart>
            </ResponsiveContainer>
          </Card>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="p-6">
              <h3 className="font-semibold mb-4">Top Performers</h3>
              <div className="space-y-4">
                {[
                  { name: "Sarah Wilson", role: "Field Surveyor", completion: 96 },
                  { name: "Mike Johnson", role: "Technical Support", completion: 94 },
                  { name: "Emma Davis", role: "Quality Inspector", completion: 92 },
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
                        <span>Task Completion</span>
                        <span className="font-medium">{staff.completion}%</span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary rounded-full"
                          style={{ width: `${staff.completion}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
            
            <Card className="p-6">
              <h3 className="font-semibold mb-4">Efficiency Metrics</h3>
              <ResponsiveContainer width="100%" height={240}>
                <BarChart
                  data={[
                    { name: "Survey", efficiency: 92 },
                    { name: "Setup", efficiency: 85 },
                    { name: "Quality", efficiency: 88 },
                    { name: "Mapping", efficiency: 78 },
                  ]}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis domain={[0, 100]} />
                  <Tooltip />
                  <Bar dataKey="efficiency" fill="#2563eb" name="Efficiency %" />
                </BarChart>
              </ResponsiveContainer>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="attendance" className="space-y-4">
          <Card className="p-6">
            <h3 className="font-semibold mb-4">Monthly Attendance Overview</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={attendanceData}
                stackOffset="expand"
                barSize={20}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="present" name="Present" fill="#16a34a" stackId="a" />
                <Bar dataKey="late" name="Late" fill="#ca8a04" stackId="a" />
                <Bar dataKey="absent" name="Absent" fill="#dc2626" stackId="a" />
              </BarChart>
            </ResponsiveContainer>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="p-6">
              <h3 className="font-semibold mb-4">Attendance Breakdown</h3>
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie
                    data={[
                      { name: "On Time", value: 80 },
                      { name: "Late", value: 15 },
                      { name: "Absent", value: 5 },
                    ]}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  >
                    {[0, 1, 2].map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </Card>
            
            <Card className="p-6">
              <h3 className="font-semibold mb-4">Average Attendance by Day</h3>
              <ResponsiveContainer width="100%" height={240}>
                <BarChart
                  data={[
                    { day: "Mon", attendance: 95 },
                    { day: "Tue", attendance: 97 },
                    { day: "Wed", attendance: 98 },
                    { day: "Thu", attendance: 96 },
                    { day: "Fri", attendance: 94 },
                  ]}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis domain={[80, 100]} />
                  <Tooltip />
                  <Bar dataKey="attendance" fill="#2563eb" name="Attendance %" />
                </BarChart>
              </ResponsiveContainer>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="distribution" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="p-6">
              <h3 className="font-semibold mb-4">Staff Status Distribution</h3>
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie
                    data={statusDistribution}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                    label={({ name, value, percent }) => 
                      `${name}: ${value} (${(percent * 100).toFixed(0)}%)`
                    }
                  >
                    {statusDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </Card>
            
            <Card className="p-6">
              <h3 className="font-semibold mb-4">Department Distribution</h3>
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie
                    data={departmentDistribution}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                    label={({ name, value, percent }) => 
                      `${name}: ${value} (${(percent * 100).toFixed(0)}%)`
                    }
                  >
                    {departmentDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </Card>
          </div>

          <Card className="p-6">
            <h3 className="font-semibold mb-4">Staff Experience Levels</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={[
                  { level: "Junior", count: 8, fieldOps: 5, techSupport: 2, management: 1 },
                  { level: "Mid-Level", count: 10, fieldOps: 6, techSupport: 3, management: 1 },
                  { level: "Senior", count: 5, fieldOps: 1, techSupport: 1, management: 3 },
                ]}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="level" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="fieldOps" name="Field Operations" stackId="a" fill="#2563eb" />
                <Bar dataKey="techSupport" name="Technical Support" stackId="a" fill="#16a34a" />
                <Bar dataKey="management" name="Management" stackId="a" fill="#ca8a04" />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </TabsContent>

        <TabsContent value="projects" className="space-y-4">
          <Card className="p-6">
            <h3 className="font-semibold mb-4">Staff Allocation by Project</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={projectAssignments}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="project" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="staff" name="Staff Assigned" fill="#2563eb" />
              </BarChart>
            </ResponsiveContainer>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="p-6">
              <h3 className="font-semibold mb-4">Project Completion Rates</h3>
              <ResponsiveContainer width="100%" height={240}>
                <BarChart
                  data={[
                    { project: "Site Survey Alpha", completion: 75 },
                    { project: "Location Mapping Beta", completion: 45 },
                    { project: "Quality Assessment", completion: 90 },
                    { project: "Infrastructure Setup", completion: 60 },
                  ]}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="project" />
                  <YAxis domain={[0, 100]} />
                  <Tooltip />
                  <Bar dataKey="completion" name="Completion %" fill="#16a34a" />
                </BarChart>
              </ResponsiveContainer>
            </Card>
            
            <Card className="p-6">
              <h3 className="font-semibold mb-4">Active Projects</h3>
              <div className="space-y-4">
                {[
                  { name: "Site Survey Alpha", staffCount: 8, progress: 75 },
                  { name: "Location Mapping Beta", staffCount: 6, progress: 45 },
                  { name: "Quality Assessment", staffCount: 5, progress: 90 },
                  { name: "Infrastructure Setup", staffCount: 4, progress: 60 },
                ].map((project, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <div className="font-medium">{project.name}</div>
                      <div className="text-muted-foreground">{project.staffCount} staff</div>
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span>Progress</span>
                        <span>{project.progress}%</span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary rounded-full"
                          style={{ width: `${project.progress}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Top Performers Section */}
      <Card className="p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-semibold">Staff Performance Ranking</h3>
          <Button variant="outline" size="sm">
            View Full Report
          </Button>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3 font-medium">Staff Member</th>
                <th className="text-left py-3 font-medium">Department</th>
                <th className="text-left py-3 font-medium">Tasks Completed</th>
                <th className="text-left py-3 font-medium">Attendance</th>
                <th className="text-left py-3 font-medium">Rating</th>
              </tr>
            </thead>
            <tbody>
              {[
                { 
                  name: "Sarah Wilson", 
                  department: "Field Operations", 
                  tasks: 45, 
                  attendance: "98%",
                  rating: "Excellent"
                },
                { 
                  name: "Mike Johnson", 
                  department: "Technical Support", 
                  tasks: 38, 
                  attendance: "95%",
                  rating: "Excellent"
                },
                { 
                  name: "Emma Davis", 
                  department: "Quality Inspector", 
                  tasks: 42, 
                  attendance: "97%",
                  rating: "Excellent"
                },
                { 
                  name: "John Smith", 
                  department: "Field Operations", 
                  tasks: 36, 
                  attendance: "90%",
                  rating: "Good"
                },
                { 
                  name: "Lisa Brown", 
                  department: "Management", 
                  tasks: 28, 
                  attendance: "94%",
                  rating: "Good"
                },
              ].map((staff, index) => (
                <tr key={index} className="border-b hover:bg-accent/50">
                  <td className="py-3">{staff.name}</td>
                  <td className="py-3">{staff.department}</td>
                  <td className="py-3">{staff.tasks}</td>
                  <td className="py-3">{staff.attendance}</td>
                  <td className="py-3">
                    <Badge 
                      className={
                        staff.rating === "Excellent" 
                          ? "bg-green-500/10 text-green-500"
                          : staff.rating === "Good"
                          ? "bg-blue-500/10 text-blue-500"
                          : "bg-yellow-500/10 text-yellow-500"
                      }
                    >
                      {staff.rating}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}