/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/exhaustive-deps */
"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { GeofenceAlert, GeofenceResponse, LocationUpdateMessage, GeofenceAlertMessage, InitialLocationsMessage } from '@/types/location';
import { locationService } from '@/services/locationService';

interface StaffLocation {
  id: string;
  name: string;
  position: [number, number];
  status: string;
  lastUpdate: string;
  task?: string;
  projectId?: string;
  batteryLevel?: number;
}

interface Geofence {
  id: string;
  name: string;
  center: [number, number];
  radius: number;
  color: string;
  type: string;
  isActive: boolean;
}

interface LocationContextProps {
  staffLocations: StaffLocation[];
  geofences: Geofence[];
  alerts: GeofenceAlert[];
  loading: boolean;
  error: string | null;
  selectedLocation: { lat: number; lng: number } | null;
  setSelectedLocation: (location: { lat: number; lng: number } | null) => void;
  fetchGeofences: (projectId?: string) => Promise<void>;
  createGeofence: (geofenceData: any) => Promise<void>;
  websocketConnected: boolean;
}

interface LocationProviderProps {
  children: ReactNode;
}

const LocationContext = createContext<LocationContextProps | undefined>(undefined);

// Colors for different geofence types
const geofenceColors = {
  work_site: '#2563eb', // blue
  restricted: '#dc2626', // red
  checkpoint: '#ca8a04', // yellow
};

