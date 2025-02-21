export interface Staff {
  id: string;
  userId: string;
  projectId: string;
  role: string;
  status: "active" | "inactive";
  location?: {
    latitude: number;
    longitude: number;
    lastUpdate: string;
  };
  currentTask?: string;
  createdAt: string;
  updatedAt: string;
}
