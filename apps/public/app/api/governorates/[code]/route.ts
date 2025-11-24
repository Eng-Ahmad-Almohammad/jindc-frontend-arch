import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { promisify } from 'util';
import { gzip } from 'zlib';

const readFile = promisify(fs.readFile);
const gzipAsync = promisify(gzip);

// Cache GeoJSON per governorate to avoid reading from disk on every request
interface CacheEntry {
  json: string;
  gzip: Buffer;
  simplified: Record<string, { json: string; gzip: Buffer }>;
  lastModified: Date;
}

const cache = new Map<string, CacheEntry>();

/**
 * Simplifies coordinates using Douglas-Peucker algorithm
 */
function simplifyCoordinates(
  coordinates: number[][],
  tolerance: number = 0.0001
): number[][] {
  if (coordinates.length <= 2) return coordinates;

  if (!coordinates[0] || !coordinates[coordinates.length - 1]) {
    return coordinates;
  }

  const start = coordinates[0];
  const end = coordinates[coordinates.length - 1];

  if (!start || !end || start.length < 2 || end.length < 2) {
    return coordinates;
  }

  // Find point with maximum distance
  let maxDistance = 0;
  let maxIndex = 0;

  for (let i = 1; i < coordinates.length - 1; i++) {
    const point = coordinates[i];
    if (!point || point.length < 2) continue;

    const x = point[0] ?? 0;
    const y = point[1] ?? 0;
    const x1 = start[0] ?? 0;
    const y1 = start[1] ?? 0;
    const x2 = end[0] ?? 0;
    const y2 = end[1] ?? 0;

    // Calculate perpendicular distance
    const A = x - x1;
    const B = y - y1;
    const C = x2 - x1;
    const D = y2 - y1;
    const dot = A * C + B * D;
    const lenSq = C * C + D * D;
    const param = lenSq !== 0 ? dot / lenSq : -1;

    let xx: number, yy: number;
    if (param < 0) {
      xx = x1;
      yy = y1;
    } else if (param > 1) {
      xx = x2;
      yy = y2;
    } else {
      xx = x1 + param * C;
      yy = y1 + param * D;
    }

    const dx = x - xx;
    const dy = y - yy;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance > maxDistance) {
      maxDistance = distance;
      maxIndex = i;
    }
  }

  if (maxDistance > tolerance) {
    const left = simplifyCoordinates(
      coordinates.slice(0, maxIndex + 1),
      tolerance
    );
    const right = simplifyCoordinates(coordinates.slice(maxIndex), tolerance);

    if (left.length > 0 && right.length > 0) {
      return [...left.slice(0, -1), ...right];
    }
    return left.length > 0 ? left : right;
  }

  return [start, end].filter(
    (coord): coord is number[] => coord !== undefined && coord.length >= 2
  );
}

/**
 * Simplifies GeoJSON geometry
 */
function simplifyGeoJSON(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  geojson: any,
  level: 'none' | 'low' | 'medium' | 'high' = 'medium'
): typeof geojson {
  if (level === 'none' || !geojson.features) return geojson;

  const levelMultipliers = {
    low: 0.5,
    medium: 1.0,
    high: 2.0,
  };

  const multiplier = levelMultipliers[level];

  return {
    ...geojson,
    features: geojson.features.map(
      (feature: { geometry: { type: string; coordinates: unknown } }) => {
        if (!feature.geometry?.coordinates) return feature;

        const coords = feature.geometry.coordinates;
        let simplified: unknown;

        if (feature.geometry.type === 'Polygon') {
          const rings = coords as number[][][];
          simplified = rings.map((ring) => {
            const baseTolerance =
              ring.length > 10000
                ? 0.001
                : ring.length > 5000
                  ? 0.0005
                  : 0.0001;
            const tolerance = baseTolerance * multiplier;
            return simplifyCoordinates(ring, tolerance);
          });
        } else if (feature.geometry.type === 'MultiPolygon') {
          const polygons = coords as number[][][][];
          simplified = polygons.map((polygon) =>
            polygon.map((ring) => {
              const baseTolerance =
                ring.length > 10000
                  ? 0.001
                  : ring.length > 5000
                    ? 0.0005
                    : 0.0001;
              const tolerance = baseTolerance * multiplier;
              return simplifyCoordinates(ring, tolerance);
            })
          );
        } else {
          simplified = coords;
        }

        return {
          ...feature,
          geometry: {
            ...feature.geometry,
            coordinates: simplified,
          },
        };
      }
    ),
  };
}