export const LocationProvider = ({ children }: LocationProviderProps) => {
  const [staffLocations, setStaffLocations] = useState<StaffLocation[]>([]);
  const [geofences, setGeofences] = useState<Geofence[]>([]);
  const [alerts, setAlerts] = useState<GeofenceAlert[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [websocketConnected, setWebsocketConnected] = useState<boolean>(false);
  const [websocket, setWebsocket] = useState<WebSocket | null>(null);

  // Fetch geofences
  const fetchGeofences = async (projectId?: string) => {
    try {
      setLoading(true);
      setError(null);
      
      const filters = projectId ? { project_id: projectId } : {};
      const geofencesData = await locationService.getGeofences(filters);
      
      // Format geofence data for the map
      const formattedGeofences = geofencesData.map((geofence: GeofenceResponse) => ({
        id: geofence.id,
        name: geofence.name,
        center: [geofence.coordinates.latitude, geofence.coordinates.longitude] as [number, number],
        radius: geofence.radius,
        color: geofenceColors[geofence.type] || '#2563eb',
        type: geofence.type,
        isActive: geofence.is_active,
      }));
      
      setGeofences(formattedGeofences);
    } catch (err) {
      console.error('Failed to fetch geofences:', err);
      setError('Failed to load geofences. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  // Create a new geofence
  const createGeofence = async (geofenceData: any) => {
    try {
      setLoading(true);
      setError(null);
      
      await locationService.createGeofence(geofenceData);
      
      // Refresh geofences after creation
      await fetchGeofences(geofenceData.project_id);
    } catch (err) {
      console.error('Failed to create geofence:', err);
      setError('Failed to create geofence. Please try again later.');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Set up WebSocket connection for real-time updates
  useEffect(() => {
    const connectWebSocket = () => {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
        const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const wsBaseUrl = apiUrl.replace(/^https?:\/\//, '');
        
        // Create WebSocket connection
        const ws = new WebSocket(`${wsProtocol}//${wsBaseUrl}/api/v1/ws/map/viewer`);
        
        ws.onopen = () => {
          console.log('Location WebSocket connected');
          setWebsocketConnected(true);
          setError(null);
        };
        
        ws.onclose = (event) => {
          console.log('Location WebSocket disconnected:', event);
          setWebsocketConnected(false);
          
          // Attempt to reconnect after a delay if not a normal closure
          if (event.code !== 1000) {
            setTimeout(() => {
              if (document.visibilityState !== 'hidden') {
                connectWebSocket();
              }
            }, 3000);
          }
        };
        
        ws.onerror = (event) => {
          console.error('WebSocket error:', event);
          setError('Connection to real-time location service failed');
          setWebsocketConnected(false);
        };
        
        ws.onmessage = (event) => {
          try {
            const message = JSON.parse(event.data);
            
            switch (message.type) {
              case 'initial_locations':
                handleInitialLocations(message);
                break;
                
              case 'location_update':
                handleLocationUpdate(message);
                break;
                
              case 'geofence_alert':
                handleGeofenceAlert(message);
                break;
                
              default:
                console.warn('Unknown message type:', message.type);
            }
          } catch (err) {
            console.error('Error processing WebSocket message:', err);
          }
        };
        
        setWebsocket(ws);
        
        // Clean up function to close the WebSocket when the component unmounts
        return () => {
          if (ws) {
            ws.close();
            setWebsocketConnected(false);
          }
        };
      } catch (err) {
        console.error('Error setting up WebSocket:', err);
        setError('Failed to connect to real-time location service');
        return () => {}; // Return empty cleanup function
      }
    };
    
    const cleanupWs = connectWebSocket();
    
    // Handle visibility change to reconnect when tab becomes visible again
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && !websocketConnected) {
        connectWebSocket();
      }
    };
    
    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      cleanupWs();
    };
  }, []);

  // Handle filter updates for WebSocket
  useEffect(() => {
    if (websocket && websocket.readyState === WebSocket.OPEN) {
      // Send filter updates to the server
      websocket.send(
        JSON.stringify({
          type: 'update_filters',
          filters: {
            // Add any filters you want to apply
          },
        })
      );
    }
  }, [websocket]);

  // Handle initial locations message
  const handleInitialLocations = (message: InitialLocationsMessage) => {
    if (message.locations) {
      const formattedLocations = message.locations.map((staff) => ({
        id: staff.staff_id,
        name: staff.name,
        position: [
          staff.location.latitude,
          staff.location.longitude,
        ] as [number, number],
        status: staff.status,
        lastUpdate: staff.updated_at || new Date().toISOString(),
        projectId: staff.project_id,
      }));
      
      setStaffLocations(formattedLocations);
    }
  };

  // Handle location update message
  const handleLocationUpdate = (message: LocationUpdateMessage) => {
    if (message.staff_id && message.location) {
      setStaffLocations((prevLocations) => {
        // Find if we already have this staff member
        const index = prevLocations.findIndex((loc) => loc.id === message.staff_id);
        
        if (index >= 0) {
          // Update existing location
          const updatedLocations = [...prevLocations];
          updatedLocations[index] = {
            ...updatedLocations[index],
            position: [message.location.latitude, message.location.longitude],
            lastUpdate: message.location.timestamp || new Date().toISOString(),
            batteryLevel: message.location.battery_level,
          };
          return updatedLocations;
        } else {
          // Add new staff member (with minimal info)
          return [
            ...prevLocations,
            {
              id: message.staff_id,
              name: `Staff ${message.staff_id.substring(0, 4)}`,
              position: [message.location.latitude, message.location.longitude],
              status: 'active',
              lastUpdate: message.location.timestamp || new Date().toISOString(),
              projectId: message.project_id,
              batteryLevel: message.location.battery_level,
            },
          ];
        }
      });
      
      // Handle any alerts that came with the location update
      if (message.alerts && message.alerts.length > 0) {
        setAlerts((prevAlerts) => [...message.alerts!, ...prevAlerts]);
      }
    }
  };

  // Handle geofence alert message
  const handleGeofenceAlert = (message: GeofenceAlertMessage) => {
    if (message.alert) {
      setAlerts((prevAlerts) => [message.alert, ...prevAlerts]);
    }
  };

  // Initial data fetch
  useEffect(() => {
    fetchGeofences();
  }, []);

  const value = {
    staffLocations,
    geofences,
    alerts,
    loading,
    error,
    selectedLocation,
    setSelectedLocation,
    fetchGeofences,
    createGeofence,
    websocketConnected,
  };

  return <LocationContext.Provider value={value}>{children}</LocationContext.Provider>;
};

export const useLocation = () => {
  const context = useContext(LocationContext);
  if (context === undefined) {
    throw new Error('useLocation must be used within a LocationProvider');
  }
  return context;
};