"use client";

import { useEffect, useRef, useState } from "react";
import { LocateFixed, MapPin } from "lucide-react";

type Coordinates = [number, number]; // [latitude, longitude]
type Props = { value: Coordinates | null; onChange: (value: Coordinates) => void };

declare global {
  interface Window { L?: any }
}

let leafletPromise: Promise<any> | null = null;

function loadLeaflet(): Promise<any> {
  if (typeof window === "undefined") return Promise.reject(new Error("Map is only available in a browser."));
  if (window.L) return Promise.resolve(window.L);
  if (!leafletPromise) {
    leafletPromise = new Promise((resolve, reject) => {
      if (!document.querySelector('link[data-brightnest-leaflet]')) {
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
        link.dataset.brightnestLeaflet = "true";
        document.head.appendChild(link);
      }
      const existing = document.querySelector<HTMLScriptElement>('script[data-brightnest-leaflet]');
      const script = existing || document.createElement("script");
      const fail = () => reject(new Error("The free map library could not be loaded. Please refresh and try again."));
      script.addEventListener("error", fail, { once: true });
      script.addEventListener("load", () => window.L ? resolve(window.L) : reject(new Error("Map library did not initialize.")), { once: true });
      if (!existing) {
        script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
        script.async = true;
        script.dataset.brightnestLeaflet = "true";
        document.head.appendChild(script);
      }
    }).catch(error => { leafletPromise = null; throw error; });
  }
  return leafletPromise;
}

export default function LocationPicker({ value, onChange }: Props) {
  const mapElement = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const onChangeRef = useRef(onChange);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState("");
  const [mapError, setMapError] = useState("");

  useEffect(() => { onChangeRef.current = onChange; }, [onChange]);

  useEffect(() => {
    let cancelled = false;
    let map: any;
    loadLeaflet().then(L => {
      if (cancelled || !mapElement.current) return;
      const center: Coordinates = value || [0.3476, 32.5825]; // Kampala
      map = L.map(mapElement.current, { scrollWheelZoom: true }).setView(center, value ? 15 : 6);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap contributors</a>'
      }).addTo(map);
      map.on("click", (event: any) => {
        onChangeRef.current([event.latlng.lat, event.latlng.lng]);
      });
      mapRef.current = map;
      if (value) {
        markerRef.current = L.marker(value, { draggable: true }).addTo(map);
        markerRef.current.on("dragend", (event: any) => {
          const point = event.target.getLatLng();
          onChangeRef.current([point.lat, point.lng]);
        });
      }
      setMapError("");
      window.setTimeout(() => map.invalidateSize(), 100);
    }).catch(err => {
      if (!cancelled) setMapError(err instanceof Error ? err.message : "Unable to load the free map.");
    });
    return () => {
      cancelled = true;
      map?.remove?.();
      mapRef.current = null;
      markerRef.current = null;
    };
    // Initialize once; selected marker is synchronized in the next effect.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const L = window.L;
    if (!map || !L) return;
    if (value) {
      if (markerRef.current) markerRef.current.setLatLng(value);
      else {
        markerRef.current = L.marker(value, { draggable: true }).addTo(map);
        markerRef.current.on("dragend", (event: any) => {
          const point = event.target.getLatLng();
          onChangeRef.current([point.lat, point.lng]);
        });
      }
      map.setView(value, Math.max(map.getZoom(), 15));
    } else if (markerRef.current) {
      map.removeLayer(markerRef.current);
      markerRef.current = null;
    }
  }, [value]);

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

  return <div>
    <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
      <span className="inline-flex items-center gap-2 text-xs text-[#68766f]"><MapPin size={14}/> Tap the map to select your cleaning address</span>
      <button type="button" onClick={useMyLocation} disabled={locating} className="inline-flex items-center gap-2 rounded-full bg-[#176b55] px-4 py-2.5 text-xs font-bold text-white disabled:opacity-60"><LocateFixed size={15}/>{locating ? "Finding you…" : "Use my location"}</button>
    </div>
    <div ref={mapElement} className="h-[300px] w-full overflow-hidden rounded-2xl border border-[#dfe7dc] bg-[#edf2ed]" aria-label="OpenStreetMap location picker" />
    {mapError && <p role="alert" className="mt-2 text-xs text-red-600">{mapError}</p>}
    {error && <p role="alert" className="mt-2 text-xs text-red-600">{error}</p>}
    <p className="mt-2 text-[10px] leading-4 text-[#89958d]">Free map data by OpenStreetMap contributors. Your location is only shared when you choose to use it or select a point.</p>
  </div>;
}
