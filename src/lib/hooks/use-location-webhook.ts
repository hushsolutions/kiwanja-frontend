/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect, useRef, useCallback } from 'react';
import { NearbyStaff, GeofenceAlert } from '@/types/staff';

type LocationFilters = {
  projectId?: string;
  token?: string;
  latitude?: number;
  longitude?: number;
  radius?: number;
  status?: string;
};

type WebSocketMessage = {
  type: 'location_update' | 'geofence_alert' | 'initial_locations';
  staff_id?: string;
  location?: any;
  alert?: GeofenceAlert;
  locations?: NearbyStaff[];
  alerts?: GeofenceAlert[];
  timestamp?: string;
};

export function useLocationWebsocket(filters: LocationFilters = {}) {
  const [connected, setConnected] = useState(false);
  const [staffLocations, setStaffLocations] = useState<NearbyStaff[]>([]);
  const [alerts, setAlerts] = useState<GeofenceAlert[]>([]);
  const [error, setError] = useState<string | null>(null);
  
  const socketRef = useRef<WebSocket | null>(null);
  const filtersRef = useRef(filters);
  const connectingRef = useRef(false);
  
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

      // get token from local storage
      const token = localStorage.getItem('token');
      
      // Create the WebSocket connection
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsBaseUrl = apiUrl.replace(/^https?:\/\//, '');
      
      const queryString = params.toString();
      const wsUrl = `${wsProtocol}//${wsBaseUrl}/api/v1/ws/map/viewer?token=${token}`;
      console.log('WebSocket URL:', wsUrl);
      
      const socket = new WebSocket(wsUrl);
      
      // Setup event handlers
      socket.onopen = () => {
        console.log('WebSocket connection established');
        setConnected(true);
        setError(null);
        connectingRef.current = false;
      };
      
      socket.onclose = (event) => {
        console.log('WebSocket connection closed', event);
        setConnected(false);
        socketRef.current = null;
        connectingRef.current = false;
        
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
        connectingRef.current = false;
      };
      
      socket.onmessage = (event) => {
        // console.log('onmessage event:====>>>', event);
        try {
          const message: WebSocketMessage = JSON.parse(event.data);
          // console.log('The message:====>>>', message);
          switch (message.type) {
            case 'initial_locations':
              // console.log('initial_locations', message);
              if (message.locations) {
                setStaffLocations(message.locations);
              }
              if (message.alerts) {
                setAlerts(message.alerts);
              }
              break;
              
            case 'location_update':
              console.log('location_update >>>>>>>>>>>>>>>', message);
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
                setAlerts(prevAlerts => [message.alert as GeofenceAlert, ...prevAlerts]);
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
    }
  }, []);
  
  // Connect when the component mounts
  useEffect(() => {
    connectWebSocket();
    
    // Clean up the WebSocket connection when the component unmounts
    return () => {
      console.log("Cleaning up websocket connection");
      if (socketRef.current) {
        socketRef.current.close();
        socketRef.current = null;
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
      console.log('Online - reconnecting websocket');
      connectWebSocket();
    };
    
    const handleOffline = () => {
      console.log('Offline - closing websocket');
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
    updateFilters
  };
}