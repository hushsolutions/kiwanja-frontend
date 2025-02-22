import { User } from "lucide-react";

interface StaffActivity {
  id: string;
  name: string;
  status: "online" | "busy" | "offline";
  activity: string;
  time: string;
}

const recentActivity: StaffActivity[] = [
  {
    id: "1",
    name: "John Doe",
    status: "online",
    activity: "Started new survey",
    time: "5m ago",
  },
  {
    id: "2",
    name: "Jane Smith",
    status: "busy",
    activity: "Completed site inspection",
    time: "15m ago",
  },
  {
    id: "3",
    name: "Mike Johnson",
    status: "offline",
    activity: "Updated location data",
    time: "1h ago",
  },
  {
    id: "4",
    name: "Sarah Wilson",
    status: "online",
    activity: "Added new task notes",
    time: "2h ago",
  },
];

const statusColors = {
  online: "bg-green-500",
  busy: "bg-yellow-500",
  offline: "bg-gray-500",
};

export function StaffActivity() {
  return (
    <div className="space-y-4">
      {recentActivity.map((activity) => (
        <div
          key={activity.id}
          className="flex items-center gap-3 p-2 rounded-lg hover:bg-accent/50 transition-all duration-300 transform hover:-translate-x-1"
        >
          <div className="relative">
            <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center transform transition-transform duration-300 hover:scale-110">
              <User className="h-4 w-4 text-primary" />
            </div>
            <span
              className={`absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full ${
                statusColors[activity.status]
              } animate-pulse`}
            />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{activity.name}</p>
            <p className="text-xs text-muted-foreground truncate">
              {activity.activity}
            </p>
          </div>
          <span className="text-xs text-muted-foreground">{activity.time}</span>
        </div>
      ))}
    </div>
  );
}
