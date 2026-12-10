'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
import { formatINR } from '@/lib/constants';

// Custom clean SVG pin icon so Leaflet never breaks looking for bundled PNG marker assets
const tealPinIcon = L.divIcon({
  className: 'rentindore-map-pin',
  html: `<div style="width:28px;height:28px;border-radius:9999px;background:#0F5257;border:3px solid #FFFFFF;box-shadow:0 4px 12px rgba(11,37,69,0.35);display:flex;align-items:center;justify-content:center;"><div style="width:8px;height:8px;border-radius:9999px;background:#2DD4BF;"></div></div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 14],
  popupAnchor: [0, -14],
});

function RecenterMap({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center && typeof center[0] === 'number' && typeof center[1] === 'number') {
      map.setView(center, map.getZoom());
    }
  }, [center, map]);
  return null;
}

export default function ListingMap({
  listings = [],
  center = [22.7196, 75.8577],
  zoom = 12,
  height = '480px',
}) {
  const validListings = listings.filter(
    (l) => typeof l?.location?.lat === 'number' && typeof l?.location?.lng === 'number'
  );

  const mapCenter =
    validListings.length === 1
      ? [validListings[0].location.lat, validListings[0].location.lng]
      : center;

  return (
    <div
      className="overflow-hidden rounded-2xl border border-slate-200/80 shadow-card dark:border-slate-800"
      style={{ height }}
    >
      <MapContainer
        center={mapCenter}
        zoom={zoom}
        scrollWheelZoom={true}
        style={{ height: '100%', width: '100%' }}
      >
        <RecenterMap center={mapCenter} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {validListings.map((listing) => (
          <Marker
            key={listing._id}
            position={[listing.location.lat, listing.location.lng]}
            icon={tealPinIcon}
          >
            <Popup>
              <div className="min-w-[190px] space-y-1.5 font-sans">
                <div className="text-[11px] font-bold uppercase tracking-wide text-[#0F5257]">
                  {listing.propertyType} · {listing.area}
                </div>
                <div className="text-sm font-extrabold text-[#0B2545] leading-snug">
                  {listing.title}
                </div>
                <div className="text-sm font-extrabold text-[#14B8A6]">
                  {formatINR(listing.rent)}/mo
                </div>
                <Link
                  href={`/listings/${listing._id}`}
                  className="mt-1 inline-block rounded-lg bg-[#0F5257] px-3 py-1 text-xs font-bold text-white no-underline hover:bg-[#0B3E42]"
                >
                  View Listing →
                </Link>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
