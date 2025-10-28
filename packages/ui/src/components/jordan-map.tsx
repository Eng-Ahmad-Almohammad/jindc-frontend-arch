'use client';

import { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';

export interface PopulationData {
  Male: number;
  Female: number;
  Total: number;
  TotalPct: number;
}

export interface JordanMapProps {
  /**
   * Population data keyed by governorate code (e.g., 'JO-AM')
   */
  populationData?: Record<string, PopulationData>;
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

const defaultPopulationData: Record<string, PopulationData> = {
  'JO-AM': {
    Male: 2643500,
    Female: 2276600,
    Total: 4920100,
    TotalPct: 41.93,
  },
  'JO-BA': { Male: 324400, Female: 279300, Total: 603700, TotalPct: 5.14 },
  'JO-AZ': { Male: 886600, Female: 789100, Total: 1675700, TotalPct: 14.28 },
  'JO-MD': { Male: 122900, Female: 109400, Total: 232300, TotalPct: 1.98 },
  'JO-IR': {
    Male: 1123700,
    Female: 1049500,
    Total: 2173200,
    TotalPct: 18.52,
  },
  'JO-MA': { Male: 348400, Female: 326800, Total: 675200, TotalPct: 5.75 },
  'JO-JA': { Male: 151400, Female: 139600, Total: 291000, TotalPct: 2.48 },
  'JO-AJ': { Male: 111400, Female: 104800, Total: 216200, TotalPct: 1.84 },
  'JO-KA': { Male: 203200, Female: 185500, Total: 388700, TotalPct: 3.31 },
  'JO-AT': { Male: 61900, Female: 56300, Total: 118200, TotalPct: 1.01 },
  'JO-MN': { Male: 101600, Female: 92900, Total: 194500, TotalPct: 1.66 },
  'JO-AQ': { Male: 133500, Female: 111700, Total: 245200, TotalPct: 2.09 },
};

export function JordanMap({
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  populationData: _populationData = defaultPopulationData,
  geoJsonPath = '/data/jo.geojson',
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
    background: isDark ? '#1F2937' : '#F8FAFC', // Dark gray vs light gray
    jordanFill: isDark ? fillColor : fillColor, // Lighter blue for dark mode
    borderColor: isDark ? '#1F2937' : '#000000', // Dark gray vs black
    shadowColor: isDark ? '#000000' : '#000000', // Black for both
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

      // Map is ready - show it with fade-in effect
      setMapReady(true);

      // ---- Plain fill with shadow effect ----
      mapRef.current.addSource('jordan', { type: 'geojson', data: geojson });

      // Multi-layer shadow for smooth transition
      mapRef.current.addLayer({
        id: 'jordan-shadow-1',
        type: 'fill',
        source: 'jordan',
        paint: {
          'fill-color': theme.shadowColor,
          'fill-opacity': isDark ? 0.2 : 0.03,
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
          'fill-opacity': isDark ? 0.15 : 0.02,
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

      // ---- Animated borders ----
      if (animateBorders) {
        mapRef.current.addSource('jordan-outline-anim', {
          type: 'geojson',
          data: { type: 'FeatureCollection', features: [] },
        });

        if (!mapRef.current) return;

        mapRef.current.addLayer({
          id: 'jordan-outline-anim',
          type: 'line',
          source: 'jordan-outline-anim',
          paint: { 'line-color': theme.borderColor, 'line-width': 0.5 },
        });

        // Define the two groups of governorates
        const northernGroup = [
          'JO-MA',
          'JO-AZ',
          'JO-IR',
          'JO-AJ',
          'JO-JA',
          'JO-AM',
        ]; // Mafraq, Zarqa, Irbid, Ajloun, Jerash, Amman
        const southernGroup = [
          'JO-MN',
          'JO-BA',
          'JO-MD',
          'JO-KA',
          'JO-AT',
          'JO-AQ',
        ]; // Ma'an, Balqa, Madaba, Karak, Tafilah, Aqaba

        // Separate features into two groups
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const group1Features: any[] = [];
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const group2Features: any[] = [];

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        geojson.features.forEach((polygon: any) => {
          const lineFeature = {
            type: 'Feature',
            geometry: {
              type: 'LineString',
              coordinates: polygon.geometry.coordinates[0],
            },
            properties: polygon.properties,
          };

          if (northernGroup.includes(polygon.properties.shapeISO)) {
            group1Features.push(lineFeature);
          } else if (southernGroup.includes(polygon.properties.shapeISO)) {
            group2Features.push(lineFeature);
          }
        });

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const drawnFeatures: any[] = [];
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const animatedFeatures: any[] = [];

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        function animateLine(lineFeature: any, index: number) {
          const coords = lineFeature.geometry.coordinates;
          let currentStep = 0;
          let frameCount = 0;
          const animatedFeature = {
            type: 'Feature',
            geometry: {
              type: 'LineString',
              coordinates: [] as [number, number][],
            },
            properties: lineFeature.properties,
          };

          animatedFeatures[index] = animatedFeature;

          function step() {
            if (currentStep < coords.length) {
              frameCount++;
              // Add 1 point every 2 frames for slower animation
              if (frameCount % 2 === 0) {
                if (coords[currentStep] && Array.isArray(coords[currentStep])) {
                  animatedFeature.geometry.coordinates.push(
                    coords[currentStep] as [number, number]
                  );
                }
                currentStep++;
              }
              if (mapRef.current) {
                const source = mapRef.current.getSource(
                  'jordan-outline-anim'
                ) as maplibregl.GeoJSONSource;
                if (source && 'setData' in source) {
                  source.setData({
                    type: 'FeatureCollection',
                    features: [
                      ...drawnFeatures,
                      ...animatedFeatures.filter(
                        (f) => f && f.geometry.coordinates.length > 0
                      ),
                    ],
                  });
                }
              }
              requestAnimationFrame(step);
            } else {
              drawnFeatures.push(animatedFeature);
            }
          }
          step();
        }

        // Start animating both groups simultaneously
        let animationIndex = 0;

        // Animate all governorates in Group 1 simultaneously
        group1Features.forEach((feature) => {
          animateLine(feature, animationIndex++);
        });

        // Animate all governorates in Group 2 simultaneously
        group2Features.forEach((feature) => {
          animateLine(feature, animationIndex++);
        });
      }

      // ---- Hover effect ----
      if (enableHover) {
        // Load location icon as a bitmap image
        const img = new Image(32, 32);
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          // Convert the SVG image to black pixels
          const canvas = document.createElement('canvas');
          canvas.width = img.width;
          canvas.height = img.height;
          const ctx = canvas.getContext('2d');

          if (ctx) {
            ctx.drawImage(img, 0, 0);
            const imageData = ctx.getImageData(
              0,
              0,
              canvas.width,
              canvas.height
            );
            const data = imageData.data;

            for (let i = 0; i < data.length; i += 4) {
              const alpha = data[i + 3];
              // skip fully transparent pixels
              if (alpha !== undefined && alpha > 0) {
                data[i] = 0; // R
                data[i + 1] = 0; // G
                data[i + 2] = 0; // B
              }
            }

            ctx.putImageData(imageData, 0, 0);

            const blackIcon = new Image();
            blackIcon.onload = () => {
              if (mapRef.current && !mapRef.current.hasImage('location-icon')) {
                mapRef.current.addImage('location-icon', blackIcon);
              }
            };
            blackIcon.src = canvas.toDataURL();
          }
        };
        img.onerror = (err) => {
          console.error('Failed to load location icon:', err);
        };
        img.src = '/location.svg';
        if (!mapRef.current) return;

        mapRef.current.addSource('hover-governorate', {
          type: 'geojson',
          data: { type: 'FeatureCollection', features: [] },
        });

        // Separate source for the icon (point geometry)
        mapRef.current.addSource('hover-icon', {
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

        // Icon layer uses separate point source
        mapRef.current.addLayer({
          id: 'hover-icon-layer',
          type: 'symbol',
          source: 'hover-icon',
          layout: {
            'icon-image': 'location-icon',
            'icon-size': 0.6,
            'icon-anchor': 'bottom',
            'icon-offset': [20, 50],
            'icon-allow-overlap': true,
            'icon-ignore-placement': true,
          },
        });

        if (!mapRef.current) return;
        const iconOffsets: Record<string, [number, number]> = {
          'JO-AM': [30, 30], // Amman
          'JO-IR': [7, -35], // Irbid
          'JO-AQ': [10, 90], // Aqaba
          'JO-MA': [338, -40], // Mafraq
          'JO-BA': [0, 0],
          'JO-AZ': [100, 50],
          'JO-MD': [-15, 20],
          'JO-JA': [4, 5],
          'JO-AJ': [-5, 20],
          'JO-KA': [10, -5],
          'JO-AT': [0, 5],
          'JO-MN': [195, -97],
        };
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

            // Calculate centroid of the polygon (approximate)
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const geometry = polygon.geometry as any;
            if (geometry && geometry.coordinates && geometry.coordinates[0]) {
              const coords = geometry.coordinates[0];
              if (coords && coords.length > 0) {
                const center = coords.reduce(
                  (acc: [number, number], curr: [number, number]) => {
                    acc[0] += curr[0];
                    acc[1] += curr[1];
                    return acc;
                  },
                  [0, 0]
                );
                const centroid: [number, number] = [
                  center[0] / coords.length,
                  center[1] / coords.length,
                ];

                // Update the hover icon source
                const hoverIconSource = mapRef.current.getSource(
                  'hover-icon'
                ) as maplibregl.GeoJSONSource;
                if (hoverIconSource && 'setData' in hoverIconSource) {
                  hoverIconSource.setData({
                    type: 'FeatureCollection',
                    features: [
                      {
                        type: 'Feature',
                        geometry: { type: 'Point', coordinates: centroid },
                        properties: {},
                      },
                    ],
                  });
                }
              }
            }

            const code = polygon.properties?.shapeISO;
            const offset = iconOffsets[code] || [0, -10]; // fallback

            if (mapRef.current) {
              mapRef.current.setLayoutProperty(
                'hover-icon-layer',
                'icon-offset',
                offset
              );
            }
          }
        });

        if (!mapRef.current) return;

        mapRef.current.on('mouseleave', 'jordan-fill', () => {
          if (mapRef.current) {
            const hoverFillSource = mapRef.current.getSource(
              'hover-governorate'
            ) as maplibregl.GeoJSONSource;
            const hoverIconSource = mapRef.current.getSource(
              'hover-icon'
            ) as maplibregl.GeoJSONSource;

            if (hoverFillSource && 'setData' in hoverFillSource) {
              hoverFillSource.setData({
                type: 'FeatureCollection',
                features: [],
              });
            }
            if (hoverIconSource && 'setData' in hoverIconSource) {
              hoverIconSource.setData({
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
            opacity: mapReady ? 1 : 0,
            transition: 'opacity 0.5s ease-in-out',
          }}
        />
      </div>
    </>
  );
}
