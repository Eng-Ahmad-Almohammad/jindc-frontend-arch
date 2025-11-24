import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { promisify } from 'util';
import { gzip } from 'zlib';

const readFile = promisify(fs.readFile);
const gzipAsync = promisify(gzip);

// Cache the GeoJSON in memory to avoid reading from disk on every request
let cachedGeoJSON: string | null = null;
let cachedGzip: Buffer | null = null;
let lastModified: Date | null = null;

async function getGeoJSON() {
  const filePath = path.join(process.cwd(), 'public/data/governorates.json');

  // Check if file was modified
  const stats = await fs.promises.stat(filePath);
  const fileModified = stats.mtime;

  // If file hasn't changed, return cached version
  if (cachedGeoJSON && lastModified && fileModified <= lastModified) {
    return { json: cachedGeoJSON, gzip: cachedGzip };
  }

  // Read and cache the file
  const fileContent = await readFile(filePath, 'utf8');
  const gzipped = await gzipAsync(Buffer.from(fileContent));

  cachedGeoJSON = fileContent;
  cachedGzip = gzipped;
  lastModified = fileModified;

  return { json: fileContent, gzip: gzipped };
}

export async function GET(request: Request) {
  try {
    const { json, gzip: gzipped } = await getGeoJSON();

    // Check if client accepts gzip encoding
    const acceptEncoding = request.headers.get('accept-encoding') || '';
    const supportsGzip = acceptEncoding.includes('gzip');

    // Get ETag for caching
    const etag = `"${lastModified?.getTime() || Date.now()}"`;
    const ifNoneMatch = request.headers.get('if-none-match');

    // Return 304 Not Modified if ETag matches
    if (ifNoneMatch === etag) {
      return new NextResponse(null, {
        status: 304,
        headers: {
          'ETag': etag,
          'Cache-Control': 'public, max-age=31536000, immutable',
        },
      });
    }

    // Return compressed version if supported
    if (supportsGzip && gzipped) {
      const gzipArray = new Uint8Array(gzipped);
      return new NextResponse(gzipArray, {
        headers: {
          'Content-Type': 'application/json',
          'Content-Encoding': 'gzip',
          'Content-Length': gzipped.length.toString(),
          'Cache-Control': 'public, max-age=31536000, immutable',
          'ETag': etag,
          'Vary': 'Accept-Encoding',
        },
      });
    }

    // Fallback to uncompressed
    return new NextResponse(json, {
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'public, max-age=31536000, immutable',
        'ETag': etag,
      },
    });
  } catch (error) {
    console.error('Error serving GeoJSON:', error);
    return new NextResponse(
      JSON.stringify({ error: 'Failed to load GeoJSON data' }),
      {
        status: 500,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }
}

// This is a dynamic route that reads from filesystem
export const dynamic = 'force-dynamic';

