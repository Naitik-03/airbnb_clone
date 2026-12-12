import React, { useEffect, useRef } from 'react';
import L from 'leaflet';

export default function LocationMap({ property }) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);

  const lat = property?.latitude ? parseFloat(property.latitude) : 18.7557;
  const lng = property?.longitude ? parseFloat(property.longitude) : 73.4091;

  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [lat, lng],
        zoom: 13,
        zoomControl: false,
        attributionControl: false,
        scrollWheelZoom: false
      });

      L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
        maxZoom: 18
      }).addTo(map);

      L.control.zoom({ position: 'bottomright' }).addTo(map);

      // Airbnb style approximate location circle
      L.circle([lat, lng], {
        color: '#FF385C',
        fillColor: '#FF385C',
        fillOpacity: 0.15,
        radius: 800,
        weight: 1.5
      }).addTo(map);

      // Center home icon pin
      const centerPin = L.divIcon({
        className: 'airbnb-home-pin',
        html: `
          <div style="background: #FF385C; color: white; border-radius: 50%; width: 36px; height: 36px; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 10px rgba(255, 56, 92, 0.4); border: 2px solid white;">
            🏠
          </div>
        `,
        iconSize: [36, 36],
        iconAnchor: [18, 18]
      });

      L.marker([lat, lng], { icon: centerPin }).addTo(map);

      mapInstanceRef.current = map;
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [lat, lng]);

  return (
    <div className="py-8 border-b border-gray-200">
      <h2 className="text-xl font-bold text-gray-900 mb-2">Where you'll be</h2>
      <p className="text-sm text-gray-600 mb-6">
        {property?.city}{property?.state ? `, ${property.state}` : ''}, {property?.country || 'India'}
      </p>

      <div className="h-[380px] w-full rounded-2xl overflow-hidden border border-gray-200 shadow-sm relative">
        <div ref={mapContainerRef} className="w-full h-full z-0" />
      </div>

      <div className="mt-4">
        <p className="text-sm font-semibold text-gray-900">Approximate location</p>
        <p className="text-xs text-gray-500 mt-0.5">
          Exact location will be provided after the booking is confirmed.
        </p>
      </div>
    </div>
  );
}
