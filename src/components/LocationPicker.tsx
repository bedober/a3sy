"use client";

import { useState } from "react";
import { APIProvider, Map, Marker } from "@vis.gl/react-google-maps";
import { LocateFixed, MapPin } from "lucide-react";

type Coordinates = [number, number];
type Props = { value: Coordinates | null; onChange: (value: Coordinates) => void };

function GoogleMapPicker({ value, onChange }: Props) {
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState("");
  const center = value ? { lat: value[0], lng: value[1] } : { lat: 0.3476, lng: 32.5825 };

  function useMyLocation() {
    setError("");
    if (!("geolocation" in navigator)) {
      setError("Location is not supported by this browser.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      position => {
        onChange([position.coords.latitude, position.coords.longitude]);
        setLocating(false);
      },
      err => {
        setLocating(false);
        setError(err.code === err.PERMISSION_DENIED
          ? "Location permission was denied. You can still tap the map to place your pin."
          : "We couldn't get your location. Please tap the map to place your pin.");
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 }
    );
  }

  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  if (!apiKey) {
    return <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
      <strong>Google Maps needs an API key.</strong>
      <p className="mt-1">Add NEXT_PUBLIC_GOOGLE_MAPS_API_KEY in Vercel Environment Variables, then redeploy to enable the interactive map.</p>
    </div>;
  }

  return <div>
    <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
      <span className="inline-flex items-center gap-2 text-xs text-[#68766f]"><MapPin size={14}/> Select your service address on Google Maps</span>
      <button type="button" onClick={useMyLocation} disabled={locating} className="inline-flex items-center gap-2 rounded-full bg-[#176b55] px-4 py-2.5 text-xs font-bold text-white disabled:opacity-60"><LocateFixed size={15}/>{locating ? "Finding you…" : "Use my location"}</button>
    </div>
    <div className="h-[300px] overflow-hidden rounded-2xl border border-[#dfe7dc]">
      <APIProvider apiKey={apiKey}>
        <Map
          defaultCenter={center}
          center={value ? center : undefined}
          defaultZoom={value ? 15 : 6}
          gestureHandling="greedy"
          disableDefaultUI={false}
          mapTypeControl
          streetViewControl={false}
          fullscreenControl
          onClick={event => {
            const point = event.detail.latLng;
            if (point) onChange([point.lat, point.lng]);
          }}
          style={{ width: "100%", height: "100%" }}
        >
          {value && <Marker position={{ lat: value[0], lng: value[1] }} />}
        </Map>
      </APIProvider>
    </div>
    {error && <p role="alert" className="mt-2 text-xs text-red-600">{error}</p>}
    <p className="mt-2 text-[10px] leading-4 text-[#89958d]">Powered by Google Maps. Your location is only shared when you choose to use it or select a point.</p>
  </div>;
}

export default GoogleMapPicker;
