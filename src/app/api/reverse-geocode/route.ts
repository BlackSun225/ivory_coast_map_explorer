import { NextRequest, NextResponse } from 'next/server';

/**
 * Server-side proxy for Nominatim reverse geocoding.
 *
 * We proxy instead of calling Nominatim directly from the browser because
 * their usage policy (https://operations.osmfoundation.org/policies/nominatim/)
 * asks for a real, identifying User-Agent (browsers don't let JS set that
 * header), caps usage at ~1 req/sec, and prefers requests not be fired
 * directly from an arbitrary client-side origin.
 */

export const dynamic = 'force-dynamic';

const NOMINATIM_URL = 'https://nominatim.openstreetmap.org/reverse';
const USER_AGENT = 'ivory-coast-map-explorer/0.1 (learning project; contact: yohananchris@gmail.com)';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const lat = searchParams.get('lat');
  const lon = searchParams.get('lon');

  if (!lat || !lon) {
    return NextResponse.json({ error: 'lat and lon query params are required' }, { status: 400 });
  }

  const upstream = new URL(NOMINATIM_URL);
  upstream.searchParams.set('format', 'jsonv2');
  upstream.searchParams.set('lat', lat);
  upstream.searchParams.set('lon', lon);
  upstream.searchParams.set('addressdetails', '1');
  upstream.searchParams.set('extratags', '1');
  upstream.searchParams.set('namedetails', '1');
  upstream.searchParams.set('zoom', '18');

  try {
    const res = await fetch(upstream.toString(), {
      headers: { 'User-Agent': USER_AGENT, 'Accept-Language': 'fr,en' },
      // Nominatim's free instance asks for max 1 req/sec; avoid caching
      // stale results while still not hammering it on rapid re-clicks.
      next: { revalidate: 30 },
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: `Nominatim responded with ${res.status}` },
        { status: 502 }
      );
    }

    const data = await res.json();
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json(
      { error: 'Failed to reach Nominatim', detail: String(err) },
      { status: 502 }
    );
  }
}
