'use client';

import { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';

export interface GovernorateMapProps {
  /**
   * Governorate ISO code (e.g., 'JO-AM', 'JO-IR')
   */
  governorateCode: string;
  /**
   * Path to the map style JSON
   * @default '/mapstyles/carto/style-light.json'
   */
  mapStylePath?: string;
  /**
   * Fill color for the districts
   * @default '#F8F8F8'
   */
  fillColor?: string;
  /**
   * Fill opacity
   * @default 0.8
   */
  fillOpacity?: number;
  /**
   * Border color
   * @default '#000000'
   */
  borderColor?: string;
  /**
   * Height of the map container
   * @default '500px'
   */
  height?: string;
  /**
   * Width of the map container
   * @default '100%'
   */
  width?: string;
  /**
   * Show navigation controls
   * @default false
   */
  showNavigation?: boolean;
  /**
   * Enable border lines
   * @default true
   */
  showBorders?: boolean;
  /**
   * Enable hover effect
   * @default true
   */
  enableHover?: boolean;
  /**
   * Language for labels
   * @default 'en'
   */
  language?: 'en' | 'ar';
  /**
   * Enable dark theme
   * @default false
   */
  isDark?: boolean;
  /**
   * Custom class name for the container
   */
  className?: string;
  /**
   * Callback when map is ready
   */
  onMapReady?: () => void;
}

export function GovernorateMap({
  governorateCode,
  mapStylePath = '/mapstyles/carto/style-light.json',
  fillColor = '#F8F8F8',
  fillOpacity = 0.8,
  borderColor = '#000000',
  height = '500px',
  width = '100%',
  showNavigation = false,
  showBorders = true,
  enableHover = false,
  language = 'en',
  isDark = false,
  className = '',
  onMapReady,
}: GovernorateMapProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const mapInitialized = useRef(false);
  const [mapReady, setMapReady] = useState(false);

  // Theme colors
  const theme = {
    background: isDark ? '#1F2937' : '#F1F5F9',
    fill: fillColor,
    borderColor: isDark ? '#1F2937' : borderColor,
    shadowColor: isDark ? '#000000' : '#000000',
  };

  useEffect(() => {
    // Prevent double initialization in development strict mode
    if (mapInitialized.current) return;
    if (!mapContainer.current) return;
    if (!governorateCode) return;

    mapInitialized.current = true;
    const container = mapContainer.current;

    // Enable RTL text support for Arabic (loads from CDN)
    if (maplibregl.getRTLTextPluginStatus() === 'unavailable') {
      maplibregl.setRTLTextPlugin(
        'https://unpkg.com/@mapbox/mapbox-gl-rtl-text@0.2.3/mapbox-gl-rtl-text.min.js',
        true // lazy load
      );
    }

    const map = new maplibregl.Map({
      container: container,
      style: mapStylePath,
      center: [36.0, 31.0], // Will be adjusted to fit bounds
      zoom: 8,
    });

    mapRef.current = map;

    if (showNavigation) {
      map.addControl(new maplibregl.NavigationControl(), 'top-right');
    }

    map.on('load', async () => {
      if (!mapRef.current) return;

      try {
        // Load governorate GeoJSON (districts)
        const geoJsonPath = `/data/${governorateCode}.json`;
        const response = await fetch(geoJsonPath);
        const geojson = await response.json();

        // Calculate bounds from all districts
        const bounds = new maplibregl.LngLatBounds();
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        geojson.features.forEach((feature: any) => {
          if (feature.geometry?.coordinates) {
            const coords = feature.geometry.coordinates[0];
            coords.forEach((coord: number[]) => {
              if (
                coord &&
                coord.length >= 2 &&
                coord[0] !== undefined &&
                coord[1] !== undefined
              ) {
                bounds.extend([coord[0], coord[1]]);
              }
            });
          }
        });

        // Fit map to governorate bounds
        mapRef.current.fitBounds(bounds, {
          padding: 50,
          maxZoom: 12,
        });

        // ---- Create mask to hide everything except governorate ----
        // Create an inverted mask: world polygon with governorate cut out
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const maskFeatures = geojson.features.map((feature: any) => {
          return {
            type: 'Feature',
            geometry: {
              type: 'Polygon',
              coordinates: [
                // Outer ring (world bounds)
                [
                  [-180, -90],
                  [180, -90],
                  [180, 90],
                  [-180, 90],
                  [-180, -90],
                ],
                // Inner ring (district - this creates a hole)
                ...(feature.geometry.coordinates[0] ||
                  feature.geometry.coordinates),
              ],
            },
          };
        });

        // Add mask layer to hide everything except governorate
        mapRef.current.addSource('governorate-mask', {
          type: 'geojson',
          data: {
            type: 'FeatureCollection',
            features: maskFeatures,
          },
        });

        mapRef.current.addLayer({
          id: 'governorate-mask-layer',
          type: 'fill',
          source: 'governorate-mask',
          paint: {
            'fill-color': theme.background,
            'fill-opacity': 0.7,
          },
        });

        // Wait for the layer to be rendered before showing the map
        mapRef.current.once('idle', () => {
          // Show map canvas now that mask is ready
          if (mapRef.current) {
            const canvas = mapRef.current.getCanvas();
            if (canvas) {
              canvas.classList.add('map-ready');
            }
          }
          setMapReady(true);
          onMapReady?.();
        });

        // ---- Districts fill with shadow effect ----
        mapRef.current.addSource('governorate-districts', {
          type: 'geojson',
          data: geojson,
        });

        // Multi-layer shadow for smooth transition
        mapRef.current.addLayer({
          id: 'governorate-shadow-1',
          type: 'fill',
          source: 'governorate-districts',
          paint: {
            'fill-color': theme.shadowColor,
            'fill-opacity': isDark ? 0.2 : 0.03,
            'fill-translate': [5.5, 5.5],
            'fill-translate-anchor': 'viewport',
          },
        });

        mapRef.current.addLayer({
          id: 'governorate-shadow-2',
          type: 'fill',
          source: 'governorate-districts',
          paint: {
            'fill-color': theme.shadowColor,
            'fill-opacity': isDark ? 0.15 : 0.02,
            'fill-translate': [2.75, 2.75],
            'fill-translate-anchor': 'viewport',
          },
        });

        // Main districts fill layer
        mapRef.current.addLayer({
          id: 'governorate-fill',
          type: 'fill',
          source: 'governorate-districts',
          paint: {
            'fill-color': theme.fill,
            'fill-opacity': fillOpacity,
          },
        });

        // ---- District labels ----
        // Use "اسم اللواء" for Arabic, "District Name" for English
        const labelField = language === 'ar' ? 'اسم اللواء' : 'District Name';

        // Use appropriate fonts based on language
        const textFont =
          language === 'ar' ? ['GE SS Two Medium'] : ['Gotham Book'];

        mapRef.current.addLayer({
          id: 'governorate-labels',
          type: 'symbol',
          source: 'governorate-districts',
          layout: {
            'text-field': ['get', labelField],
            'text-font': textFont,
            'text-size': 12,
            'text-anchor': 'center',
            'text-justify': 'center',
            'text-offset': [0, 0],
          },
          paint: {
            'text-color': isDark ? '#F9FAFB' : '#1f2937',
            'text-halo-color': isDark ? '#1F2937' : '#ffffff',
            'text-halo-width': 2,
            'text-halo-blur': 1,
          },
        });

        // ---- Border lines ----
        if (showBorders) {
          // Convert all polygons to LineString features for borders
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const borderFeatures = geojson.features.map((feature: any) => {
            const coords =
              feature.geometry.coordinates[0] || feature.geometry.coordinates;
            return {
              type: 'Feature',
              geometry: {
                type: 'LineString',
                coordinates: coords,
              },
              properties: feature.properties,
            };
          });

          mapRef.current.addSource('governorate-outline', {
            type: 'geojson',
            data: {
              type: 'FeatureCollection',
              features: borderFeatures,
            },
          });

          mapRef.current.addLayer({
            id: 'governorate-outline',
            type: 'line',
            source: 'governorate-outline',
            paint: {
              'line-color': theme.borderColor,
              'line-width': 0.5,
            },
          });
        }

        // ---- Hover effect ----
        if (enableHover) {
          if (!mapRef.current) return;

          mapRef.current.addSource('hover-district', {
            type: 'geojson',
            data: { type: 'FeatureCollection', features: [] },
          });

          mapRef.current.on('mousemove', 'governorate-fill', (e) => {
            if (e.features && e.features.length > 0 && mapRef.current) {
              const polygon = e.features[0];
              if (!polygon) return;

              const hoverSource = mapRef.current.getSource(
                'hover-district'
              ) as maplibregl.GeoJSONSource;
              if (hoverSource && 'setData' in hoverSource) {
                hoverSource.setData({
                  type: 'FeatureCollection',
                  features: [polygon],
                });
              }
            }
          });

          mapRef.current.on('mouseleave', 'governorate-fill', () => {
            if (mapRef.current) {
              const hoverSource = mapRef.current.getSource(
                'hover-district'
              ) as maplibregl.GeoJSONSource;

              if (hoverSource && 'setData' in hoverSource) {
                hoverSource.setData({
                  type: 'FeatureCollection',
                  features: [],
                });
              }
            }
          });
        }
      } catch (error) {
        console.error('Error loading governorate map:', error);
        setMapReady(true); // Show map even if there's an error
      }
    });

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
      mapInitialized.current = false;
      setMapReady(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [governorateCode]);

  return (
    <>
      <style>{`
        .map-loader {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          background: ${
            isDark
              ? 'linear-gradient(270deg, #1F2937 0%, #111827 100%)'
              : 'linear-gradient(270deg, #F8FAFC 0%, #F1F5F9 100%)'
          };
          z-index: 1000;
          transition: opacity 0.3s ease-in-out;
        }

        .map-loader-content {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 16px;
        }

        .map-spinner {
          width: 48px;
          height: 48px;
          border: 4px solid ${isDark ? '#374151' : '#E2E8F0'};
          border-top-color: ${isDark ? '#60A5FA' : '#3B82F6'};
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        .map-loader-text {
          color: ${isDark ? '#9CA3AF' : '#64748B'};
          font-size: 14px;
          font-weight: 500;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Noto Sans', 'Noto Sans Arabic', sans-serif;
        }

        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }

        /* Hide map canvas until mask is ready */
        :global(.maplibregl-canvas) {
          visibility: hidden;
        }

        :global(.maplibregl-canvas.map-ready) {
          visibility: visible;
        }
      `}</style>
      <div style={{ position: 'relative', height, width }}>
        {/* Loading overlay */}
        {!mapReady && (
          <div className="map-loader">
            <div className="map-loader-content">
              <div className="map-spinner" />
              <div
                className="map-loader-text"
                dir={language === 'ar' ? 'rtl' : 'ltr'}
              >
                {language === 'ar' ? 'جاري تحميل الخريطة...' : 'Loading map...'}
              </div>
            </div>
          </div>
        )}

        {/* Map container */}
        <div
          ref={mapContainer}
          className={className}
          style={{
            height,
            width,
            visibility: mapReady ? 'visible' : 'hidden',
            opacity: mapReady ? 1 : 0,
            transition: 'opacity 0.5s ease-in-out',
            backgroundColor: theme.background,
          }}
        />
      </div>
    </>
  );
}
