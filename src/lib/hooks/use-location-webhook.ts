/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { useState, useEffect, useRef, useCallback } from 'react';
import { NearbyStaff, GeofenceAlert } from '@/types/staff';

type LocationFilters = {
  projectId?: string;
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

export function useLocationWebsocket(
  filters: LocationFilters = {}
) {
  const [connected, setConnected] = useState(false);
  const [staffLocations, setStaffLocations] = useState<NearbyStaff[]>([]);
  const [alerts, setAlerts] = useState<GeofenceAlert[]>([]);
  const [error, setError] = useState<string | null>(null);
  
  const socketRef = useRef<WebSocket | null>(null);
  const filtersRef = useRef(filters);
  const connectingRef = useRef(false); // Flag to track connection attempts
  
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
  
  // Connect to the WebSocket - defined outside useEffect to avoid recreation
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
        connectingRef.current = false;
      };
      
      socket.onclose = (event) => {
        console.log('WebSocket connection closed', event);
        setConnected(false);
        socketRef.current = null;
        connectingRef.current = false;
        
        // Attempt to reconnect after a delay if closure wasn't intentional
        // and not already trying to connect
        // if (event.code !== 1000) { // Normal closure
        //   setTimeout(() => {
        //     if (document.visibilityState !== 'hidden') {
        //       connectWebSocket();
        //     }
        //   }, 3000);
        // }
      };
      
      socket.onerror = (event) => {
        console.error('WebSocket error:', event);
        setError('Failed to connect to location service');
        connectingRef.current = false;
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
              if (message.staff_id && message.location) {
                setStaffLocations(prevLocations => {
                  // Find if we already have this staff member
                  const index = prevLocations.findIndex(loc => loc.id === message.staff_id);
                  
                  if (index >= 0) {
                    // Update existing location
                    const updatedLocations = [...prevLocations];
                    updatedLocations[index] = {
                      ...updatedLocations[index],
                      current_location: message.location,
                      last_update: message.timestamp || new Date().toISOString()
                    };
                    return updatedLocations;
                  } else {
                    // We don't have enough information to add a new staff location
                    // The server should send complete staff data in initial_locations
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
      setError('Failed to connect to location service 2');
      connectingRef.current = false;
    }
  }, []); // Empty dependency array keeps this stable
  
  // Connect when the component mounts - only once
  useEffect(() => {
    connectWebSocket();
    
    // TODO: uncomment this when ready for production

    // Clean up the WebSocket connection when the component unmounts
    // return () => {
    //   console.log("unmounting websocket connection");
    //   if (socketRef.current) {
    //     socketRef.current.close();
    //     socketRef.current = null;
    //   }
    // };
  }, []); // Empty dependency array ensures this runs only on mount/unmount
  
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

  // hanlde online/offline status
  useEffect(() => {
    window.addEventListener('online', () => {
      console.log('online');
      setConnected(true);
      setError(null);
      // reconnect the websocket
      connectWebSocket();
    });
    window.addEventListener('offline', () => {
      console.log('offline');
      setConnected(false);
      // disconnect the websocket
      if (socketRef.current) {
        socketRef.current.close();
        socketRef.current = null;
      }
    });
  }, []);

  return {
    connected,
    staffLocations,
    alerts,
    error,
    updateFilters
  };
}