const CACHE_TTL_MS = 6 * 60 * 60 * 1000;
const SEARCH_RADIUS_METERS = 5000;
const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
];
const cache = new Map();

let geocodeQueue = Promise.resolve();
let lastGeocodeAt = 0;

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchJson(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    signal: AbortSignal.timeout(12000),
    headers: {
      'User-Agent': 'TrashToTreasure/1.0 (https://github.com/kashacharan91/Trash_To_Treasure)',
      ...options.headers,
    },
  });

  if (!response.ok) {
    throw new Error(`Open data service returned HTTP ${response.status}`);
  }

  const body = await response.text();
  try {
    return JSON.parse(body);
  } catch {
    throw new Error('OpenStreetMap search returned an unexpected response. Please try again shortly.');
  }
}

async function fetchOverpass(query) {
  for (const endpoint of OVERPASS_ENDPOINTS) {
    try {
      return await fetchJson(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ data: query }),
      });
    } catch (error) {
      if (endpoint === OVERPASS_ENDPOINTS[OVERPASS_ENDPOINTS.length - 1]) throw error;
    }
  }
  throw new Error('OpenStreetMap Overpass services are unavailable.');
}

function geocodeCity(city) {
  const lookup = geocodeQueue.then(async () => {
    const wait = Math.max(0, 1000 - (Date.now() - lastGeocodeAt));
    if (wait > 0) await delay(wait);
    lastGeocodeAt = Date.now();

    const params = new URLSearchParams({
      q: `${city}, India`,
      countrycodes: 'in',
      format: 'jsonv2',
      limit: '1',
    });
    const results = await fetchJson(`https://nominatim.openstreetmap.org/search?${params}`, {
      headers: { 'Accept-Language': 'en' },
    });

    return results[0] || null;
  });

  geocodeQueue = lookup.then(() => undefined, () => undefined);
  return lookup;
}

function formatCenter(element) {
  const tags = element.tags || {};
  const position = element.center || element;
  const latitude = Number(position.lat);
  const longitude = Number(position.lon);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;

  const address = [
    tags['addr:housenumber'],
    tags['addr:street'],
    tags['addr:suburb'],
    tags['addr:city'],
  ].filter(Boolean).join(', ');

  return {
    id: `osm-${element.type}-${element.id}`,
    name: tags.name || tags.operator || 'Unnamed recycling point',
    latitude,
    longitude,
    address,
    plasticAccepted: ['yes', 'designated'].includes(tags['recycling:plastic']),
    openingHours: tags.opening_hours || null,
    website: tags.website || null,
    mapUrl: `https://www.openstreetmap.org/${element.type}/${element.id}`,
  };
}

async function findNearbyCenters(city) {
  const normalizedCity = city.trim().replace(/\s+/g, ' ');
  const cacheKey = normalizedCity.toLocaleLowerCase('en-IN');
  const cached = cache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) return cached.value;

  const geocoded = await geocodeCity(normalizedCity);
  if (!geocoded) {
    const error = new Error(`No location found for "${normalizedCity}" in India`);
    error.statusCode = 404;
    throw error;
  }

  const latitude = Number(geocoded.lat);
  const longitude = Number(geocoded.lon);
  const query = [
    '[out:json][timeout:25];',
    '(',
    `nwr(around:${SEARCH_RADIUS_METERS},${latitude},${longitude})["amenity"="recycling"];`,
    ');',
    'out center tags;',
  ].join('\n');

  const data = await fetchOverpass(query);

  const value = {
    city: normalizedCity,
    source: 'OpenStreetMap',
    attribution: '© OpenStreetMap contributors',
    dataUpdatedAt: data.osm3s?.timestamp_osm_base || null,
    searchedAt: new Date().toISOString(),
    centers: (data.elements || []).map(formatCenter).filter(Boolean),
  };

  cache.set(cacheKey, { value, expiresAt: Date.now() + CACHE_TTL_MS });
  return value;
}

module.exports = { findNearbyCenters };
