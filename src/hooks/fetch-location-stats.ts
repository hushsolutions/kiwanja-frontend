import api from "@/lib/utils/api";

// Create a new hook or use an existing analytics service
export const fetchLocationStats = async () => {
    try {
      const response = await api.get('/api/v1/analytics/locations/metrics');
      return response.data;
    } catch (error) {
      console.error('Failed to fetch location metrics:', error);
      return null;
    }
  };