/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { useEffect, useState } from "react";
import { User } from "lucide-react";
import api from "@/lib/utils/api";
import { formatDistanceToNow } from "date-fns";

interface StaffActivity {
  id: string;
  user_name: string;
  status: "online" | "busy" | "offline";
  activity: string;
  timestamp: string;
}

export function StaffActivity() {
  const [recentActivity, setRecentActivity] = useState<StaffActivity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStaffActivity = async () => {
      try {
        setLoading(true);
        // Use the notification endpoint to get recent staff activities
        const response = await api.get('/api/v1/notifications', {
          params: {
            limit: 4,
            type: 'staff_update'
          }
        });

        if (response.data && response.data.items) {
          // Transform notifications into activity format
          const activities = response.data.items.map((notification: any) => {
            // Determine status based on metadata or default to online if active
            let status: "online" | "busy" | "offline" = "offline";
            if (notification.metadata?.status === "active") {
              status = "online";
            } else if (notification.metadata?.status === "busy") {
              status = "busy";
            }

            return {
              id: notification.id,
              user_name: notification.metadata?.user_name || "Unknown User",
              status,
              activity: notification.message,
              timestamp: notification.created_at
            };
          });
          
          setRecentActivity(activities);
        }
      } catch (error) {
        console.error('Failed to fetch staff activity:', error);
        
        // Fallback to mock data if API fails
        setRecentActivity([
          {
            id: "1",
            user_name: "John Doe",
            status: "online",
            activity: "Started new survey",
            timestamp: new Date().toISOString()
          },
          {
            id: "2",
            user_name: "Jane Smith",
            status: "busy",
            activity: "Completed site inspection",
            timestamp: new Date(Date.now() - 15 * 60000).toISOString()
          },
          {
            id: "3",
            user_name: "Mike Johnson",
            status: "offline",
            activity: "Updated location data",
            timestamp: new Date(Date.now() - 60 * 60000).toISOString()
          },
          {
            id: "4",
            user_name: "Sarah Wilson",
            status: "online",
            activity: "Added new task notes",
            timestamp: new Date(Date.now() - 2 * 60 * 60000).toISOString()
          }
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchStaffActivity();
  }, []);

  const statusColors = {
    online: "bg-green-500",
    busy: "bg-yellow-500",
    offline: "bg-gray-500",
  };

  const getTimeAgo = (timestamp: string) => {
    try {
      return formatDistanceToNow(new Date(timestamp), { addSuffix: true });
    } catch (e) {
      return "recently";
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="flex items-center gap-3 p-2 rounded-lg">
            <div className="h-8 w-8 rounded-full bg-muted animate-pulse" />
            <div className="flex-1 min-w-0 space-y-2">
              <div className="h-4 w-24 bg-muted animate-pulse rounded" />
              <div className="h-3 w-32 bg-muted animate-pulse rounded" />
            </div>
            <div className="h-3 w-12 bg-muted animate-pulse rounded" />
          </div>
        ))}
      </div>
    );
  }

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
            <p className="text-sm font-medium truncate">{activity.user_name}</p>
            <p className="text-xs text-muted-foreground truncate">
              {activity.activity}
            </p>
          </div>
          <span className="text-xs text-muted-foreground">{getTimeAgo(activity.timestamp)}</span>
        </div>
      ))}
    </div>
  );
}