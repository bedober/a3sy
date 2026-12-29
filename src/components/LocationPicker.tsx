"use client";

import { useEffect, useRef, useState } from "react";
import { LocateFixed, MapPin } from "lucide-react";

type Coordinates = [number, number]; // [latitude, longitude]
type Props = { value: Coordinates | null; onChange: (value: Coordinates) => void };

declare global {
  interface Window {
    ymaps3?: any;
  }
}

let yandexApiPromise: Promise<any> | null = null;

function loadYandexMaps(apiKey: string): Promise<any> {
  if (typeof window === "undefined") return Promise.reject(new Error("Maps are only available in a browser."));
  if (window.ymaps3) return window.ymaps3.ready.then(() => window.ymaps3);
  if (!yandexApiPromise) {
    yandexApiPromise = new Promise((resolve, reject) => {
      const existing = document.querySelector<HTMLScriptElement>('script[data-yandex-maps="true"]');
      const script = existing || document.createElement("script");
      const fail = () => reject(new Error("Yandex Maps could not be loaded. Check the API key and allowed website domains."));
      script.addEventListener("error", fail, { once: true });
      if (!existing) {
        script.src = `https://api-maps.yandex.ru/v3/?apikey=${encodeURIComponent(apiKey)}&lang=en_US`;
        script.async = true;
        script.dataset.yandexMaps = "true";
        document.head.appendChild(script);
      }
      script.addEventListener("load", async () => {
        try {
          if (!window.ymaps3) throw new Error("Yandex Maps API did not initialize.");
          await window.ymaps3.ready;
          resolve(window.ymaps3);
        } catch (error) { reject(error); }
      }, { once: true });
      if (window.ymaps3) window.ymaps3.ready.then(() => resolve(window.ymaps3)).catch(reject);
    }).catch(error => {
      yandexApiPromise = null;
      throw error;
    });
  }
  return yandexApiPromise;
}

export default function LocationPicker({ value, onChange }: Props) {
  const mapElement = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const onChangeRef = useRef(onChange);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState("");
  const [mapError, setMapError] = useState("");
  const apiKey = process.env.NEXT_PUBLIC_YANDEX_MAPS_API_KEY;

  useEffect(() => { onChangeRef.current = onChange; }, [onChange]);

  useEffect(() => {
    if (!apiKey || !mapElement.current) return;
    let cancelled = false;
    let map: any;

    loadYandexMaps(apiKey).then((ymaps3) => {
      if (cancelled || !mapElement.current) return;
      const { YMap, YMapDefaultSchemeLayer, YMapDefaultFeaturesLayer, YMapListener, YMapMarker } = ymaps3;
      const initial = value
        ? [value[1], value[0]]
        : [32.5825, 0.3476]; // Kampala, Uganda
      map = new YMap(mapElement.current, {
        location: { center: initial, zoom: value ? 15 : 6 }
      });
      map.addChild(new YMapDefaultSchemeLayer());
      map.addChild(new YMapDefaultFeaturesLayer({ zIndex: 1800 }));

      const listener = new YMapListener({
        layer: "any",
        onClick: (_object: unknown, event: { coordinates?: [number, number] }) => {
          if (event?.coordinates) {
            const [longitude, latitude] = event.coordinates;
            onChangeRef.current([latitude, longitude]);
          }
        }
      });
      map.addChild(listener);
      mapRef.current = map;

      if (value) {
        const markerElement = document.createElement("div");
        markerElement.className = "brightnest-map-pin";
        markerElement.innerHTML = '<span style="display:block;width:22px;height:22px;border:4px solid white;border-radius:50% 50% 50% 0;background:#176b55;transform:rotate(-45deg);box-shadow:0 2px 8px #0005"></span>';
        const marker = new YMapMarker({ coordinates: [value[1], value[0]], draggable: true, mapFollowsOnDrag: true }, markerElement);
        markerRef.current = marker;
        map.addChild(marker);
        marker.update({ onDragEnd: (coordinates: [number, number]) => onChangeRef.current([coordinates[1], coordinates[0]]) });
      }
      setMapError("");
    }).catch((err) => {
      if (!cancelled) setMapError(err instanceof Error ? err.message : "Unable to load Yandex Maps.");
    });

    return () => {
      cancelled = true;
      map?.destroy?.();
      mapRef.current = null;
      markerRef.current = null;
    };
    // Map is initialized once; marker updates are handled separately below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiKey]);

  useEffect(() => {
    const map = mapRef.current;
    const marker = markerRef.current;
    if (!map || !window.ymaps3) return;
    if (value) {
      const coordinates = [value[1], value[0]];
      if (marker) marker.update({ coordinates });
      else {
        const markerElement = document.createElement("div");
        markerElement.innerHTML = '<span style="display:block;width:22px;height:22px;border:4px solid white;border-radius:50% 50% 50% 0;background:#176b55;transform:rotate(-45deg);box-shadow:0 2px 8px #0005"></span>';
        const nextMarker = new window.ymaps3.YMapMarker({ coordinates, draggable: true, mapFollowsOnDrag: true }, markerElement);
        nextMarker.update({ onDragEnd: (coords: [number, number]) => onChangeRef.current([coords[1], coords[0]]) });
        map.addChild(nextMarker);
        markerRef.current = nextMarker;
      }
      map.update({ location: { center: coordinates, zoom: 15, duration: 300 } });
    } else if (marker) {
      map.removeChild(marker);
      markerRef.current = null;
    }
  }, [value]);

  function useMyLocation() {
    setError("");
    if (!(("geolocation" in navigator))) {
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
      <span className="inline-flex items-center gap-2 text-xs text-[#68766f]"><MapPin size={14}/> Select your service address on Yandex Maps</span>
      <button type="button" onClick={useMyLocation} disabled={locating} className="inline-flex items-center gap-2 rounded-full bg-[#176b55] px-4 py-2.5 text-xs font-bold text-white disabled:opacity-60"><LocateFixed size={15}/>{locating ? "Finding you…" : "Use my location"}</button>
    </div>
    {!apiKey ? <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
      <strong>Yandex Maps needs an API key.</strong>
      <p className="mt-1">Add NEXT_PUBLIC_YANDEX_MAPS_API_KEY in Vercel Environment Variables, then redeploy to enable the interactive map.</p>
    </div> : <div ref={mapElement} className="h-[300px] w-full overflow-hidden rounded-2xl border border-[#dfe7dc]" aria-label="Yandex map location picker" />}
    {mapError && <p role="alert" className="mt-2 text-xs text-red-600">{mapError}</p>}
    {error && <p role="alert" className="mt-2 text-xs text-red-600">{error}</p>}
    <p className="mt-2 text-[10px] leading-4 text-[#89958d]">Powered by Yandex Maps. Your location is only shared when you choose to use it or select a point.</p>
  </div>;
}
