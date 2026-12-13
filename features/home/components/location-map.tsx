"use client";

import { icon } from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  AttributionControl,
  MapContainer,
  Marker,
  Popup,
  TileLayer,
} from "react-leaflet";

// CARTO basemaps need a key on every tile request (carto.com/basemaps/apikey).
// It is public by nature: the browser sends it with each tile, so restrict it
// to this site's domains in the CARTO dashboard.
const CARTO_KEY = process.env.NEXT_PUBLIC_CARTO_BASEMAPS_KEY;
const TILE_URL = `https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png?key=${encodeURIComponent(CARTO_KEY ?? "")}`;
// Required by CARTO's terms on every map.
const ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, &copy; <a href="https://carto.com/attributions">CARTO</a>';

const markerIcon = icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [20, 30],
  iconAnchor: [10, 30],
  popupAnchor: [0, -30],
});

type Props = {
  fallbackLat: number;
  fallbackLng: number;
  label: string;
};

export function LocationMap({ fallbackLat, fallbackLng, label }: Props) {
  // Without a key every tile is CARTO's "API key required" image; show no map.
  if (!CARTO_KEY) return null;

  return (
    <div className="flex flex-col gap-3">
      <div className="relative z-0 h-32 w-full overflow-hidden rounded-md border border-muted-foreground/20 [&_.leaflet-container]:h-full [&_.leaflet-container]:w-full [&_.leaflet-control-attribution]:bg-background/70! [&_.leaflet-control-attribution]:px-1 [&_.leaflet-control-attribution]:text-[10px] [&_.leaflet-control-attribution]:text-muted-foreground [&_.leaflet-control-attribution_a]:text-muted-foreground! [&_.leaflet-control-attribution_a]:underline">
        <MapContainer
          center={[fallbackLat, fallbackLng]}
          zoom={10}
          zoomControl={false}
          attributionControl={false}
        >
          <TileLayer url={TILE_URL} attribution={ATTRIBUTION} />
          <AttributionControl prefix={false} />
          <Marker position={[fallbackLat, fallbackLng]} icon={markerIcon}>
            <Popup>{label}</Popup>
          </Marker>
        </MapContainer>
      </div>
    </div>
  );
}
