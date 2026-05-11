import { MapContainer, TileLayer, useMapEvents } from 'react-leaflet';
import { useRef } from 'react';
import type { Map as LeafletMap } from 'leaflet';
import type { GeoJsonFeatureCollection } from '@/types/api';
import { VetLayer } from './VetMarker';
import { PetLayer } from './PetMarker';

interface MapViewProps {
  geoJson: GeoJsonFeatureCollection | undefined;
  isSelecting: boolean;
  onMapClick: (lat: number, lng: number) => void;
  showVets: boolean;
  showPets: boolean;
  filterTypes: string[];
  flyToCoords?: [number, number] | null;
  mapRef?: React.MutableRefObject<LeafletMap | null>;
}

function ClickHandler({
  isSelecting,
  onMapClick,
}: {
  isSelecting: boolean;
  onMapClick: (lat: number, lng: number) => void;
}) {
  useMapEvents({
    click(e) {
      if (isSelecting) {
        onMapClick(e.latlng.lat, e.latlng.lng);
      }
    },
  });
  return null;
}

function MapRefSetter({ mapRef }: { mapRef: React.MutableRefObject<LeafletMap | null> }) {
  const map = useMapEvents({});
  mapRef.current = map;
  return null;
}

export function MapView({
  geoJson,
  isSelecting,
  onMapClick,
  showVets,
  showPets,
  filterTypes,
  mapRef,
}: MapViewProps) {
  const internalRef = useRef<LeafletMap | null>(null);
  const ref = mapRef ?? internalRef;

  const vetFeatures: GeoJsonFeatureCollection = {
    type: 'FeatureCollection',
    features: (geoJson?.features ?? []).filter((f) => f.properties['featureType'] === 'vet'),
  };

  const petFeatures: GeoJsonFeatureCollection = {
    type: 'FeatureCollection',
    features: (geoJson?.features ?? []).filter(
      (f) =>
        f.properties['featureType'] === 'pet' &&
        (filterTypes.length === 0 || filterTypes.includes(f.properties['type'] as string)),
    ),
  };

  return (
    <MapContainer
      center={[-33.45, -70.67]}
      zoom={12}
      style={{ height: '100%', width: '100%' }}
      className={isSelecting ? 'cursor-crosshair' : ''}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://www.hotosm.org">Humanitarian OpenStreetMap Team</a>'
      />
      <MapRefSetter mapRef={ref} />
      <ClickHandler isSelecting={isSelecting} onMapClick={onMapClick} />
      {showVets && <VetLayer data={vetFeatures} />}
      {showPets && <PetLayer data={petFeatures} />}
    </MapContainer>
  );
}
