import assert from 'node:assert/strict';
import test from 'node:test';
import { decodeGeohashCenter, encodeGeohash5 } from '../src/geohash.ts';
import { handleWeatherRequest } from '../src/index.ts';

test('encodeGeohash5 produces valid 5-char Geohash for Guadalajara with ~5km bounds', () => {
  const lat = 20.6597;
  const lon = -103.3496;
  const gh = encodeGeohash5(lat, lon, 5);
  assert.equal(gh.length, 5);
  assert.match(gh, /^[0-9bcdefghjkmnpqrstuvwxyz]{5}$/);

  const center = decodeGeohashCenter(gh);
  assert.ok(Math.abs(center.lat - lat) < 0.05);
  assert.ok(Math.abs(center.lon - lon) < 0.05);
});

test('Worker caches by Geohash-5, sends MET User-Agent, and returns CC BY 4.0 attribution', async () => {
  const store = new Map();
  const mockCache = {
    async match(req) {
      return store.get(req.url)?.clone();
    },
    async put(req, res) {
      store.set(req.url, res.clone());
    },
  };

  let upstreamCalls = 0;
  let capturedUserAgent = '';
  const mockFetch = async (_url, init) => {
    upstreamCalls++;
    capturedUserAgent = init?.headers?.['User-Agent'] ?? '';
    return new Response(
      JSON.stringify({
        properties: {
          timeseries: [
            {
              time: '2026-11-29T18:00:00Z',
              data: {
                instant: { details: { air_temperature: 27.4, relative_humidity: 41 } },
                next_1_hours: { summary: { symbol_code: 'clearsky_day' } },
              },
            },
          ],
        },
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } },
    );
  };

  const env = { MET_USER_AGENT: 'NutriCarolinaTest/1.0 (contacto@ejemplo.mx)' };

  // First call: cache MISS
  const res1 = await handleWeatherRequest(
    new Request('https://worker.test/weather?lat=20.6597&lon=-103.3496'),
    env,
    { fetchImpl: mockFetch, cache: mockCache },
  );
  assert.equal(res1.status, 200);
  const body1 = await res1.json();
  assert.equal(upstreamCalls, 1);
  assert.equal(capturedUserAgent, 'NutriCarolinaTest/1.0 (contacto@ejemplo.mx)');
  assert.equal(body1.cached, false);
  assert.equal(body1.tempC, 27.4);
  assert.match(body1.attribution, /MET Norway \(CC BY 4\.0\)/);

  // Second call from nearby point inside same Geohash-5 cell: cache HIT
  const res2 = await handleWeatherRequest(
    new Request('https://worker.test/weather?lat=20.6601&lon=-103.3492'),
    env,
    { fetchImpl: mockFetch, cache: mockCache },
  );
  assert.equal(res2.status, 200);
  const body2 = await res2.json();
  assert.equal(upstreamCalls, 1);
  assert.equal(body2.cached, true);
  assert.equal(body2.geohash5, body1.geohash5);
});
