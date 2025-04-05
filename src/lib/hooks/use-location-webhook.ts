/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect, useRef, useCallback } from 'react';
import { NearbyStaff, GeofenceAlert } from '@/types/staff';

type LocationFilters = {
  projectId?: string;
  managerId?: string;
  token?: string;
  latitude?: number;
  longitude?: number;
  radius?: number;
  status?: string;
};

type WebSocketMessage = {
  type: 'location_update' | 'geofence_alert' | 'initial_locations' | 'staff_status_update';
  staff_id?: string;
  location?: any;
  alert?: GeofenceAlert;
  locations?: NearbyStaff[];
  alerts?: GeofenceAlert[];
  timestamp?: string;
  status?: 'online' | 'offline';
};

// This hook handles WebSocket connections for real-time location tracking
// It automatically respects role-based permissions through the backend:
// - Admins see all staff locations
// - Project managers see only staff from their projects
// - Field staff see only their own location
export function useLocationWebsocket(filters: LocationFilters = {}) {
  const [connected, setConnected] = useState(false);
  const [staffLocations, setStaffLocations] = useState<NearbyStaff[]>([]);
  const [alerts, setAlerts] = useState<GeofenceAlert[]>([]);
  const [error, setError] = useState<string | null>(null);
  
  const socketRef = useRef<WebSocket | null>(null);
  const filtersRef = useRef(filters);
  const connectingRef = useRef(false);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectAttemptsRef = useRef(0);
  const MAX_RECONNECT_ATTEMPTS = 5;
  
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
  
  // Connect to the WebSocket with exponential backoff
  const connectWebSocket = useCallback(() => {
    // Clear any existing reconnect timeouts
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }
    
    // Avoid multiple connection attempts in progress
    if (connectingRef.current) return;
    connectingRef.current = true;
    
    try {
      // Close any existing connection
      if (socketRef.current) {
        socketRef.current.close();
        socketRef.current = null;
      }
      
      // Build query parameters for the WebSocket URL
      const params = new URLSearchParams();
      
      // Only add parameters that are defined
      if (filtersRef.current.token) {
        params.append('token', filtersRef.current.token);
      }
      if (filtersRef.current.projectId) {
        params.append('project_id', filtersRef.current.projectId);
      }
      if (filtersRef.current.managerId) {
        params.append('manager_id', filtersRef.current.managerId);
      }
      if (filtersRef.current.latitude !== undefined && 
          filtersRef.current.longitude !== undefined) {
        params.append('latitude', filtersRef.current.latitude.toString());
        params.append('longitude', filtersRef.current.longitude.toString());
      }
      if (filtersRef.current.radius !== undefined) {
        params.append('radius', filtersRef.current.radius.toString());
      }
      if (filtersRef.current.status) {
        params.append('status', filtersRef.current.status);
      }

      // Get token from local storage - handle null case
      const token = localStorage.getItem('token') || '';
      
      // Create the WebSocket connection
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsBaseUrl = apiUrl.replace(/^https?:\/\//, '');
      
      // Build full query string with all parameters
      if (params.toString()) {
        params.append('token', token);
      } else {
        params.set('token', token);
      }
      const queryString = params.toString();
      
      // Create WebSocket URL with all necessary parameters
      const wsUrl = `${wsProtocol}//${wsBaseUrl}/api/v1/ws/map/viewer?${queryString}`;
      
      // Create socket with timeout
      const socket = new WebSocket(wsUrl);
      
      // Set connection timeout
      const connectionTimeout = setTimeout(() => {
        if (socket && socket.readyState !== WebSocket.OPEN) {
          setError('Connection timeout - server not responding');
          socket.close();
          connectingRef.current = false;
          handleReconnect();
        }
      }, 8000); // 8 second timeout
      
      // Setup event handlers
      socket.onopen = () => {
        clearTimeout(connectionTimeout);
        setConnected(true);
        setError(null);
        connectingRef.current = false;
        reconnectAttemptsRef.current = 0; // Reset reconnect attempts on successful connection
      };
      
      socket.onclose = (event) => {
        clearTimeout(connectionTimeout);
        setConnected(false);
        socketRef.current = null;
        connectingRef.current = false;
        
        // Don't attempt to reconnect if closed normally
        if (event.code !== 1000) {
          handleReconnect();
        }
      };
      
      socket.onerror = (event) => {
        console.error('WebSocket error:', event);
        setError('Failed to connect to location service');
        connectingRef.current = false;
        
        // Close and clean up socket on error
        if (socket && socket.readyState !== WebSocket.CLOSED) {
          socket.close();
        }
        
        // Attempt reconnection after error
        handleReconnect();
      };
      
      socket.onmessage = (event) => {
        try {
          const message: WebSocketMessage = JSON.parse(event.data);
          
          switch (message.type) {
            case 'initial_locations':
              if (message.locations) {
                setStaffLocations(message.locations);
              }
              if (message.alerts) {
                setAlerts(message.alerts);
              }
              break;
              
            case 'location_update':
              // Real-time location update
              if (message.staff_id && message.location) {
                setStaffLocations(prevLocations => {
                  const index = prevLocations.findIndex(loc => loc.staff_id === message.staff_id);
                  
                  if (index >= 0) {
                    const updatedLocations = [...prevLocations];
                    updatedLocations[index] = {
                      ...updatedLocations[index],
                      location: message.location,
                      updated_at: message.timestamp || new Date().toISOString()
                    };
                    return updatedLocations;
                  } else {
                    return prevLocations;
                  }
                });
              }
              break;
              
            case 'geofence_alert':
              if (message.alert) {
                setAlerts(prevAlerts => {
                  // Limit alerts to 50 to avoid memory issues
                  const newAlerts = [message.alert as GeofenceAlert, ...prevAlerts];
                  return newAlerts.slice(0, 50);
                });
              }
              break;
              
            case 'staff_status_update':
              // Handle staff online/offline status updates
              if (message.staff_id && message.hasOwnProperty('status')) {
                setStaffLocations(prevLocations => {
                  const index = prevLocations.findIndex(loc => loc.staff_id === message.staff_id);
                  
                  if (index >= 0) {
                    const updatedLocations = [...prevLocations];
                    updatedLocations[index] = {
                      ...updatedLocations[index],
                      status: (message as any).status, // 'online' or 'offline'
                      updated_at: message.timestamp || new Date().toISOString()
                    };
                    return updatedLocations;
                  } else {
                    return prevLocations;
                  }
                });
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
      connectingRef.current = false;
      handleReconnect();
    }
  }, []);
  
  // Handle reconnection with exponential backoff
  const handleReconnect = useCallback(() => {
    if (reconnectAttemptsRef.current >= MAX_RECONNECT_ATTEMPTS) {
      setError(`Connection failed after ${MAX_RECONNECT_ATTEMPTS} attempts. Please refresh the page.`);
      return;
    }
    
    reconnectAttemptsRef.current += 1;
    const delay = Math.min(1000 * Math.pow(2, reconnectAttemptsRef.current), 30000); // Max 30 seconds
    
    reconnectTimeoutRef.current = setTimeout(() => {
      if (document.visibilityState !== 'hidden') {
        connectWebSocket();
      }
    }, delay);
  }, [connectWebSocket]);
  
  // Connect when the component mounts
  useEffect(() => {
    connectWebSocket();
    
    // Clean up the WebSocket connection when the component unmounts
    return () => {
      // Cleanup websocket connection
      if (socketRef.current) {
        socketRef.current.close();
        socketRef.current = null;
      }
      
      // Clear any reconnect timeouts
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = null;
      }
    };
  }, [connectWebSocket]);
  
  // Handle visibility change to reconnect when tab becomes visible again
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && !connected && !connectingRef.current) {
        connectWebSocket();
      }
    };
    
    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [connected, connectWebSocket]);
  
  // Handle filter changes
  useEffect(() => {
    // If we have an active connection, send the filter update
    updateFilters(filters);
  }, [filters, updateFilters]);

  // Handle online/offline status
  useEffect(() => {
    const handleOnline = () => {
      // Online - reconnect websocket
      connectWebSocket();
    };
    
    const handleOffline = () => {
      // Offline - close websocket
      if (socketRef.current) {
        socketRef.current.close();
        socketRef.current = null;
      }
      setConnected(false);
    };
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [connectWebSocket]);

  return {
    connected,
    staffLocations,
    alerts,
    error,
    updateFilters,
    reconnect: connectWebSocket // Expose reconnect method
  };
}