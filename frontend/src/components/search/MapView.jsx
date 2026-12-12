import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import L from 'leaflet';

export default function MapView({
  properties = [],
  hoveredPropertyId = null,
  onSelectProperty,
  center = [20.5937, 78.9629],
  zoom = 5
}) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersRef = useRef({});
  const navigate = useNavigate();

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center,
        zoom,
        zoomControl: false,
        attributionControl: false
      });

      L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
        maxZoom: 19
      }).addTo(map);

      L.control.zoom({ position: 'bottomright' }).addTo(map);

      mapInstanceRef.current = map;
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update Markers
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    // Clear old markers
    Object.values(markersRef.current).forEach((marker) => marker.remove());
    markersRef.current = {};

    const validProps = properties.filter((p) => p.latitude && p.longitude);

    if (validProps.length === 0) return;

    const bounds = L.latLngBounds();

    validProps.forEach((prop) => {
      const lat = parseFloat(prop.latitude);
      const lng = parseFloat(prop.longitude);
      const isSelected = hoveredPropertyId === prop.id;
      const formattedPrice = Number(prop.price_per_night || 0).toLocaleString('en-IN');

      const customIcon = L.divIcon({
        className: 'airbnb-marker-wrapper',
        html: `<div class="airbnb-price-pin ${isSelected ? 'selected' : ''}">₹${formattedPrice}</div>`,
        iconSize: [70, 32],
        iconAnchor: [35, 16]
      });

      const marker = L.marker([lat, lng], { icon: customIcon }).addTo(map);

      // Popup preview card
      const coverImage = prop.cover_image || (prop.images && prop.images[0]) || '';
      const popupHtml = `
        <div style="width: 220px; font-family: system-ui, sans-serif; cursor: pointer;" id="popup-prop-${prop.id}">
          ${coverImage ? `<img src="${coverImage}" style="width: 100%; height: 130px; object-fit: cover; border-radius: 10px; margin-bottom: 8px;" />` : ''}
          <div style="font-size: 13px; font-weight: 700; color: #111; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${prop.title}</div>
          <div style="font-size: 12px; color: #666; margin-top: 2px;">★ ${parseFloat(prop.avg_rating || 0).toFixed(2)} · ${prop.city}</div>
          <div style="font-size: 14px; font-weight: 700; color: #111; margin-top: 4px;">₹${formattedPrice} <span style="font-weight: 400; font-size: 11px;">night</span></div>
        </div>
      `;

      marker.bindPopup(popupHtml, {
        closeButton: false,
        className: 'airbnb-map-popup',
        offset: [0, -10]
      });

      marker.on('click', () => {
        if (onSelectProperty) onSelectProperty(prop.id);
        // Add click listener to popup after it opens
        setTimeout(() => {
          const el = document.getElementById(`popup-prop-${prop.id}`);
          if (el) {
            el.onclick = () => navigate(`/properties/${prop.id}`);
          }
        }, 100);
      });

      bounds.extend([lat, lng]);
      markersRef.current[prop.id] = marker;
    });

    if (validProps.length > 0 && bounds.isValid()) {
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 14 });
    }
  }, [properties]);

  // Highlight hovered property
  useEffect(() => {
    Object.entries(markersRef.current).forEach(([id, marker]) => {
      const isSelected = Number(id) === hoveredPropertyId;
      const el = marker.getElement();
      if (el) {
        const pin = el.querySelector('.airbnb-price-pin');
        if (pin) {
          if (isSelected) {
            pin.classList.add('selected');
            marker.setZIndexOffset(1000);
          } else {
            pin.classList.remove('selected');
            marker.setZIndexOffset(0);
          }
        }
      }
    });
  }, [hoveredPropertyId]);

  return (
    <div className="relative w-full h-full min-h-[400px]">
      <div ref={mapContainerRef} className="w-full h-full rounded-2xl overflow-hidden z-0" />
    </div>
  );
}
