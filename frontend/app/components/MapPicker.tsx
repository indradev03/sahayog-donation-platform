"use client";

import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useState, useEffect } from "react";
import { Navigation } from "lucide-react";

// Fix Leaflet marker icons in Next.js
const markerIcon = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

interface MapPickerProps {
  onLocationSelect?: (location: {
    latitude: number;
    longitude: number;
    address?: string;
  }) => void;
}

function MapController({
  center,
  zoom
}: {
  center: [number, number];
  zoom: number
}) {
  const map = useMap();

  useEffect(() => {
    if (map) {
      map.whenReady(() => {
        map.setView(center, zoom);
      });
    }
  }, [center, zoom, map]);

  return null;
}

function LocationMarker({
  position,
  onLocationSelect,
}: {
  position: [number, number] | null;
  onLocationSelect?: (location: {
    latitude: number;
    longitude: number;
  }) => void;
}) {
  useMapEvents({
    click(e) {
      const { lat, lng } = e.latlng;

      onLocationSelect?.({
        latitude: lat,
        longitude: lng,
      });
    },
  });

  return position ? (
    <Marker position={position} icon={markerIcon} />
  ) : null;
}

export default function MapPicker({
  onLocationSelect,
}: MapPickerProps) {
  const [isMounted, setIsMounted] = useState(false);
  const [position, setPosition] = useState<[number, number] | null>(null);
  const [mapCenter, setMapCenter] = useState<[number, number]>([27.7172, 85.324]);
  const [mapZoom, setMapZoom] = useState(13);
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const handleGetCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      return;
    }

    setIsLoadingLocation(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        
        setPosition([latitude, longitude]);
        setMapCenter([latitude, longitude]);
        setMapZoom(16);
        
        // Get address from coordinates
        try {
          const response = await fetch(
            `/api/geocoding?type=reverse&lat=${latitude}&lon=${longitude}`
          );
          
          if (response.ok) {
            const data = await response.json();
            
            // Use formatted_address if available, otherwise display_name
            const address = data.formatted_address || data.display_name;
            
            if (address) {
              console.log('Address found:', address);
              console.log('Full address data:', data);
              onLocationSelect?.({
                latitude,
                longitude,
                address: address,
              });
              setIsLoadingLocation(false);
              return;
            } else {
              console.log('No address in response:', data);
            }
          } else {
            console.log('API response not OK:', response.status);
          }
        } catch (error) {
          console.error("Reverse geocoding error:", error);
        }
        
        // If geocoding fails, try alternative API or use coordinates
        console.log('Using coordinates as fallback');
        onLocationSelect?.({
          latitude,
          longitude,
        });
        
        setIsLoadingLocation(false);
      },
      (error) => {
        console.error("Geolocation error:", error);
        alert("Unable to retrieve your location. Please enable location services.");
        setIsLoadingLocation(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  };

  if (!isMounted) {
    return (
      <div
        style={{
          height: "450px",
          width: "100%",
          borderRadius: "16px",
          backgroundColor: "var(--background-color-gray-100)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <p className="text-gray-500">Loading map...</p>
      </div>
    );
  }

  return (
    <div className="relative">
      {/* My Location Button */}
      <div className="absolute top-4 right-4 z-[1000]">
        <button
          onClick={handleGetCurrentLocation}
          disabled={isLoadingLocation}
          className="px-4 py-2 bg-emerald-700 text-white rounded-lg hover:bg-emerald-800 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center gap-2 text-xs font-medium shadow-lg"
        >
          {isLoadingLocation ? (
            <>
              <div className="theme-fixed w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Locating...
            </>
          ) : (
            <>
              <Navigation size={16} />
              Use My Location
            </>
          )}
        </button>
      </div>

      {/* Map */}
      <MapContainer
        center={mapCenter}
        zoom={mapZoom}
        style={{
          height: "450px",
          width: "100%",
          borderRadius: "16px",
        }}
      >
        <MapController center={mapCenter} zoom={mapZoom} />
        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <LocationMarker 
          position={position}
          onLocationSelect={(location) => {
            setPosition([location.latitude, location.longitude]);
            onLocationSelect?.(location);
          }}
        />
      </MapContainer>
    </div>
  );
}
