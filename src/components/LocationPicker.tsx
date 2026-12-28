"use client";

import { useEffect, useState } from "react";
import { CircleMarker, MapContainer, TileLayer, useMap, useMapEvents } from "react-leaflet";
import { LocateFixed, MapPin } from "lucide-react";

type Coordinates = [number, number];
type Props = { value: Coordinates | null; onChange: (value: Coordinates) => void };

function MapClick({ onChange }: { onChange: Props["onChange"] }) {
  useMapEvents({ click(event) { onChange([event.latlng.lat, event.latlng.lng]); } });
  return null;
}

function Recenter({ value }: { value: Coordinates | null }) {
  const map = useMap();
  useEffect(() => { if (value) map.flyTo(value, Math.max(map.getZoom(), 15), { duration: 0.8 }); }, [value, map]);
  return null;
}

export default function LocationPicker({ value, onChange }: Props) {
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState("");

  function useMyLocation() {
    setError("");
    if (!("geolocation" in navigator)) { setError("Location is not supported by this browser."); return; }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      position => { onChange([position.coords.latitude, position.coords.longitude]); setLocating(false); },
      err => {
        setLocating(false);
        setError(err.code === err.PERMISSION_DENIED ? "Location permission was denied. You can still tap the map to place your pin." : "We couldn't get your location. Please tap the map to place your pin.");
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 }
    );
  }

  return <div>
    <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
      <span className="inline-flex items-center gap-2 text-xs text-[#68766f]"><MapPin size={14}/> Select your service address on the map</span>
      <button type="button" onClick={useMyLocation} disabled={locating} className="inline-flex items-center gap-2 rounded-full bg-[#176b55] px-4 py-2.5 text-xs font-bold text-white disabled:opacity-60"><LocateFixed size={15}/>{locating ? "Finding you…" : "Use my location"}</button>
    </div>
    <div className="h-[300px] overflow-hidden rounded-2xl border border-[#dfe7dc]">
      <MapContainer center={value ?? [0, 0]} zoom={value ? 15 : 2} scrollWheelZoom className="h-full w-full">
        <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/>
        <MapClick onChange={onChange}/><Recenter value={value}/>
        {value && <CircleMarker center={value} radius={10} pathOptions={{ color: "#ffffff", weight: 3, fillColor: "#176b55", fillOpacity: 1 }}/>}
      </MapContainer>
    </div>
    {error && <p role="alert" className="mt-2 text-xs text-red-600">{error}</p>}
    <p className="mt-2 text-[10px] leading-4 text-[#89958d]">Map data © OpenStreetMap contributors. Your location is only shared when you choose to use it or select a point.</p>
  </div>;
}