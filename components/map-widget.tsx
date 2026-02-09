'use client';

import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useEffect } from 'react';

// Fix for default marker icon not appearing
const icon = L.icon({
  iconUrl: '/images/marker-icon.png',
  shadowUrl: '/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

// We need to manually fix the missing icon assets in Leaflet by pointing to unpkg or local files if we had them.
// For simplicity in this demo, we'll try to rely on CDN or just standard markers if possible, 
// but Leaflet defaults often break in Next.js without this fix.
// A common workaround is to delete the _getIconUrl function from the prototype.
// However, since we are in a 'use client' component, we can try a useEffect fix.

export interface MapWidgetProps {
  center: [number, number];
  zoom: number;
  markers?: { position: [number, number]; popupText: string }[];
}

export default function MapWidget({ center, zoom, markers }: MapWidgetProps) {
    useEffect(() => {
        // Fix Leaflet's default icon path issues in Next.js
        delete (L.Icon.Default.prototype as any)._getIconUrl;
        L.Icon.Default.mergeOptions({
            iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
            iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
            shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
        });
    }, []);

  return (
    <MapContainer center={center} zoom={zoom} scrollWheelZoom={false} style={{ height: '300px', width: '100%', borderRadius: '0.5rem' }}>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {markers && markers.map((marker, idx) => (
        <Marker key={idx} position={marker.position}>
          <Popup>{marker.popupText}</Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
