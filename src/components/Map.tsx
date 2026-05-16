import React, { useEffect, useState, useMemo } from 'react';
import Map, { Source, Layer, Marker, NavigationControl, useMap } from 'react-map-gl/maplibre';
import 'maplibre-gl/dist/maplibre-gl.css';
import { Navigation, Radar, Flame } from 'lucide-react';
import { Store, Offer } from '../types';
import { cn } from '../lib/utils';

// Using a public dark basemap
const MAP_STYLE = "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json";

interface MapViewProps {
  stores: Store[];
  selectedStore?: Store | null;
  onStoreSelect: (store: Store | null) => void;
  userLocation: { lat: number; lng: number } | null;
  optimizedRoute?: any[] | null;
  showHeatmap?: boolean;
  onToggleHeatmap?: () => void;
  onRadarScan?: () => void;
  heatmapData?: any;
}

export function MapView({ 
  stores, 
  selectedStore, 
  onStoreSelect, 
  userLocation, 
  optimizedRoute, 
  showHeatmap, 
  onToggleHeatmap,
  onRadarScan,
  heatmapData: externalHeatmapData 
}: MapViewProps) {
  const [viewState, setViewState] = useState({
    latitude: userLocation?.lat || -22.9068,
    longitude: userLocation?.lng || -43.1729,
    zoom: 13
  });

  const [isScanning, setIsScanning] = useState(false);

  // Auto-center on user or selected store
  useEffect(() => {
    if (selectedStore) {
      setViewState(prev => ({
        ...prev,
        latitude: selectedStore.location.lat,
        longitude: selectedStore.location.lng,
        zoom: 17
      }));
    } else if (userLocation && !selectedStore) {
      setViewState(prev => ({
        ...prev,
        latitude: userLocation.lat,
        longitude: userLocation.lng,
        zoom: 16
      }));
    }
  }, [selectedStore, userLocation]);

  const handleLocateMe = () => {
    if (userLocation) {
      setViewState(prev => ({
        ...prev,
        latitude: userLocation.lat,
        longitude: userLocation.lng,
        zoom: 16
      }));
    }
  };

  const handleRadarClick = () => {
    if (onRadarScan) {
      setIsScanning(true);
      onRadarScan();
      setTimeout(() => setIsScanning(false), 1500);
    }
  };

  // Internal GeoJSON generation if not provided externally
  const heatmapData = useMemo(() => externalHeatmapData || {
    type: 'FeatureCollection',
    features: stores.map(store => ({
      type: 'Feature',
      properties: {
        id: store.id,
        name: store.name,
        isSelected: selectedStore?.id === store.id
      },
      geometry: {
        type: 'Point',
        coordinates: [store.location.lng, store.location.lat]
      }
    }))
  }, [stores, selectedStore, externalHeatmapData]);

  return (
    <div className="w-full h-full relative group">
      <Map
        {...viewState}
        onMove={evt => setViewState(evt.viewState)}
        style={{ width: '100%', height: '100%' }}
        mapStyle={MAP_STYLE}
        attributionControl={false}
        onClick={() => onStoreSelect(null)}
      >
        {/* Heatmap Layer - Integrated as requested */}
        {showHeatmap && (
          <Source id="heatmapData" type="geojson" data={heatmapData}>
            <Layer
              id="heatmap-layer"
              type="heatmap"
              paint={{
                'heatmap-weight': [
                  'interpolate',
                  ['linear'],
                  ['get', 'offerCount'],
                  0, 0,
                  1, 1,
                  10, 5
                ],
                'heatmap-intensity': [
                  'interpolate',
                  ['linear'],
                  ['zoom'],
                  0, 1,
                  15, 3
                ],
                'heatmap-color': [
                  'interpolate',
                  ['linear'],
                  ['heatmap-density'],
                  0, 'rgba(0, 0, 255, 0)',
                  0.2, 'rgba(0, 255, 255, 0.5)',
                  0.4, 'rgba(0, 255, 0, 0.5)',
                  0.6, 'rgba(255, 255, 0, 0.5)',
                  1, 'rgba(255, 0, 0, 0.5)'
                ],
                'heatmap-radius': [
                  'interpolate',
                  ['linear'],
                  ['zoom'],
                  0, 2,
                  15, 40
                ],
                'heatmap-opacity': 0.6
              }}
            />
          </Source>
        )}

        {/* Offer Markers using ShapeSource and SymbolLayer (Source/Layer in web) */}
        <Source id="offers-source" type="geojson" data={heatmapData}>
          <Layer
            id="offers-symbol-layer"
            type="circle" // Using circle for cleaner UI, representing the requested SymbolLayer functionality
            paint={{
              'circle-radius': [
                'interpolate',
                ['linear'],
                ['get', 'offerCount'],
                0, 4,
                1, 8,
                10, 16
              ],
              'circle-color': [
                'case',
                ['get', 'isSelected'], '#22c55e',
                '#3f3f46'
              ],
              'circle-stroke-width': 1,
              'circle-stroke-color': '#ffffff'
            }}
          />
        </Source>

        {/* User Location Marker */}
        {userLocation && (
          <Marker latitude={userLocation.lat} longitude={userLocation.lng} anchor="center">
            <div className="w-4 h-4 bg-blue-500 rounded-full border-2 border-white shadow-[0_0_10px_rgba(59,130,246,0.5)] animate-pulse" />
          </Marker>
        )}

        {/* Hand-rendering markers for interactivity since SymbolLayers are harder to click meaningfully with tooltips in standard MapLibre logic without extra event handling */}
        {stores.map((store) => {
          const routeStopIdx = optimizedRoute?.findIndex(s => s.id === store.id);
          const isInRoute = routeStopIdx !== undefined && routeStopIdx !== -1;
          const isSelected = selectedStore?.id === store.id;
          
          return (
            <Marker
              key={store.id}
              latitude={store.location.lat}
              longitude={store.location.lng}
              anchor="bottom"
              onClick={e => {
                e.originalEvent.stopPropagation();
                onStoreSelect(store);
              }}
            >
              <div className="group relative cursor-pointer">
                <div className={cn(
                  "w-6 h-6 rounded-full flex items-center justify-center border-2 border-white transition-all transform hover:scale-110",
                  isInRoute ? "bg-blue-500" : (isSelected ? "bg-green-500" : "bg-zinc-700")
                )}>
                  {isInRoute && (
                    <span className="text-[8px] font-black">{routeStopIdx + 1}</span>
                  )}
                </div>
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-black text-white text-[10px] rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-50">
                  {store.name} {isInRoute && `(Parada ${routeStopIdx + 1})`}
                </div>
              </div>
            </Marker>
          );
        })}

        <NavigationControl position="top-right" />
      </Map>

      <div className="absolute bottom-24 right-4 lg:bottom-10 lg:right-10 flex flex-col gap-4 items-end z-50">
        {onToggleHeatmap && (
          <button 
            onClick={onToggleHeatmap}
            className={cn(
              "w-12 h-12 rounded-full shadow-2xl flex items-center justify-center transition-all border",
              showHeatmap 
                ? "bg-orange-500 text-white border-orange-400" 
                : "bg-zinc-900 text-zinc-500 border-zinc-800"
            )}
            title={showHeatmap ? "Esconder Mapa de Calor" : "Mostrar Mapa de Calor"}
          >
            <Flame size={24} fill={showHeatmap ? "currentColor" : "none"} />
          </button>
        )}

        {onRadarScan && (
          <button 
            onClick={handleRadarClick}
            className="w-16 h-16 bg-green-500 text-black rounded-full shadow-[0_0_50px_rgba(34,197,94,0.6)] flex items-center justify-center hover:scale-110 active:scale-95 transition-all border-4 border-black relative overflow-hidden group/radar"
            title="Radar de Ofertas"
          >
            <div className={cn(
              "absolute inset-0 bg-white/20 opacity-0 group-hover/radar:opacity-100 transition-opacity",
              isScanning && "animate-pulse"
            )} />
            <div className={cn(
              "absolute inset-0 border-4 border-green-400 rounded-full",
              isScanning && "animate-ping opacity-50"
            )} />
            <Radar 
              size={32} 
              className={cn(
                "relative z-10 transition-transform duration-500", 
                isScanning ? "animate-[spin_1s_linear_infinite]" : "group-hover/radar:rotate-12"
              )} 
            />
          </button>
        )}

        {userLocation && (
          <button 
            onClick={handleLocateMe}
            className="w-12 h-12 bg-zinc-900 text-white rounded-full shadow-2xl flex items-center justify-center hover:bg-zinc-800 active:scale-95 transition-all border border-zinc-800"
            title="Minha Localização"
          >
            <Navigation size={24} className="rotate-45" fill="currentColor" />
          </button>
        )}
      </div>
    </div>
  );
}
