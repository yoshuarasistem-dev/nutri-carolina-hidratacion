import { decodeGeohashCenter, encodeGeohash5 } from './geohash.ts';

export interface Env {
  MET_USER_AGENT?: string;
  CACHE_TTL_SECONDS?: string;
}

export interface WeatherPayload {
  geohash5: string;
  tempC: number;
  humidityPct: number;
  symbolCode: string;
  hydrationContextNote: string;
  attribution: string;
  sourceUrl: string;
  cached: boolean;
  updatedAtUtc: string;
}

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

function buildGentleNote(tempC: number, humidityPct: number): string {
  if (tempC >= 30) {
    return 'Día muy cálido: ten agua fresca cerca y haz pausas breves para escuchar tu sed.';
  }
  if (tempC >= 24) {
    return 'Clima cálido: ofrecer sorbos constantes durante el día se siente más cómodo.';
  }
  if (humidityPct <= 35) {
    return 'Ambiente seco: aunque no sientas calor fuerte, ten tu vaso o botella a la mano.';
  }
  return 'Clima templado: acompaña tu día con sorbos tranquilos conforme a tu sed.';
}

export async function handleWeatherRequest(
  request: Request,
  env: Env,
  deps?: {
    fetchImpl?: typeof fetch;
    cache?: {
      match(req: Request): Promise<Response | undefined>;
      put(req: Request, res: Response): Promise<void>;
    };
  },
): Promise<Response> {
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }
  if (request.method !== 'GET') {
    return new Response(JSON.stringify({ error: 'Método no permitido' }), {
      status: 405,
      headers: { ...CORS_HEADERS, 'Content-Type': 'application/json; charset=utf-8' },
    });
  }

  const url = new URL(request.url);
  if (url.pathname === '/health') {
    return new Response(JSON.stringify({ ok: true, provider: 'MET Norway CC BY 4.0' }), {
      status: 200,
      headers: { ...CORS_HEADERS, 'Content-Type': 'application/json; charset=utf-8' },
    });
  }

  let geohash5 = '';
  try {
    const ghParam = url.searchParams.get('geohash');
    if (ghParam) {
      geohash5 = ghParam.trim().toLowerCase().slice(0, 5);
      decodeGeohashCenter(geohash5);
    } else {
      const lat = Number(url.searchParams.get('lat'));
      const lon = Number(url.searchParams.get('lon'));
      if (!url.searchParams.has('lat') || !url.searchParams.has('lon')) {
        return new Response(
          JSON.stringify({ error: 'Proporciona lat/lon o geohash (precisión 5)' }),
          {
            status: 400,
            headers: { ...CORS_HEADERS, 'Content-Type': 'application/json; charset=utf-8' },
          },
        );
      }
      geohash5 = encodeGeohash5(lat, lon, 5);
    }
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Parámetros inválidos' }),
      {
        status: 400,
        headers: { ...CORS_HEADERS, 'Content-Type': 'application/json; charset=utf-8' },
      },
    );
  }

  const cacheApi =
    deps?.cache ??
    (typeof caches !== 'undefined'
      ? (caches as unknown as { default?: Cache }).default
      : undefined);
  const cacheKey = new Request(`https://cache.nutricarolina.local/weather/${geohash5}`);
  if (cacheApi) {
    const hit = await cacheApi.match(cacheKey);
    if (hit) {
      const body = (await hit.json()) as WeatherPayload;
      return new Response(JSON.stringify({ ...body, cached: true }), {
        status: 200,
        headers: {
          ...CORS_HEADERS,
          'Content-Type': 'application/json; charset=utf-8',
          'X-Cache': 'HIT',
          'X-Geohash5': geohash5,
        },
      });
    }
  }

  const center = decodeGeohashCenter(geohash5);
  const userAgent =
    env.MET_USER_AGENT?.trim() ||
    'NutriCarolinaHidratacion/1.0 (+https://instagram.com/nutriologacarolinaa)';
  const fetchFn = deps?.fetchImpl ?? fetch;

  const metUrl = `https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${center.lat}&lon=${center.lon}`;
  const upstream = await fetchFn(metUrl, {
    headers: {
      'User-Agent': userAgent,
      Accept: 'application/json',
    },
  });

  if (!upstream.ok) {
    return new Response(
      JSON.stringify({
        error: 'Servicio meteorológico temporalmente no disponible',
        status: upstream.status,
      }),
      {
        status: 502,
        headers: { ...CORS_HEADERS, 'Content-Type': 'application/json; charset=utf-8' },
      },
    );
  }

  const metJson = (await upstream.json()) as {
    properties?: {
      timeseries?: Array<{
        time?: string;
        data?: {
          instant?: {
            details?: {
              air_temperature?: number;
              relative_humidity?: number;
            };
          };
          next_1_hours?: { summary?: { symbol_code?: string } };
        };
      }>;
    };
  };

  const first = metJson.properties?.timeseries?.[0];
  const tempC = Number((first?.data?.instant?.details?.air_temperature ?? 22).toFixed(1));
  const humidityPct = Math.round(first?.data?.instant?.details?.relative_humidity ?? 50);
  const symbolCode = first?.data?.next_1_hours?.summary?.symbol_code ?? 'partlycloudy_day';

  const payload: WeatherPayload = {
    geohash5,
    tempC,
    humidityPct,
    symbolCode,
    hydrationContextNote: buildGentleNote(tempC, humidityPct),
    attribution: 'Datos climáticos de MET Norway (CC BY 4.0)',
    sourceUrl: 'https://www.met.no/',
    cached: false,
    updatedAtUtc: new Date().toISOString(),
  };

  const ttl = Math.max(300, Number(env.CACHE_TTL_SECONDS ?? 3600) || 3600);
  const jsonResponse = new Response(JSON.stringify(payload), {
    status: 200,
    headers: {
      ...CORS_HEADERS,
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': `public, max-age=${ttl}`,
      'X-Cache': 'MISS',
      'X-Geohash5': geohash5,
    },
  });

  if (cacheApi) {
    await cacheApi.put(cacheKey, jsonResponse.clone());
  }

  return jsonResponse;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    return handleWeatherRequest(request, env);
  },
};
