'use client';

import { useEffect } from 'react';
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';

const pickerPinIcon = L.divIcon({
  className: 'rentindore-picker-pin',
  html: `<div style="width:30px;height:30px;border-radius:9999px;background:#14B8A6;border:3px solid #FFFFFF;box-shadow:0 4px 12px rgba(11,37,69,0.4);display:flex;align-items:center;justify-content:center;"><div style="width:8px;height:8px;border-radius:9999px;background:#0B2545;"></div></div>`,
  iconSize: [30, 30],
  iconAnchor: [15, 15],
});

function ClickHandler({ onChange }) {
  useMapEvents({
    click(e) {
      onChange({
        lat: Number(e.latlng.lat.toFixed(5)),
        lng: Number(e.latlng.lng.toFixed(5)),
      });
    },
  });
  return null;
}

function Recenter({ lat, lng }) {
  const map = useMap();
  useEffect(() => {
    if (typeof lat === 'number' && typeof lng === 'number') {
      map.setView([lat, lng], map.getZoom());
    }
  }, [lat, lng, map]);
  return null;
}

export default function LocationPickerMap({
  lat = 22.7244,
  lng = 75.8719,
  onChange,
  height = '260px',
}) {
  return (
    <div
      className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700"
      style={{ height }}
    >
      <MapContainer
        center={[lat, lng]}
        zoom={13}
        scrollWheelZoom={true}
        style={{ height: '100%', width: '100%' }}
      >
        <Recenter lat={lat} lng={lng} />
        <ClickHandler onChange={onChange} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Marker position={[lat, lng]} icon={pickerPinIcon} />
      </MapContainer>
    </div>
  );
}
