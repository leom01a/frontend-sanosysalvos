import { useMemo, useRef, useState } from 'react';
import type { Map as LeafletMap } from 'leaflet';
import { AppHeader } from '@/components/Layout/AppHeader';
import { MapView } from './components/MapView';
import { SidePanel } from './components/SidePanel';
import { ReportLostFab } from './components/ReportLostFab';
import { ReportLostModal } from './components/ReportLostModal';
import { useDashboard } from './hooks/useDashboard';
import { useLostPets } from './hooks/useLostPets';
import { useAllVets } from './hooks/useAllVets';
import { useReportMode } from './hooks/useReportMode';
import type { GeoJsonFeatureCollection } from '@/types/api';
import { AlertCircle, RefreshCw } from 'lucide-react';

const ALL_TYPES = ['DOG', 'CAT', 'OTHER'];

export function MapPage() {
  const mapRef = useRef<LeafletMap | null>(null);
  const [showVets, setShowVets] = useState(true);
  const [showPets, setShowPets] = useState(true);
  const [filterTypes, setFilterTypes] = useState<string[]>([]);

  const { data: geoJson, isLoading, isError, refetch } = useDashboard();
  const { data: lostPetsGeoJson, isFetching: isSearchingLost, refetch: fetchLostPets } = useLostPets();
  const { data: allVetsGeoJson, isFetching: isSearchingVets, refetch: fetchAllVets } = useAllVets();
  const { isSelecting, isReporting, coords, startSelecting, cancelSelecting, selectCoords, closeModal } =
    useReportMode();

  const displayGeoJson = useMemo((): GeoJsonFeatureCollection => {
    const vetFeatures = allVetsGeoJson
      ? allVetsGeoJson.features
      : (geoJson?.features ?? []).filter((f) => f.properties['featureType'] === 'vet');
    const petFeatures = lostPetsGeoJson
      ? lostPetsGeoJson.features
      : (geoJson?.features ?? []).filter((f) => f.properties['featureType'] === 'pet');
    return {
      type: 'FeatureCollection',
      features: [...vetFeatures, ...petFeatures],
    };
  }, [geoJson, lostPetsGeoJson, allVetsGeoJson]);

  const handleToggleType = (type: string) => {
    setFilterTypes((prev) => {
      if (prev.length === 0) {
        return ALL_TYPES.filter((t) => t !== type);
      }
      if (prev.includes(type)) {
        const next = prev.filter((t) => t !== type);
        return next.length === ALL_TYPES.length ? [] : next;
      }
      const next = [...prev, type];
      return next.length === ALL_TYPES.length ? [] : next;
    });
  };

  return (
    <div className="flex h-screen flex-col overflow-hidden">
      <AppHeader />

      {isError && (
        <div className="flex items-center justify-between bg-red-50 px-4 py-2 text-sm font-semibold text-red-700">
          <span className="flex items-center gap-2">
            <AlertCircle size={15} /> Error al cargar el mapa. Verifica tu conexión.
          </span>
          <button
            onClick={() => void refetch()}
            className="flex items-center gap-1 underline hover:no-underline"
          >
            <RefreshCw size={13} /> Reintentar
          </button>
        </div>
      )}

      <div className="relative flex flex-1 overflow-hidden">
        <SidePanel
          geoJson={displayGeoJson}
          showVets={showVets}
          showPets={showPets}
          filterTypes={filterTypes}
          onToggleVets={() => setShowVets((v) => !v)}
          onTogglePets={() => setShowPets((v) => !v)}
          onToggleType={handleToggleType}
          mapRef={mapRef}
        />

        <div className="relative flex-1">
          {isLoading && (
            <div className="absolute inset-0 z-[999] flex items-center justify-center bg-crema-50/70">
              <div className="flex flex-col items-center gap-2">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-terracota-500 border-t-transparent" />
                <p className="text-sm font-semibold text-carbon">Cargando mapa...</p>
              </div>
            </div>
          )}

          <MapView
            geoJson={displayGeoJson}
            isSelecting={isSelecting}
            onMapClick={selectCoords}
            showVets={showVets}
            showPets={showPets}
            filterTypes={filterTypes}
            mapRef={mapRef}
          />

          <ReportLostFab
            isSelecting={isSelecting}
            onStart={startSelecting}
            onCancel={cancelSelecting}
            onSearchLost={() => void fetchLostPets()}
            isSearchingLost={isSearchingLost}
            onSearchVets={() => void fetchAllVets()}
            isSearchingVets={isSearchingVets}
          />
        </div>
      </div>

      {isReporting && coords && (
        <ReportLostModal lat={coords.lat} lng={coords.lng} onClose={closeModal} />
      )}
    </div>
  );
}
