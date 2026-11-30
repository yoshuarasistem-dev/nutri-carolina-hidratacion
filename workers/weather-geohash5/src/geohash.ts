const BASE32 = '0123456789bcdefghjkmnpqrstuvwxyz';

export function encodeGeohash5(lat: number, lon: number, precision = 5): string {
  if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
    throw new RangeError('Latitud fuera de rango [-90, 90]');
  }
  if (!Number.isFinite(lon) || lon < -180 || lon > 180) {
    throw new RangeError('Longitud fuera de rango [-180, 180]');
  }

  let latMin = -90;
  let latMax = 90;
  let lonMin = -180;
  let lonMax = 180;
  let isEven = true;
  let bit = 0;
  let ch = 0;
  let hash = '';

  while (hash.length < precision) {
    if (isEven) {
      const mid = (lonMin + lonMax) / 2;
      if (lon >= mid) {
        ch = (ch << 1) | 1;
        lonMin = mid;
      } else {
        ch = ch << 1;
        lonMax = mid;
      }
    } else {
      const mid = (latMin + latMax) / 2;
      if (lat >= mid) {
        ch = (ch << 1) | 1;
        latMin = mid;
      } else {
        ch = ch << 1;
        latMax = mid;
      }
    }
    isEven = !isEven;
    bit++;
    if (bit === 5) {
      hash += BASE32[ch];
      bit = 0;
      ch = 0;
    }
  }
  return hash;
}

export function decodeGeohashCenter(hash: string): { lat: number; lon: number } {
  const clean = hash.trim().toLowerCase();
  if (!/^[0-9bcdefghjkmnpqrstuvwxyz]{4,8}$/.test(clean)) {
    throw new RangeError('Geohash inválido');
  }
  let latMin = -90;
  let latMax = 90;
  let lonMin = -180;
  let lonMax = 180;
  let isEven = true;

  for (const char of clean) {
    const idx = BASE32.indexOf(char);
    for (let mask = 16; mask >= 1; mask >>= 1) {
      if (isEven) {
        const mid = (lonMin + lonMax) / 2;
        if (idx & mask) lonMin = mid;
        else lonMax = mid;
      } else {
        const mid = (latMin + latMax) / 2;
        if (idx & mask) latMin = mid;
        else latMax = mid;
      }
      isEven = !isEven;
    }
  }
  // Round to 3 decimal places (~110m within the 4.9x4.9 km cell) per MET Norway guidance
  return {
    lat: Number(((latMin + latMax) / 2).toFixed(3)),
    lon: Number(((lonMin + lonMax) / 2).toFixed(3)),
  };
}
