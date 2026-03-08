import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Stop } from '@shared/schema';

// Fix Leaflet's default icon paths in React
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// A custom marker HTML
const createCustomIcon = (index: number) => {
  return L.divIcon({
    className: 'custom-marker-icon',
    html: `
      <div class="relative w-8 h-8 flex items-center justify-center">
        <svg viewBox="0 0 24 24" fill="hsl(186, 76%, 36%)" class="absolute inset-0 w-full h-full drop-shadow-md">
          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
          <circle cx="12" cy="10" r="3" fill="white" />
        </svg>
        <span class="absolute top-1.5 font-bold text-[10px] text-primary">${index}</span>
      </div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
  });
};

interface MapViewProps {
  stops: Stop[];
  onMapClick?: (lat: number, lng: number) => void;
  interactive?: boolean;
}

// Component to handle clicks and map bounds
function MapEvents({ stops, onMapClick }: { stops: Stop[], onMapClick?: (lat: number, lng: number) => void }) {
  const map = useMap();

  useEffect(() => {
    if (stops.length > 0) {
      const bounds = L.latLngBounds(stops.map(s => [s.lat, s.lng]));
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 14 });
    }
  }, [stops, map]);

  useEffect(() => {
    if (!onMapClick) return;
    
    const handleClick = (e: L.LeafletMouseEvent) => {
      onMapClick(e.latlng.lat, e.latlng.lng);
    };
    
    map.on('click', handleClick);
    return () => {
      map.off('click', handleClick);
    };
  }, [map, onMapClick]);

  return null;
}

export function MapView({ stops, onMapClick, interactive = true }: MapViewProps) {
  // Use a default center if no stops (e.g., center of US)
  const defaultCenter: [number, number] = [39.8283, -98.5795];
  const center = stops.length > 0 ? [stops[0].lat, stops[0].lng] as [number, number] : defaultCenter;
  
  // Sort stops by orderIndex for the polyline
  const sortedStops = [...stops].sort((a, b) => a.orderIndex - b.orderIndex);
  const routeCoordinates = sortedStops.map(s => [s.lat, s.lng] as [number, number]);

  return (
    <div className="w-full h-full relative bg-muted rounded-2xl overflow-hidden shadow-inner isolate z-0">
      <MapContainer 
        center={center} 
        zoom={4} 
        scrollWheelZoom={interactive}
        dragging={interactive}
        className="w-full h-full"
      >
        {/* Beautiful light map tiles */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        />
        
        {routeCoordinates.length > 1 && (
          <Polyline 
            positions={routeCoordinates} 
            color="hsl(186, 76%, 36%)" // Primary color
            weight={4}
            opacity={0.7}
            dashArray="10, 10"
            lineCap="round"
          />
        )}

        {sortedStops.map((stop, index) => (
          <Marker 
            key={stop.id} 
            position={[stop.lat, stop.lng]}
            icon={createCustomIcon(index + 1)}
          >
            <Popup className="font-sans">
              <div className="p-3">
                <h4 className="font-bold text-base mb-1">{stop.title}</h4>
                {stop.description && (
                  <p className="text-sm text-muted-foreground line-clamp-3">{stop.description}</p>
                )}
              </div>
            </Popup>
          </Marker>
        ))}

        <MapEvents stops={stops} onMapClick={onMapClick} />
      </MapContainer>
    </div>
  );
}
