import { NextRequest, NextResponse } from 'next/server';

/**
 * Server-side proxy for the Overpass API. Returns named features (POIs,
 * shops, buildings, roads...) within `radius` meters of a clicked point.
 *
 * Proxying keeps the Overpass QL query text out of the client bundle, lets us
 * set a reasonable timeout, and gives us one place to swap the Overpass
 * endpoint (e.g. to a self-hosted instance) later.
 */

export const dynamic = 'force-dynamic';

const OVERPASS_URL = 'https://overpass-api.de/api/interpreter';

interface OverpassElement {
  type: 'node' | 'way' | 'relation';
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const lat = parseFloat(searchParams.get('lat') ?? '');
  const lon = parseFloat(searchParams.get('lon') ?? '');
  const radius = Math.min(parseInt(searchParams.get('radius') ?? '75', 10) || 75, 300);

  if (Number.isNaN(lat) || Number.isNaN(lon)) {
    return NextResponse.json({ error: 'lat and lon query params are required' }, { status: 400 });
  }

  const query = `
    [out:json][timeout:15];
    (
      node(around:${radius},${lat},${lon})["name"];
      way(around:${radius},${lat},${lon})["name"];
    );
    out center 20;
  `;

  try {
    const res = await fetch(OVERPASS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' },
      body: query,
      signal: AbortSignal.timeout(15000),
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: `Overpass responded with ${res.status}` },
        { status: 502 }
      );
    }

    const data: { elements: OverpassElement[] } = await res.json();

    const features = data.elements
      .filter((el) => el.tags?.name)
      .map((el) => {
        const elLat = el.lat ?? el.center?.lat ?? lat;
        const elLon = el.lon ?? el.center?.lon ?? lon;
        const kindEntry = Object.entries(el.tags ?? {}).find(([key]) =>
          ['amenity', 'shop', 'tourism', 'leisure', 'building', 'office', 'highway'].includes(key)
        );
        return {
          id: el.id,
          name: el.tags!.name,
          kind: kindEntry ? `${kindEntry[0]}=${kindEntry[1]}` : 'unclassified',
          lat: elLat,
          lon: elLon,
          tags: el.tags ?? {},
        };
      });

    return NextResponse.json({ features });
  } catch (err) {
    return NextResponse.json(
      { error: 'Failed to reach Overpass', detail: String(err) },
      { status: 502 }
    );
  }
}
