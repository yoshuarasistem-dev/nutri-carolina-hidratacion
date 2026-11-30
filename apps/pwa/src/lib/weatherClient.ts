export interface CityPreset {
  id: string;
  name: string;
  lat: number;
  lon: number;
  typicalTempC: number;
  typicalNote: string;
}

export interface WeatherContext {
  cityLabel: string;
  tempC: number;
  humidityPct: number;
  note: string;
  attribution: string;
  isLiveProxy: boolean;
}

export const MEXICO_CITIES: CityPreset[] = [
  {
    id: 'guadalajara',
    name: 'Guadalajara, Jal.',
    lat: 20.6597,
    lon: -103.3496,
    typicalTempC: 25,
    typicalNote: 'Clima templado a cálido: ten agua fresca cerca durante el día.',
  },
  {
    id: 'cdmx',
    name: 'Ciudad de México',
    lat: 19.4326,
    lon: -99.1332,
    typicalTempC: 22,
    typicalNote: 'Altitud y aire seco: ofrece sorbos tranquilos aunque no sientas calor intenso.',
  },
  {
    id: 'monterrey',
    name: 'Monterrey, N.L.',
    lat: 25.6866,
    lon: -100.3161,
    typicalTempC: 29,
    typicalNote: 'Ambiente cálido: haz pausas frecuentes para escuchar tu sed.',
  },
  {
    id: 'cancun',
    name: 'Cancún / Caribe',
    lat: 21.1619,
    lon: -86.8515,
    typicalTempC: 29,
    typicalNote: 'Calor y humedad costera: acompaña tus actividades con hidratación constante.',
  },
  {
    id: 'merida',
    name: 'Mérida, Yuc.',
    lat: 20.9674,
    lon: -89.5926,
    typicalTempC: 32,
    typicalNote: 'Calor intenso: prioriza sombra, pausas y agua fresca disponible.',
  },
  {
    id: 'puebla',
    name: 'Puebla, Pue.',
    lat: 19.0414,
    lon: -98.2063,
    typicalTempC: 22,
    typicalNote: 'Clima agradable y seco: acompaña tus comidas y jornadas con calma.',
  },
];

export async function fetchWeatherContextOnDemand(
  cityId: string,
): Promise<WeatherContext> {
  const city = MEXICO_CITIES.find((c) => c.id === cityId) ?? MEXICO_CITIES[0];
  const proxyBase = import.meta.env.VITE_WEATHER_PROXY_URL as string | undefined;

  if (proxyBase && proxyBase.trim().length > 0) {
    try {
      const cleanBase = proxyBase.replace(/\/$/, '');
      const res = await fetch(`${cleanBase}/weather?lat=${city.lat}&lon=${city.lon}`);
      if (res.ok) {
        const data = (await res.json()) as {
          tempC: number;
          humidityPct: number;
          hydrationContextNote: string;
          attribution: string;
        };
        return {
          cityLabel: city.name,
          tempC: data.tempC,
          humidityPct: data.humidityPct,
          note: data.hydrationContextNote,
          attribution: data.attribution || 'Datos climáticos de MET Norway (CC BY 4.0)',
          isLiveProxy: true,
        };
      }
    } catch {
      // Fallback to offline seasonal city guide cleanly without blocking UI
    }
  }

  return {
    cityLabel: city.name,
    tempC: city.typicalTempC,
    humidityPct: 48,
    note: city.typicalNote,
    attribution: 'Referencia local offline · Conecta proxy MET Norway (CC BY 4.0)',
    isLiveProxy: false,
  };
}
