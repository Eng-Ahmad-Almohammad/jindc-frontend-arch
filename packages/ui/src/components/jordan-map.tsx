'use client';

import { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';

export interface JordanMapProps {
  /**
   * Path to the GeoJSON file for Jordan's governorates
   * @default '/data/jo.geojson'
   */
  geoJsonPath?: string;
  /**
   * Path to the map style JSON
   * @default '/mapstyles/carto/style.json'
   */
  mapStylePath?: string;
  /**
   * Initial center coordinates [longitude, latitude]
   * @default [36.0, 31.0]
   */
  center?: [number, number];
  /**
   * Initial zoom level
   * @default 6
   */
  zoom?: number;
  /**
   * Map bounds [[west, south], [east, north]]
   * @default [[31.5, 26.5], [43.5, 36.5]]
   */
  maxBounds?: [[number, number], [number, number]];
  /**
   * Fill color for the map
   * @default '#3B82F6'
   */
  fillColor?: string;
  /**
   * Fill opacity
   * @default 0.8
   */
  fillOpacity?: number;
  /**
   * Height of the map container
   * @default '100vh'
   */
  height?: string;
  /**
   * Width of the map container
   * @default '100%'
   */
  width?: string;
  /**
   * Show navigation controls
   * @default true
   */
  showNavigation?: boolean;
  /**
   * Enable animated borders
   * @default true
   */
  animateBorders?: boolean;
  /**
   * Enable hover effect
   * @default true
   */
  enableHover?: boolean;
  /**
   * Enable click popups
   * @default true
   */
  enablePopups?: boolean;
  /**
   * Language for governorate labels
   * @default 'en'
   */
  language?: 'en' | 'ar';
  /**
   * Callback function when a governorate is clicked
   * @param isoCode - The ISO code of the clicked governorate (e.g., 'JO-AM')
   */
  onGovernorateClick?: (isoCode: string) => void;
  /**
   * Enable dark theme
   * @default false
   */
  isDark?: boolean;
  /**
   * Custom class name for the container
   */
  className?: string;
}

export function JordanMap({
  geoJsonPath = '/api/governorates',
  mapStylePath = '/mapstyles/carto/style-light.json',
  center = [37.0, 31.35],
  zoom = 6.5,
  maxBounds = [
    [31.5, 26.5],
    [43.5, 36.5],
  ],
  fillColor = '#F8F8F8',
  fillOpacity = 0.8,
  height = '100vh',
  width = '100%',
  showNavigation = false,
  animateBorders = true,
  enableHover = true,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  enablePopups: _enablePopups = true,
  language = 'en',
  onGovernorateClick,
  isDark = false,
  className = '',
}: JordanMapProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const mapInitialized = useRef(false);
  const [mapReady, setMapReady] = useState(false);
  // Theme colors
  const theme = {
    background: isDark ? '#021a34' : '#F1F5F9', // Dark gray vs light gray
    jordanFill: isDark ? '#0077B60D' : fillColor, // Lighter blue for dark mode
    borderColor: isDark ? '#00bfff' : '#000000', // Dark gray vs black
    shadowColor: isDark ? '#00bfff' : '#000000', // Black for both
    textColor: isDark ? '#F9FAFB' : '#1f2937', // Light vs dark text
    textHalo: isDark ? '#1F2937' : '#ffffff', // Dark vs light halo
    hoverFill: isDark ? '#DBEAFE' : '#DBEAFE', // Darker blue vs light blue
  };

  useEffect(() => {
    // Prevent double initialization in development strict mode
    if (mapInitialized.current) return;
    if (!mapContainer.current) return;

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
      center: center,
      zoom: zoom,
      maxBounds: maxBounds,
    });

    mapRef.current = map;

    if (showNavigation) {
      map.addControl(new maplibregl.NavigationControl(), 'top-right');
    }

    map.on('load', async () => {
      if (!mapRef.current) return;

      const response = await fetch(geoJsonPath);
      const geojson = await response.json();

      // ---- Create world mask to hide everything except Jordan ----
      // Create an inverted mask: world polygon with Jordan cut out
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
              // Inner ring (Jordan - this creates a hole)
              ...feature.geometry.coordinates,
            ],
          },
        };
      });

      // Add white mask layer to hide everything except Jordan
      mapRef.current.addSource('world-mask', {
        type: 'geojson',
        data: {
          type: 'FeatureCollection',
          features: maskFeatures,
        },
      });

      mapRef.current.addLayer({
        id: 'world-mask-layer',
        type: 'fill',
        source: 'world-mask',
        paint: {
          'fill-color': theme.background,
          'fill-opacity': 0.7,
        },
      });

      // Wait for the layer to be rendered before showing the map
      // This prevents flash of base map while large GeoJSON is loading
      mapRef.current.once('idle', () => {
        // Map is ready - show it with fade-in effect
        setMapReady(true);
      });

      // ---- Plain fill with shadow effect ----
      mapRef.current.addSource('jordan', { type: 'geojson', data: geojson });

      // Multi-layer shadow for smooth transition
      mapRef.current.addLayer({
        id: 'jordan-shadow-1',
        type: 'fill',
        source: 'jordan',
        paint: {
          'fill-color': theme.shadowColor,
          'fill-opacity': isDark ? 0.03 : 0.03,
          'fill-translate': [5.5, 5.5],
          'fill-translate-anchor': 'viewport',
        },
      });
      mapRef.current.addLayer({
        id: 'jordan-shadow-2',
        type: 'fill',
        source: 'jordan',
        paint: {
          'fill-color': theme.shadowColor,
          'fill-opacity': isDark ? 0.02 : 0.02,
          'fill-translate': [2.75, 2.75],
          'fill-translate-anchor': 'viewport',
        },
      });

      // Main Jordan fill layer
      mapRef.current.addLayer({
        id: 'jordan-fill',
        type: 'fill',
        source: 'jordan',
        paint: {
          'fill-color': theme.jordanFill,
          'fill-opacity': fillOpacity,
        },
      });

      // Governorate labels (only showing 5 major governorates)
      // Use shapeNameEn for English, shapeNameAr for Arabic
      const labelField = language === 'ar' ? 'shapeNameAr' : 'shapeNameEn';

      // Use appropriate fonts based on language
      const textFont =
        language === 'ar' ? ['GE SS Two Medium'] : ['Gotham Book'];

      mapRef.current.addLayer({
        id: 'jordan-labels',
        type: 'symbol',
        source: 'jordan',
        filter: [
          'in',
          ['get', 'shapeISO'],
          ['literal', ['JO-IR', 'JO-MA', 'JO-AM', 'JO-MN', 'JO-AQ']],
        ],
        layout: {
          'text-field': ['get', labelField],
          'text-font': textFont,
          'text-size': 14,
          'text-anchor': 'center',
          'text-justify': 'center',
          'text-offset': [0, 0],
        },
        paint: {
          'text-color': theme.textColor,
          'text-halo-color': theme.textHalo,
          'text-halo-width': 2,
          'text-halo-blur': 1,
        },
      });

      // ---- Border lines ----
      if (animateBorders) {
        // Convert all polygons to LineString features for borders
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const borderFeatures = geojson.features.map((polygon: any) => {
          return {
            type: 'Feature',
            geometry: {
              type: 'LineString',
              coordinates: polygon.geometry.coordinates[0],
            },
            properties: polygon.properties,
          };
        });

        mapRef.current.addSource('jordan-outline', {
          type: 'geojson',
          data: {
            type: 'FeatureCollection',
            features: borderFeatures,
          },
        });

        if (!mapRef.current) return;

        mapRef.current.addLayer({
          id: 'jordan-outline',
          type: 'line',
          source: 'jordan-outline',
          paint: { 'line-color': theme.borderColor, 'line-width': 0.8 },
        });
      }

      // ---- Hover effect ----
      if (enableHover) {
        if (!mapRef.current) return;

        mapRef.current.addSource('hover-governorate', {
          type: 'geojson',
          data: { type: 'FeatureCollection', features: [] },
        });

        if (!mapRef.current) return;

        mapRef.current.addLayer({
          id: 'hover-governorate-layer',
          type: 'fill',
          source: 'hover-governorate',
          paint: {
            'fill-color': theme.hoverFill,
            'fill-opacity': 0.3,
            'fill-outline-color': theme.hoverFill,
          },
        });

        if (!mapRef.current) return;

        mapRef.current.on('mousemove', 'jordan-fill', (e) => {
          if (e.features && e.features.length > 0 && mapRef.current) {
            const polygon = e.features[0];
            if (!polygon) return;

            // Update fill layer
            const hoverFillSource = mapRef.current.getSource(
              'hover-governorate'
            ) as maplibregl.GeoJSONSource;
            if (hoverFillSource && 'setData' in hoverFillSource) {
              hoverFillSource.setData({
                type: 'FeatureCollection',
                features: [polygon],
              });
            }
          }
        });

        if (!mapRef.current) return;

        mapRef.current.on('mouseleave', 'jordan-fill', () => {
          if (mapRef.current) {
            const hoverFillSource = mapRef.current.getSource(
              'hover-governorate'
            ) as maplibregl.GeoJSONSource;

            if (hoverFillSource && 'setData' in hoverFillSource) {
              hoverFillSource.setData({
                type: 'FeatureCollection',
                features: [],
              });
            }
          }
        });
      }

      // ---- Click handler to return ISO code ----
      if (onGovernorateClick) {
        if (!mapRef.current) return;

        mapRef.current.on('click', 'jordan-fill', (e) => {
          if (e.features && e.features.length > 0) {
            const feature = e.features[0];
            const isoCode = feature?.properties?.shapeISO;

            if (isoCode && onGovernorateClick) {
              onGovernorateClick(isoCode);
            }
          }
        });

        // Change cursor to pointer on hover
        mapRef.current.on('mouseenter', 'jordan-fill', () => {
          if (mapRef.current) {
            mapRef.current.getCanvas().style.cursor = 'pointer';
          }
        });

        mapRef.current.on('mouseleave', 'jordan-fill', () => {
          if (mapRef.current) {
            mapRef.current.getCanvas().style.cursor = '';
          }
        });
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
  }, []);

  // Update map theme when isDark changes
  useEffect(() => {
    if (!mapRef.current || !mapReady) return;

    const map = mapRef.current;
    const currentTheme = {
      background: isDark ? '#021a34' : '#F1F5F9',
      jordanFill: isDark ? '#0077B60D' : fillColor,
      borderColor: isDark ? '#00bfff' : '#000000',
      shadowColor: isDark ? '#00bfff' : '#000000',
      textColor: isDark ? '#F9FAFB' : '#1f2937',
      textHalo: isDark ? '#1F2937' : '#ffffff',
      hoverFill: isDark ? '#DBEAFE' : '#DBEAFE',
    };

    // Update world mask layer
    if (map.getLayer('world-mask-layer')) {
      map.setPaintProperty(
        'world-mask-layer',
        'fill-color',
        currentTheme.background
      );
    }

    // Update shadow layers
    if (map.getLayer('jordan-shadow-1')) {
      map.setPaintProperty(
        'jordan-shadow-1',
        'fill-color',
        currentTheme.shadowColor
      );
      map.setPaintProperty(
        'jordan-shadow-1',
        'fill-opacity',
        isDark ? 0.03 : 0.03
      );
    }
    if (map.getLayer('jordan-shadow-2')) {
      map.setPaintProperty(
        'jordan-shadow-2',
        'fill-color',
        currentTheme.shadowColor
      );
      map.setPaintProperty(
        'jordan-shadow-2',
        'fill-opacity',
        isDark ? 0.02 : 0.02
      );
    }

    // Update Jordan fill layer
    if (map.getLayer('jordan-fill')) {
      map.setPaintProperty(
        'jordan-fill',
        'fill-color',
        currentTheme.jordanFill
      );
    }

    // Update border/outline layer
    if (map.getLayer('jordan-outline')) {
      map.setPaintProperty(
        'jordan-outline',
        'line-color',
        currentTheme.borderColor
      );
    }

    // Update text labels
    if (map.getLayer('jordan-labels')) {
      map.setPaintProperty(
        'jordan-labels',
        'text-color',
        currentTheme.textColor
      );
      map.setPaintProperty(
        'jordan-labels',
        'text-halo-color',
        currentTheme.textHalo
      );
    }

    // Update hover layer
    if (map.getLayer('hover-governorate-layer')) {
      map.setPaintProperty(
        'hover-governorate-layer',
        'fill-color',
        currentTheme.hoverFill
      );
      map.setPaintProperty(
        'hover-governorate-layer',
        'fill-outline-color',
        currentTheme.hoverFill
      );
    }

    // Update container background
    if (mapContainer.current) {
      mapContainer.current.style.backgroundColor = currentTheme.background;
    }
  }, [isDark, mapReady, fillColor]);

  // 3D Fly-in function
  useEffect(() => {
    // Make the function globally available
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (window as any).flyIntoGovernorate = (code: string, name: string) => {
      console.log('Flying into governorate:', code, name);

      // Add 3D container class to map
      if (mapContainer.current) {
        (mapContainer.current as HTMLElement).classList.add('map-3d-container');
        (mapContainer.current as HTMLElement).classList.add(
          'fly-into-governorate'
        );
      }

      // Create fade overlay
      const overlay = document.createElement('div');
      overlay.className = 'map-fade-overlay';
      document.body.appendChild(overlay);

      // Animate map to focus on the governorate
      if (mapRef.current) {
        // Find the governorate bounds and fly to it
        fetch(geoJsonPath)
          .then((res) => res.json())
          .then((geojson) => {
            const governorate = geojson.features.find(
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              (feature: any) => feature.properties.shapeISO === code
            );

            if (governorate) {
              const bounds = new maplibregl.LngLatBounds();
              governorate.geometry.coordinates[0].forEach((coord: number[]) => {
                if (
                  coord &&
                  coord.length >= 2 &&
                  coord[0] !== undefined &&
                  coord[1] !== undefined
                ) {
                  bounds.extend([coord[0], coord[1]]);
                }
              });

              // Fly to the governorate with smooth animation
              mapRef.current!.flyTo({
                center: bounds.getCenter(),
                zoom: 8,
                duration: 1200,
                essential: true,
                curve: 1.5,
              });
            }
          });
      }

      // Navigate to detail page after animation
      setTimeout(() => {
        window.location.href = `/governorate/${code}`;
      }, 1200);
    };

    // Add event listener for view more buttons
    const handleViewMoreClick = (event: Event) => {
      const target = event.target as HTMLElement;
      if (target.classList.contains('view-more-btn')) {
        const code = target.getAttribute('data-code');
        const name = target.getAttribute('data-name');
        if (code && name) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (window as any).flyIntoGovernorate(code, name);
        }
      }
    };

    // Add event listener to document
    document.addEventListener('click', handleViewMoreClick);

    // Cleanup function
    return () => {
      document.removeEventListener('click', handleViewMoreClick);
    };
  }, [geoJsonPath]);

  return (
    <>
      <style>{`
        :global(.maplibregl-popup-content) {
          padding: 0 !important;
          border-radius: 8px !important;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15) !important;
        }
        :global(.maplibregl-popup-tip) {
          border-top-color: transparent !important;
        }
        :global(.custom-popup .maplibregl-popup-content) {
          padding: 0 !important;
        }

        /* Enhanced Close Button Styling */
        :global(.maplibregl-popup-close-button) {
          width: 32px !important;
          height: 32px !important;
          font-size: 18px !important;
          font-weight: 600 !important;
          color: white !important;
          background: rgba(0, 0, 0, 0.2) !important;
          border: 2px solid rgba(255, 255, 255, 0.3) !important;
          border-radius: 50% !important;
          display: flex !important;
          align-items: center !important;
          justify-content: center !important;
          cursor: pointer !important;
          transition: all 0.2s ease !important;
          top: 12px !important;
          right: 12px !important;
          z-index: 10 !important;
          backdrop-filter: blur(4px) !important;
        }

        :global(.maplibregl-popup-close-button:hover) {
          background: rgba(0, 0, 0, 0.4) !important;
          border-color: rgba(255, 255, 255, 0.6) !important;
          transform: scale(1.1) !important;
        }

        :global(.maplibregl-popup-close-button:active) {
          transform: scale(0.95) !important;
        }

        /* Ensure the X is centered */
        :global(.maplibregl-popup-close-button::before) {
          content: '×' !important;
          font-size: 20px !important;
          line-height: 1 !important;
          margin: 0 !important;
        }

        /* 3D Fly-in Animation Styles - Optimized for Performance */
        :global(.map-3d-container) {
          perspective: 1000px;
          transform-style: preserve-3d;
          will-change: transform;
          backface-visibility: hidden;
        }

        :global(.fly-into-governorate) {
          animation: flyInto 1.2s cubic-bezier(0.25, 0.1, 0.25, 1) forwards;
        }

        :global(.map-fade-overlay) {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: linear-gradient(135deg, #1a1a2e 0%, #0f3460 100%);
          z-index: 9999;
          opacity: 0;
          animation: fadeInOut 1.2s cubic-bezier(0.25, 0.1, 0.25, 1) forwards;
        }

        @keyframes flyInto {
          0% {
            transform: scale(1) rotateX(0deg) translateZ(0px);
            filter: brightness(1);
          }
          50% {
            transform: scale(1.5) rotateX(-15deg) translateZ(-200px);
            filter: brightness(1.1);
          }
          100% {
            transform: scale(2) rotateX(-25deg) translateZ(-400px);
            filter: brightness(1.2);
          }
        }

        @keyframes fadeInOut {
          0% {
            opacity: 0;
            transform: scale(0.95);
          }
          100% {
            opacity: 1;
            transform: scale(1);
          }
        }

        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }

        @keyframes shimmer {
          0% {
            background-position: -1000px 0;
          }
          100% {
            background-position: 1000px 0;
          }
        }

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

        .map-skeleton {
          width: 200px;
          height: 8px;
          background: ${
            isDark
              ? 'linear-gradient(90deg, #374151 0%, #4B5563 50%, #374151 100%)'
              : 'linear-gradient(90deg, #E2E8F0 0%, #F1F5F9 50%, #E2E8F0 100%)'
          };
          background-size: 1000px 100%;
          border-radius: 4px;
          animation: shimmer 2s infinite linear;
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
              <div className="map-skeleton" />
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
