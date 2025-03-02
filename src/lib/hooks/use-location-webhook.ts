/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect, useRef, useCallback } from 'react';

type LocationFilters = {
  projectId?: string;
  latitude?: number;
  longitude?: number;
  radius?: number;
  status?: string;
};

type StaffLocation = {
  id: string;
  user_id: string;
  user_name: string;
  user_email: string;
  current_location: {
    latitude: number;
    longitude: number;
    accuracy?: number;
    accuracy_level?: string;
    timestamp: string;
    battery_level?: number;
    is_moving?: boolean;
  };
  distance?: number;
  last_update: string;
  status: string;
  department?: string;
  current_project?: string;
};

type GeofenceAlert = {
  id: string;
  geofence_id: string;
  staff_id: string;
  type: 'entry' | 'exit';
  timestamp: string;
  coordinates: {
    latitude: number;
    longitude: number;
  };
};

type WebSocketMessage = {
  type: 'location_update' | 'geofence_alert' | 'initial_locations';
  staff_id?: string;
  location?: any;
  alert?: GeofenceAlert;
  locations?: StaffLocation[];
  alerts?: GeofenceAlert[];
  timestamp?: string;
};

/**
 * Custom hook for managing real-time location data via WebSockets
 */
export function useLocationWebsocket(
  filters: LocationFilters = {}
) {
  const [connected, setConnected] = useState(false);
  const [staffLocations, setStaffLocations] = useState<StaffLocation[]>([]);
  const [alerts, setAlerts] = useState<GeofenceAlert[]>([]);
  const [error, setError] = useState<string | null>(null);
  
  const socketRef = useRef<WebSocket | null>(null);
  const filtersRef = useRef(filters);
  
  // Update filters ref when filters change
  useEffect(() => {
    filtersRef.current = filters;
  }, [filters]);
  
  const updateFilters = useCallback((newFilters: LocationFilters) => {
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify({
        type: 'update_filters',
        filters: newFilters
      }));
    }
  }, []);
  
  // Connect to the WebSocket
  const connectWebSocket = useCallback(() => {
    try {
      // Close any existing connection
      if (socketRef.current) {
        socketRef.current.close();
      }
      
      // Build query parameters for the WebSocket URL
      const queryParams = new URLSearchParams();
      if (filtersRef.current.projectId) {
        queryParams.append('project_id', filtersRef.current.projectId);
      }
      if (filtersRef.current.latitude !== undefined && 
          filtersRef.current.longitude !== undefined && 
          filtersRef.current.radius !== undefined) {
        queryParams.append('latitude', filtersRef.current.latitude.toString());
        queryParams.append('longitude', filtersRef.current.longitude.toString());
        queryParams.append('radius', filtersRef.current.radius.toString());
      }
      if (filtersRef.current.status) {
        queryParams.append('status', filtersRef.current.status);
      }
      
      // Create the WebSocket connection
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsBaseUrl = apiUrl.replace(/^https?:\/\//, '');
      
      const wsUrl = `${wsProtocol}//${wsBaseUrl}/api/v1/ws/map/viewer?${queryParams.toString()}`;
      const socket = new WebSocket(wsUrl);
      
      // Setup event handlers
      socket.onopen = () => {
        console.log('WebSocket connection established');
        setConnected(true);
        setError(null);
      };
      
      socket.onclose = (event) => {
        console.log('WebSocket connection closed', event);
        setConnected(false);
        
        // Attempt to reconnect after a delay if closure wasn't intentional
        if (event.code !== 1000) { // Normal closure
          setTimeout(() => {
            if (document.visibilityState !== 'hidden') {
              connectWebSocket();
            }
          }, 3000);
        }
      };
      
      socket.onerror = (event) => {
        console.error('WebSocket error:', event);
        setError('Failed to connect to location service');
      };
      
      socket.onmessage = (event) => {
        try {
          const message: WebSocketMessage = JSON.parse(event.data);
          
          switch (message.type) {
            case 'initial_locations':
              if (message.locations) {
                setStaffLocations(message.locations);
              }
              break;
              
            case 'location_update':
              if (message.staff_id && message.location) {
                setStaffLocations(prevLocations => {
                  // Find if we already have this staff member
                  const index = prevLocations.findIndex(loc => loc.id === message.staff_id);
                  
                  if (index >= 0) {
                    // Update existing location
                    const updatedLocations = [...prevLocations];
                    updatedLocations[index] = {
                      ...updatedLocations[index],
                      current_location: {
                        ...message.location,
                        timestamp: message.timestamp || new Date().toISOString()
                      },
                      last_update: message.timestamp || new Date().toISOString()
                    };
                    return updatedLocations;
                  } else {
                    // Add new staff location if we have enough info
                    if (message.staff_id) {
                      return [...prevLocations, {
                        id: message.staff_id,
                        user_id: message.staff_id,
                        user_name: 'Unknown', // We don't have this info in the message
                        user_email: 'Unknown',
                        status: 'active', // Assume active
                        current_location: {
                          ...message.location,
                          timestamp: message.timestamp || new Date().toISOString()
                        },
                        last_update: message.timestamp || new Date().toISOString()
                      }];
                    }
                    return prevLocations;
                  }
                });
                
                // Add any alerts to the alerts list
                if (message.alerts && message.alerts.length > 0) {
                  setAlerts(prevAlerts => [...prevAlerts, ...(message.alerts || [])]);
                }
              }
              break;
            case 'geofence_alert':
              if (message.alert) {
                setAlerts(prevAlerts => [...prevAlerts, message.alert as GeofenceAlert]);
              }
              break;
              
            default:
              console.warn('Unknown message type:', message.type);
          }
        } catch (err) {
          console.error('Error processing WebSocket message:', err);
        }
      };
      
      socketRef.current = socket;
      
    } catch (err) {
      console.error('Error setting up WebSocket:', err);
      setError('Failed to connect to location service');
    }
  }, []);
  
  // Connect when the component mounts and reconnect when filters change
  useEffect(() => {
    connectWebSocket();
    
    // Clean up the WebSocket connection when the component unmounts
    return () => {
      if (socketRef.current) {
        socketRef.current.close();
        socketRef.current = null;
      }
    };
  }, [connectWebSocket]);
  
  // Handle visibility change to reconnect when tab becomes visible again
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && !connected) {
        connectWebSocket();
      }
    };
    
    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [connectWebSocket, connected]);
  
  return {
    connected,
    staffLocations,
    alerts,
    error,
    updateFilters
  };
}