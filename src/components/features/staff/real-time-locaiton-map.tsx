/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect, useRef, useCallback } from 'react';
import { 
  MapContainer, 
  TileLayer, 
  Marker, 
  Popup, 
  Circle, 
  useMap,
  useMapEvents
} from 'react-leaflet';
import L, { map } from 'leaflet';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useLocationWebsocket } from '@/lib/hooks/use-location-webhook';
import { MapPin, Users, RefreshCw, Loader2, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

// Import Leaflet CSS (add to your _app.tsx or import in a parent component)
// import 'leaflet/dist/leaflet.css';

// Define default icon for markers (Leaflet needs this)
// In a real app, you should place these icon files in your public directory
const defaultIcon = L.icon({
  iconUrl: '/path/to/marker-icon.png',
  iconRetinaUrl: '/path/to/marker-icon-2x.png',
  shadowUrl: '/path/to/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

L.Marker.prototype.options.icon = defaultIcon;

interface RealTimeLocationMapProps {
  projectId?: string;
  initialCenter?: [number, number]; // [latitude, longitude]
  initialZoom?: number;
  showFilters?: boolean;
  height?: string | number;
}

// Component to recenter map when center prop changes
function SetViewOnChange({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap();
  map.setView(center, zoom);
  return null;
}

// Component to handle clicks on map for selecting locations
function MapClickHandler({ onLocationSelect }: { onLocationSelect: (lat: number, lng: number) => void }) {
  useMapEvents({
    click: (e) => {
      onLocationSelect(e.latlng.lat, e.latlng.lng);
    }
  });
  return null;
}

export function RealTimeLocationMap({
  projectId,
  initialCenter = [-1.2921, 36.8219], // Default to Nairobi
  initialZoom = 13,
  showFilters = true,
  height = '600px'
}: RealTimeLocationMapProps) {
  // State for map settings and filters
  const [center, setCenter] = useState<[number, number]>(initialCenter);
  const [zoom, ] = useState(initialZoom);
  const [radius, setRadius] = useState(1000); // 1km
  const [selectedStaffId, setSelectedStaffId] = useState<string | null>(null);
  const [showGeofences, setShowGeofences] = useState(true);
  const [useCurrentLocation, setUseCurrentLocation] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // Reference to the map container
  const mapRef = useRef<L.Map | null>(null);
  
  // Filters for the WebSocket
  const [filters, setFilters] = useState({
    projectId: projectId || undefined,
    latitude: initialCenter[0],
    longitude: initialCenter[1],
    radius,
    status: undefined
  });
  
  // Connect to the WebSocket
  const { 
    connected, 
    staffLocations, 
    alerts, 
    error, 
    updateFilters 
  } = useLocationWebsocket(filters);
  
  // Apply updated filters to the WebSocket
  const applyFilters = useCallback(() => {
    updateFilters(filters);
  }, [updateFilters, filters]);
  
  // Get current location
  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      setLoading(true);
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const newCenter: [number, number] = [
            position.coords.latitude,
            position.coords.longitude
          ];
          setCenter(newCenter);
          setFilters(prev => ({
            ...prev,
            latitude: newCenter[0],
            longitude: newCenter[1]
          }));
          setUseCurrentLocation(true);
          setLoading(false);
        },
        (err) => {
          console.error('Error getting location:', err);
          setUseCurrentLocation(false);
          setLoading(false);
        }
      );
    } else {
      alert('Geolocation is not supported by this browser');
    }
  };
  
  // Handle map click for center selection
  const handleMapClick = (lat: number, lng: number) => {
    if (!useCurrentLocation) {
      setCenter([lat, lng]);
      setFilters(prev => ({
        ...prev,
        latitude: lat,
        longitude: lng
      }));
    }
  };
  
  // Update filters when projectId prop changes
  useEffect(() => {
    if (projectId !== filters.projectId) {
      setFilters(prev => ({
        ...prev,
        projectId
      }));
    }
  }, [projectId, filters.projectId]);
  
  // Apply the updated filters
  useEffect(() => {
    if (connected) {
      applyFilters();
    }
  }, [applyFilters, connected, filters]);
  
  // Mock geofence data - In a real app, fetch from API
  const geofences = [
    {
      id: '1',
      name: 'Work Zone Alpha',
      center: [initialCenter[0] + 0.01, initialCenter[1] - 0.01],
      radius: 500,
      color: '#2563eb'
    },
    {
      id: '2',
      name: 'Restricted Area',
      center: [initialCenter[0] - 0.01, initialCenter[1] + 0.01],
      radius: 300,
      color: '#dc2626'
    }
  ];

  return (
    <div className="space-y-4">
      {/* Filters Section */}
      {showFilters && (
        <Card>
          <CardContent className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Project Filter */}
              <div className="space-y-2">
                <Label>Project</Label>
                <Select 
                  value={filters.projectId || ''} 
                  onValueChange={(value) => setFilters(prev => ({ ...prev, projectId: value || undefined }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="All Projects" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All Projects</SelectItem>
                    <SelectItem value="1">Project Alpha</SelectItem>
                    <SelectItem value="2">Project Beta</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              {/* Radius Filter */}
              <div className="space-y-2">
                <Label>Search Radius (m)</Label>
                <div className="flex gap-2">
                  <Input 
                    type="number" 
                    min={100}
                    max={10000}
                    value={radius} 
                    onChange={(e) => setRadius(parseInt(e.target.value) || 1000)}
                    onBlur={() => setFilters(prev => ({ ...prev, radius }))}
                  />
                  <Button 
                    variant="outline" 
                    className="w-40"
                    onClick={getCurrentLocation}
                    disabled={loading}
                  >
                    {loading ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <MapPin className="h-4 w-4 mr-2" />
                    )}
                    My Location
                  </Button>
                </div>
              </div>
              
              {/* Status Filter */}
              <div className="space-y-2">
                <Label>Staff Status</Label>
                <div className="flex gap-2">
                  <Select 
                    value={filters.status || ''} 
                    onValueChange={(value) => setFilters(prev => ({ ...prev, status: value === '' ? undefined : undefined }))}
                  >
                    <SelectTrigger className="flex-1">
                      <SelectValue placeholder="All Statuses" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">All Statuses</SelectItem>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                      <SelectItem value="on_leave">On Leave</SelectItem>
                    </SelectContent>
                  </Select>
                  
                  <Button 
                    onClick={applyFilters}
                    className="gap-2"
                  >
                    <RefreshCw className="h-4 w-4" />
                    Apply
                  </Button>
                </div>
                
                <div className="flex items-center gap-2 pt-1">
                  <input 
                    type="checkbox" 
                    id="show-geofences" 
                    checked={showGeofences} 
                    onChange={(e) => setShowGeofences(e.target.checked)}
                  />
                  <Label htmlFor="show-geofences" className="text-sm cursor-pointer">
                    Show Geofences
                  </Label>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
      
      {/* Connection Status */}
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      
      {/* Map */}
      <div style={{ height, position: 'relative' }}>
        <MapContainer 
          center={center} 
          zoom={zoom} 
          style={{ height: '100%', width: '100%' }}
          whenReady={(map: any) => { mapRef.current = map; }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          
          {/* Update view when center changes */}
          <SetViewOnChange center={center} zoom={zoom} />
          
          {/* Handle map clicks */}
          <MapClickHandler onLocationSelect={handleMapClick} />
          
          {/* Search radius circle */}
          <Circle 
            center={center} 
            radius={radius} 
            pathOptions={{ 
              fillColor: '#2563eb', 
              fillOpacity: 0.1, 
              color: '#2563eb',
              weight: 1
            }} 
          />
          
          {/* Staff markers */}
          {staffLocations.map((staff) => (
            <Marker 
              key={staff.id}
              position={[
                staff.current_location.latitude,
                staff.current_location.longitude
              ]}
              eventHandlers={{
                click: () => setSelectedStaffId(staff.id)
              }}
              icon={L.divIcon({
                className: 'bg-transparent',
                html: `
                  <div class="relative">
                    <div class="absolute -translate-x-1/2 -translate-y-1/2">
                      <div class="h-8 w-8 rounded-full bg-primary text-white flex items-center justify-center shadow-lg">
                        ${staff.user_name.charAt(0)}
                      </div>
                      <div class="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-green-500 border-2 border-white"></div>
                    </div>
                  </div>
                `,
                iconSize: [32, 32]
              })}
            >
              <Popup>
                <div className="p-2 min-w-[200px]">
                  <h3 className="font-medium">{staff.user_name}</h3>
                  <p className="text-sm text-muted-foreground">{staff.department || 'No department'}</p>
                  
                  <div className="mt-2 space-y-1">
                    <Badge 
                      className={
                        staff.status === 'active' 
                          ? 'bg-green-500/10 text-green-500 hover:bg-green-500/20' 
                          : staff.status === 'on_leave'
                          ? 'bg-yellow-500/10 text-yellow-500 hover:bg-yellow-500/20'
                          : 'bg-red-500/10 text-red-500 hover:bg-red-500/20'
                      }
                    >
                      {staff.status}
                    </Badge>
                    
                    <p className="text-xs">
                      Last update: {new Date(staff.last_update).toLocaleTimeString()}
                    </p>
                    
                    {staff.current_project && (
                      <p className="text-xs">
                        Project: {staff.current_project}
                      </p>
                    )}
                  </div>
                  
                  <Button 
                    className="w-full mt-2" 
                    size="sm"
                    onClick={() => {
                      // In a real app, navigate to staff profile
                      console.log('View staff profile:', staff.id);
                    }}
                  >
                    View Profile
                  </Button>
                </div>
              </Popup>
            </Marker>
          ))}
          
          {/* Geofences */}
          {showGeofences && geofences.map((geofence) => (
            <Circle
              key={geofence.id}
              center={geofence.center as [number, number]}
              radius={geofence.radius}
              pathOptions={{
                color: geofence.color,
                fillColor: geofence.color,
                fillOpacity: 0.1
              }}
            >
              <Popup>
                <div className="p-2">
                  <h3 className="font-medium">{geofence.name}</h3>
                  <p className="text-sm">Radius: {geofence.radius}m</p>
                </div>
              </Popup>
            </Circle>
          ))}
        </MapContainer>
        
        {/* Staff List Sidebar */}
        <div className="absolute top-4 left-4 z-[1000] w-64 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 rounded-lg border shadow-lg">
          <div className="p-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold">Staff in Field</h3>
              <Badge variant="outline">{staffLocations.length}</Badge>
            </div>
            
            {staffLocations.length > 0 ? (
              <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
                {staffLocations.map((staff) => (
                  <div
                    key={staff.id}
                    className={`p-3 rounded-lg cursor-pointer transition-colors border ${
                      selectedStaffId === staff.id
                        ? 'bg-primary/10 border-primary'
                        : 'hover:bg-accent'
                    }`}
                    onClick={() => {
                      setSelectedStaffId(staff.id);
                      mapRef.current?.setView(
                        [staff.current_location.latitude, staff.current_location.longitude],
                        16
                      );
                    }}
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                        <Users className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium text-sm">{staff.user_name}</p>
                        <p className="text-xs text-muted-foreground truncate">
                          {staff.department || 'No department'}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                No staff found in this area
              </div>
            )}
          </div>
        </div>
        
        {/* Alert Feed */}
        {alerts.length > 0 && (
          <div className="absolute bottom-4 right-4 z-[1000] w-64 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 rounded-lg border shadow-lg">
            <div className="p-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold">Alerts</h3>
                <Badge variant="destructive">{alerts.length}</Badge>
              </div>
              
              <div className="space-y-2 max-h-[200px] overflow-y-auto pr-1">
                {alerts.map((alert, index) => (
                  <div
                    key={index}
                    className="p-3 rounded-lg border border-red-200 bg-red-50"
                  >
                    <div className="flex items-center gap-2">
                      <AlertCircle className="h-4 w-4 text-red-500" />
                      <p className="font-medium text-sm">
                        {alert.type === 'entry' ? 'Geofence Entry' : 'Geofence Exit'}
                      </p>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {new Date(alert.timestamp).toLocaleTimeString()}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}   