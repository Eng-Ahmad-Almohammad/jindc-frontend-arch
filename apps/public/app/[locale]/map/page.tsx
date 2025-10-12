/* eslint-disable react/prop-types */
'use client';

import { useEffect, useRef } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';

export default function JordanMapPopulation() {
  const mapContainer = useRef(null);
  const mapRef = useRef<maplibregl.Map | null>(null);

  // Population data keyed by Code
  const populationData = {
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

  useEffect(() => {
    if (mapRef.current || !mapContainer.current) return;

    const container = mapContainer.current;
    if (!container) return;

    mapRef.current = new maplibregl.Map({
      container: container,
      style: '/mapstyles/carto/style.json',
      center: [36.0, 31.0],
      zoom: 6,
      maxBounds: [
        [31.5, 26.5],
        [43.5, 36.5],
      ],
    });

    if (mapRef.current) {
      mapRef.current.addControl(
        new maplibregl.NavigationControl(),
        'top-right'
      );
    }

    mapRef.current.on('load', async () => {
      if (!mapRef.current) return;

      const response = await fetch('/data/jo.geojson');
      const geojson = await response.json();

      // ---- Plain fill ----
      mapRef.current.addSource('jordan', { type: 'geojson', data: geojson });
      mapRef.current.addLayer({
        id: 'jordan-fill',
        type: 'fill',
        source: 'jordan',
        paint: {
          'fill-color': '#16a085',
          'fill-opacity': 0.8, // More prominent like in the image
        },
      });

      // ---- Animated borders ----
      mapRef.current.addSource('jordan-outline-anim', {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: [] },
      });

      if (!mapRef.current) return;

      mapRef.current.addLayer({
        id: 'jordan-outline-anim',
        type: 'line',
        source: 'jordan-outline-anim',
        paint: { 'line-color': '#ffffff', 'line-width': 2 },
      });

      // ---- Hover layer ----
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
          'fill-color': '#ffffff',
          'fill-opacity': 0.3,
          'fill-outline-color': '#ffffff',
        },
      });

      // Convert polygons to LineStrings for animation
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const lineFeatures = geojson.features.map((polygon: any) => ({
        type: 'Feature',
        geometry: {
          type: 'LineString',
          coordinates: polygon.geometry.coordinates[0],
        },
        properties: polygon.properties,
      }));

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const drawnFeatures: any[] = [];
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      function animateLine(lineFeature: any, callback?: () => void) {
        const coords = lineFeature.geometry.coordinates;
        let currentStep = 0;
        const animatedFeature = {
          type: 'Feature',
          geometry: {
            type: 'LineString',
            coordinates: [] as [number, number][],
          },
          properties: lineFeature.properties,
        };

        function step() {
          if (currentStep < coords.length) {
            if (coords[currentStep] && Array.isArray(coords[currentStep])) {
              animatedFeature.geometry.coordinates.push(
                coords[currentStep] as [number, number]
              );
            }
            if (mapRef.current) {
              const source = mapRef.current.getSource(
                'jordan-outline-anim'
              ) as maplibregl.GeoJSONSource;
              if (source && 'setData' in source) {
                source.setData({
                  type: 'FeatureCollection',
                  features: [...drawnFeatures, animatedFeature],
                });
              }
            }
            currentStep++;
            requestAnimationFrame(step);
          } else {
            drawnFeatures.push(animatedFeature);
            if (callback) callback();
          }
        }
        step();
      }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      function animateAllGovernorates(features: any[], index = 0) {
        if (index >= features.length) return;
        animateLine(features[index], () =>
          animateAllGovernorates(features, index + 1)
        );
      }

      animateAllGovernorates(lineFeatures);

      // ---- Hover effect ----
      if (!mapRef.current) return;

      mapRef.current.on('mousemove', 'jordan-fill', (e) => {
        if (e.features && e.features.length > 0 && mapRef.current) {
          const source = mapRef.current.getSource(
            'hover-governorate'
          ) as maplibregl.GeoJSONSource;
          if (source && 'setData' in source && e.features[0]) {
            source.setData({
              type: 'FeatureCollection',
              features: [e.features[0]],
            });
          }
        }
      });

      if (!mapRef.current) return;

      mapRef.current.on('mouseleave', 'jordan-fill', () => {
        if (mapRef.current) {
          const source = mapRef.current.getSource(
            'hover-governorate'
          ) as maplibregl.GeoJSONSource;
          if (source && 'setData' in source) {
            source.setData({ type: 'FeatureCollection', features: [] });
          }
        }
      });

      // ---- Click popup with mini bar chart using shapeISO/Code match ----
      if (!mapRef.current) return;

      mapRef.current.on('click', 'jordan-fill', (e) => {
        if (!e.features || e.features.length === 0) return;

        const props = e.features[0]?.properties || {};
        const regionCode = props.shapeISO; // match Code in data
        const data = populationData[regionCode as keyof typeof populationData];

        const regionName = props.shapeName || 'Unknown';

        let htmlContent = `
          <div style="
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            color: #1a1a1a;
            width: 320px;
            line-height: 1.4;
            background: white;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
          ">
            <!-- Header -->
            <div style="
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              color: white;
              padding: 20px 24px;
              text-align: center;
            ">
              <h3 style="
                margin: 0;
                font-size: 18px;
                font-weight: 600;
                letter-spacing: 0.5px;
              ">${regionName}</h3>
              <div style="
                font-size: 12px;
                opacity: 0.9;
                margin-top: 4px;
                text-transform: uppercase;
                letter-spacing: 1px;
              ">Governorate</div>
            </div>
            
            <!-- Body Content -->
            <div style="padding: 20px;">
        `;

        if (data) {
          const malePercentage = ((data.Male / data.Total) * 100).toFixed(1);
          const femalePercentage = ((data.Female / data.Total) * 100).toFixed(
            1
          );

          htmlContent += `
            <!-- Population Stats -->
            <div style="margin-bottom: 20px;">
              <div style="
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 16px;
                padding: 12px 16px;
                background: #f8f9fa;
                border-radius: 8px;
                border-left: 4px solid #16a085;
              ">
                <div style="font-weight: 600; color: #2c3e50;">Total Population</div>
                <div style="font-size: 16px; font-weight: 700; color: #16a085;">
                  ${data.Total.toLocaleString()}
                </div>
              </div>
              
              <div style="
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 12px;
                padding: 12px 16px;
                background: #f8f9fa;
                border-radius: 8px;
                border-left: 4px solid #3498db;
              ">
                <div style="display: flex; align-items: center;">
                  <div style="
                    width: 12px;
                    height: 12px;
                    background: #3498db;
                    border-radius: 50%;
                    margin-right: 8px;
                  "></div>
                  <span style="font-weight: 500; color: #2c3e50;">Male</span>
                </div>
                <div style="text-align: right;">
                  <div style="font-weight: 600; color: #2c3e50;">${data.Male.toLocaleString()}</div>
                  <div style="font-size: 11px; color: #7f8c8d;">${malePercentage}%</div>
                </div>
              </div>
              
              <div style="
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 16px;
                padding: 12px 16px;
                background: #f8f9fa;
                border-radius: 8px;
                border-left: 4px solid #e74c3c;
              ">
                <div style="display: flex; align-items: center;">
                  <div style="
                    width: 12px;
                    height: 12px;
                    background: #e74c3c;
                    border-radius: 50%;
                    margin-right: 8px;
                  "></div>
                  <span style="font-weight: 500; color: #2c3e50;">Female</span>
                </div>
                <div style="text-align: right;">
                  <div style="font-weight: 600; color: #2c3e50;">${data.Female.toLocaleString()}</div>
                  <div style="font-size: 11px; color: #7f8c8d;">${femalePercentage}%</div>
                </div>
              </div>
            </div>
            
            <!-- Visual Bar Chart -->
            <div style="margin-bottom: 20px;">
              <div style="
                font-size: 12px;
                font-weight: 600;
                color: #7f8c8d;
                margin-bottom: 12px;
                text-transform: uppercase;
                letter-spacing: 0.5px;
              ">Population Distribution</div>
              
              <div style="
                display: flex;
                height: 8px;
                background: #ecf0f1;
                border-radius: 4px;
                overflow: hidden;
                box-shadow: inset 0 1px 2px rgba(0,0,0,0.1);
              ">
                <div style="
                  width: ${malePercentage}%;
                  background: linear-gradient(90deg, #3498db, #2980b9);
                  transition: all 0.3s ease;
                "></div>
                <div style="
                  width: ${femalePercentage}%;
                  background: linear-gradient(90deg, #e74c3c, #c0392b);
                  transition: all 0.3s ease;
                "></div>
              </div>
            </div>
            
            <!-- Percentage of Jordan -->
            <div style="
              text-align: center;
              padding: 16px;
              background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
              border-radius: 8px;
              border: 1px solid #dee2e6;
              margin-bottom: 16px;
            ">
              <div style="
                font-size: 11px;
                color: #6c757d;
                margin-bottom: 4px;
                text-transform: uppercase;
                letter-spacing: 0.5px;
              ">Percentage of Jordan</div>
              <div style="
                font-size: 20px;
                font-weight: 700;
                color: #495057;
              ">${data.TotalPct}%</div>
            </div>
            
            <!-- View More Button -->
            <div style="text-align: center;">
              <button 
                class="view-more-btn" 
                data-code="${regionCode}" 
                data-name="${regionName}"
                style="
                  display: inline-flex;
                  align-items: center;
                  justify-content: center;
                  padding: 12px 24px;
                  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                  color: white;
                  border: none;
                  border-radius: 8px;
                  font-weight: 600;
                  font-size: 14px;
                  transition: all 0.2s ease;
                  box-shadow: 0 2px 8px rgba(102, 126, 234, 0.3);
                  cursor: pointer;
                " 
                onmouseover="this.style.transform='translateY(-2px)'; this.style.boxShadow='0 4px 12px rgba(102, 126, 234, 0.4)'" 
                onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='0 2px 8px rgba(102, 126, 234, 0.3)'">
                📊 View Detailed Analysis
              </button>
            </div>
            </div>
          `;
        } else {
          htmlContent += `
            <div style="
              text-align: center;
              padding: 20px;
              color: #6c757d;
            ">
              <div style="font-size: 24px; margin-bottom: 8px;">📊</div>
              <div style="font-weight: 500;">No data available</div>
              <div style="font-size: 12px; margin-top: 4px;">Population statistics not found</div>
            </div>
            </div>
          `;
        }

        htmlContent += '</div>';

        if (mapRef.current) {
          new maplibregl.Popup({
            closeButton: true,
            closeOnClick: true,
            maxWidth: 'none',
            className: 'custom-popup',
          })
            .setLngLat(e.lngLat)
            .setHTML(htmlContent)
            .addTo(mapRef.current);
        }
      });
    });

    return () => mapRef.current?.remove();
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
        fetch('/data/jo.geojson')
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
  }, []);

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
      `}</style>
      <div ref={mapContainer} style={{ height: '100vh', width: '100%' }} />
    </>
  );
}