async function getGovernorateGeoJSON(
  code: string,
  simplifyLevel: 'none' | 'low' | 'medium' | 'high' = 'medium'
) {
  const filePath = path.join(process.cwd(), 'public/data', `${code}.json`);

  // Check if file exists
  if (!fs.existsSync(filePath)) {
    throw new Error(`Governorate file not found: ${code}.json`);
  }

  // Check if file was modified
  const stats = await fs.promises.stat(filePath);
  const fileModified = stats.mtime;
  const cacheKey = code;

  // Check cache
  const cached = cache.get(cacheKey);
  if (cached && cached.lastModified && fileModified <= cached.lastModified) {
    // Return cached simplified version if available, otherwise original
    if (simplifyLevel !== 'none' && cached.simplified[simplifyLevel]) {
      return {
        json: cached.simplified[simplifyLevel].json,
        gzip: cached.simplified[simplifyLevel].gzip,
        lastModified: cached.lastModified,
      };
    }
    return {
      json: cached.json,
      gzip: cached.gzip,
      lastModified: cached.lastModified,
    };
  }

  // Read file
  const fileContent = await readFile(filePath, 'utf8');
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let geojson: any = JSON.parse(fileContent);

  // Simplify if needed
  let outputJSON = fileContent;
  if (simplifyLevel !== 'none') {
    geojson = simplifyGeoJSON(geojson, simplifyLevel);
    outputJSON = JSON.stringify(geojson);
  }

  // Compress
  const gzipped = await gzipAsync(Buffer.from(outputJSON));

  // Update cache
  const cacheEntry: CacheEntry = {
    json: fileContent,
    gzip: await gzipAsync(Buffer.from(fileContent)),
    simplified: {},
    lastModified: fileModified,
  };

  // Pre-simplify and cache common levels
  if (simplifyLevel !== 'none') {
    const simplifiedGeoJSON = simplifyGeoJSON(
      JSON.parse(fileContent),
      simplifyLevel
    );
    const simplifiedJSON = JSON.stringify(simplifiedGeoJSON);
    cacheEntry.simplified[simplifyLevel] = {
      json: simplifiedJSON,
      gzip: await gzipAsync(Buffer.from(simplifiedJSON)),
    };
  }

  cache.set(cacheKey, cacheEntry);

  return {
    json: outputJSON,
    gzip: gzipped,
    lastModified: fileModified,
  };
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const { code: codeParam } = await params;
    const code = codeParam.toUpperCase();

    // Get simplification level from query parameter
    const { searchParams } = new URL(request.url);
    const simplifyLevel =
      (searchParams.get('simplify') as 'none' | 'low' | 'medium' | 'high') ||
      'medium';

    const {
      json,
      gzip: gzipped,
      lastModified,
    } = await getGovernorateGeoJSON(code, simplifyLevel);

    // Check if client accepts gzip encoding
    const acceptEncoding = request.headers.get('accept-encoding') || '';
    const supportsGzip = acceptEncoding.includes('gzip');

    // Get ETag for caching
    const etag = `"${lastModified.getTime()}"`;
    const ifNoneMatch = request.headers.get('if-none-match');

    // Return 304 Not Modified if ETag matches
    if (ifNoneMatch === etag) {
      return new NextResponse(null, {
        status: 304,
        headers: {
          ETag: etag,
          'Cache-Control': 'public, max-age=31536000, immutable',
        },
      });
    }

    // Return compressed version if supported
    if (supportsGzip && gzipped) {
      // Convert Buffer to Uint8Array for NextResponse compatibility
      const gzipArray = new Uint8Array(gzipped);
      return new NextResponse(gzipArray, {
        headers: {
          'Content-Type': 'application/json',
          'Content-Encoding': 'gzip',
          'Content-Length': gzipped.length.toString(),
          'Cache-Control': 'public, max-age=31536000, immutable',
          ETag: etag,
          Vary: 'Accept-Encoding',
        },
      });
    }

    // Fallback to uncompressed
    return new NextResponse(json, {
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'public, max-age=31536000, immutable',
        ETag: etag,
      },
    });
  } catch (error) {
    console.error('Error serving governorate GeoJSON:', error);
    return new NextResponse(
      JSON.stringify({
        error: 'Failed to load governorate GeoJSON data',
        message: error instanceof Error ? error.message : 'Unknown error',
      }),
      {
        status:
          error instanceof Error && error.message.includes('not found')
            ? 404
            : 500,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }
}

// This is a dynamic route that reads from filesystem
export const dynamic = 'force-dynamic';
