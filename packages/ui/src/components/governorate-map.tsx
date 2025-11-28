'use client';

import { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';

// Note: GeoJSON simplification is now done server-side via API route
// This provides better performance through server-side processing, compression, and caching
// See /api/governorates/[code]/route.ts for the simplification implementation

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
   * Simplification level: 'none' | 'low' | 'medium' | 'high'
   * - 'none': No simplification (original precision, may cause memory issues)
   * - 'low': Minimal simplification (~10m tolerance) - best quality, higher memory
   * - 'medium': Moderate simplification (~50m tolerance) - balanced (default)
   * - 'high': Aggressive simplification (~100m tolerance) - best performance, some detail loss
   * @default 'medium'
   */
  simplificationLevel?: 'none' | 'low' | 'medium' | 'high';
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
  fillOpacity = 1,
  borderColor = '#000000',
  height = '500px',
  width = '100%',
  showNavigation = false,
  showBorders = true,
  enableHover = false,
  language = 'en',
  isDark = false,
  className = '',
  simplificationLevel = 'medium',
  onMapReady,
}: GovernorateMapProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const mapInitialized = useRef(false);
  const [mapReady, setMapReady] = useState(false);

  // Theme colors
  const theme = {
    background: isDark ? '#021a34' : '#F1F5F9',
    fill: isDark ? '#0077B60D' : fillColor,
    borderColor: isDark ? '#00bfff' : borderColor,
    shadowColor: isDark ? '#00bfff' : '#000000',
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
      maxZoom: 11, // Limit maximum zoom to prevent excessive zooming
      minZoom: 7.5, // Also set minimum zoom for better UX
      maxBounds: [
        [31.5, 26.5],
        [43.5, 36.5],
      ],
    });

    mapRef.current = map;

    if (showNavigation) {
      map.addControl(new maplibregl.NavigationControl(), 'top-right');
    }

    map.on('load', async () => {
      if (!mapRef.current) return;

      try {
        // Load governorate GeoJSON (districts) from API with server-side processing
        // API provides: compression, caching, and optional server-side simplification
        const apiPath = `/api/governorates/${governorateCode}?simplify=${simplificationLevel}`;
        const response = await fetch(apiPath);

        if (!response.ok) {
          throw new Error(
            `Failed to load governorate data: ${response.statusText}`
          );
        }

        const geojson = await response.json();

        // GeoJSON is already simplified on the server via API
        // Server-side simplification provides better performance and caching
        console.log(
          `Loaded governorate GeoJSON from API: ${governorateCode} (simplified: ${simplificationLevel})`
        );

        // Optimized bounds calculation - sample coordinates to avoid processing all
        const bounds = new maplibregl.LngLatBounds();
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        geojson.features.forEach((feature: any) => {
          if (feature.geometry?.coordinates) {
            const coords =
              feature.geometry.coordinates[0] || feature.geometry.coordinates;
            if (!Array.isArray(coords) || coords.length === 0) return;

            // Sample coordinates for large arrays to speed up bounds calculation
            const samplingRate =
              coords.length > 10000 ? Math.ceil(coords.length / 5000) : 1;

            for (let i = 0; i < coords.length; i += samplingRate) {
              const coord = coords[i];
              if (
                coord &&
                Array.isArray(coord) &&
                coord.length >= 2 &&
                typeof coord[0] === 'number' &&
                typeof coord[1] === 'number'
              ) {
                bounds.extend([coord[0], coord[1]]);
              }
            }

            // Always include the last coordinate
            const lastCoord = coords[coords.length - 1];
            if (
              lastCoord &&
              Array.isArray(lastCoord) &&
              lastCoord.length >= 2
            ) {
              bounds.extend([lastCoord[0], lastCoord[1]]);
            }
          }
        });

        // Fit map to governorate bounds
        mapRef.current.fitBounds(bounds, {
          padding: 50,
          maxZoom: 11, // Match map's maxZoom to prevent zooming beyond this level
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
            'fill-opacity': 1,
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
        // Add source with simplified GeoJSON (coordinates already reduced)
        // The GeoJSON has been simplified before being added here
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
            'fill-opacity': isDark ? 0.03 : 0.03,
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
            'fill-opacity': isDark ? 0.02 : 0.02,
            'fill-translate': [2.75, 2.75],
            'fill-translate-anchor': 'viewport',
          },
        });

        // Main districts fill layer
        // Enable simplification for better performance with large geometries
        mapRef.current.addLayer({
          id: 'governorate-fill',
          type: 'fill',
          source: 'governorate-districts',
          paint: {
            'fill-color': theme.fill,
            'fill-opacity': fillOpacity,
            'fill-antialias': true,
          },
          // Enable geometry simplification for performance
          layout: {
            'fill-sort-key': 0,
          },
          // MapLibre will automatically simplify based on zoom level
          // Set source with simplified: true (default) and tolerance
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
          // Convert all polygons/multipolygons to LineString features for borders
          // Handle both Polygon and MultiPolygon geometry types
          interface BorderFeature {
            type: 'Feature';
            geometry: {
              type: 'LineString';
              coordinates: number[][];
            };
            properties: Record<string, unknown>;
          }
          const borderFeatures: BorderFeature[] = [];

          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          geojson.features.forEach((feature: any) => {
            if (!feature.geometry?.coordinates) return;

            if (feature.geometry.type === 'Polygon') {
              // Polygon: coordinates is [[ring1], [ring2], ...]
              // First ring is exterior (boundary), others are holes
              const exteriorRing = feature.geometry.coordinates[0];
              if (
                exteriorRing &&
                Array.isArray(exteriorRing) &&
                exteriorRing.length > 0
              ) {
                // Remove z coordinate if present, keep only [lng, lat]
                // Filter out invalid coordinates
                const coords = exteriorRing
                  .map((coord: number[]) => {
                    if (
                      coord &&
                      coord.length >= 2 &&
                      typeof coord[0] === 'number' &&
                      typeof coord[1] === 'number'
                    ) {
                      return [coord[0], coord[1]] as [number, number];
                    }
                    return null;
                  })
                  .filter((coord): coord is [number, number] => coord !== null);

                if (coords.length > 1) {
                  borderFeatures.push({
                    type: 'Feature',
                    geometry: {
                      type: 'LineString',
                      coordinates: coords,
                    },
                    properties: feature.properties || {},
                  });
                }
              }
            } else if (feature.geometry.type === 'MultiPolygon') {
              // MultiPolygon: coordinates is [[[ring1], [ring2]], [[ring3]], ...]
              // Each polygon can have multiple rings (exterior + holes)
              const polygons = feature.geometry.coordinates;
              polygons.forEach((polygon: number[][][]) => {
                // Get exterior ring (first ring of each polygon)
                const exteriorRing = polygon[0];
                if (
                  exteriorRing &&
                  Array.isArray(exteriorRing) &&
                  exteriorRing.length > 0
                ) {
                  // Remove z coordinate if present, keep only [lng, lat]
                  // Filter out invalid coordinates
                  const coords = exteriorRing
                    .map((coord: number[]) => {
                      if (
                        coord &&
                        coord.length >= 2 &&
                        typeof coord[0] === 'number' &&
                        typeof coord[1] === 'number'
                      ) {
                        return [coord[0], coord[1]] as [number, number];
                      }
                      return null;
                    })
                    .filter(
                      (coord): coord is [number, number] => coord !== null
                    );

                  if (coords.length > 1) {
                    borderFeatures.push({
                      type: 'Feature',
                      geometry: {
                        type: 'LineString',
                        coordinates: coords,
                      },
                      properties: feature.properties || {},
                    });
                  }
                }
              });
            }
          });

          // Filter out any invalid features
          const validBorderFeatures = borderFeatures.filter(
            (feature) => feature.geometry.coordinates.length > 1
          );

          if (validBorderFeatures.length > 0) {
            mapRef.current.addSource('governorate-outline', {
              type: 'geojson',
              data: {
                type: 'FeatureCollection',
                features: validBorderFeatures,
              },
            });

            mapRef.current.addLayer({
              id: 'governorate-outline',
              type: 'line',
              source: 'governorate-outline',
              paint: {
                'line-color': theme.borderColor,
                'line-width': 0.8,
              },
            });
          } else {
            console.warn(
              'No valid border features found for governorate:',
              governorateCode
            );
          }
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

  // Update map theme when isDark changes
  useEffect(() => {
    if (!mapRef.current || !mapReady) return;

    const map = mapRef.current;
    const currentTheme = {
      background: isDark ? '#021a34' : '#F1F5F9',
      fill: isDark ? '#0077B60D' : fillColor,
      borderColor: isDark ? '#00bfff' : borderColor,
      shadowColor: isDark ? '#00bfff' : '#000000',
    };

    // Update mask layer
    if (map.getLayer('governorate-mask-layer')) {
      map.setPaintProperty(
        'governorate-mask-layer',
        'fill-color',
        currentTheme.background
      );
    }

    // Update shadow layers
    if (map.getLayer('governorate-shadow-1')) {
      map.setPaintProperty(
        'governorate-shadow-1',
        'fill-color',
        currentTheme.shadowColor
      );
      map.setPaintProperty(
        'governorate-shadow-1',
        'fill-opacity',
        isDark ? 0.03 : 0.03
      );
    }
    if (map.getLayer('governorate-shadow-2')) {
      map.setPaintProperty(
        'governorate-shadow-2',
        'fill-color',
        currentTheme.shadowColor
      );
      map.setPaintProperty(
        'governorate-shadow-2',
        'fill-opacity',
        isDark ? 0.02 : 0.02
      );
    }

    // Update districts fill layer
    if (map.getLayer('governorate-fill')) {
      map.setPaintProperty('governorate-fill', 'fill-color', currentTheme.fill);
    }

    // Update border/outline layer
    if (map.getLayer('governorate-outline')) {
      map.setPaintProperty(
        'governorate-outline',
        'line-color',
        currentTheme.borderColor
      );
    }

    // Update text labels
    if (map.getLayer('governorate-labels')) {
      map.setPaintProperty(
        'governorate-labels',
        'text-color',
        isDark ? '#F9FAFB' : '#1f2937'
      );
      map.setPaintProperty(
        'governorate-labels',
        'text-halo-color',
        isDark ? '#1F2937' : '#ffffff'
      );
    }

    // Update container background
    if (mapContainer.current) {
      mapContainer.current.style.backgroundColor = currentTheme.background;
    }
  }, [isDark, mapReady, fillColor, borderColor]);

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
          <div className="map-loader dark:bg-none dark:!bg-background">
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
