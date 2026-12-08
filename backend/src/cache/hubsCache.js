const cache = new Map();
const HUBS_CACHE_KEY = 'hubs:all';
const HUBS_TTL_MS = 60 * 1000;

function getHubs() {
  const entry = cache.get(HUBS_CACHE_KEY);
  if (!entry || entry.expiresAt <= Date.now()) {
    cache.delete(HUBS_CACHE_KEY);
    return null;
  }
  return entry.value;
}

function setHubs(value) {
  cache.set(HUBS_CACHE_KEY, { value, expiresAt: Date.now() + HUBS_TTL_MS });
}

function invalidateHubs() {
  cache.delete(HUBS_CACHE_KEY);
}

module.exports = { getHubs, setHubs, invalidateHubs, HUBS_CACHE_KEY, HUBS_TTL_MS };
