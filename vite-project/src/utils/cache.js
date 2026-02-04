/**
 * Advanced Caching Utilities
 * Memory + LocalStorage caching with TTL
 */

// In-memory cache with TTL
const memoryCache = new Map();

// Default TTL: 5 minutes
const DEFAULT_TTL = 5 * 60 * 1000;

/**
 * Cache entry structure
 * @typedef {Object} CacheEntry
 * @property {any} data - Cached data
 * @property {number} expires - Expiration timestamp
 */

/**
 * Set item in memory cache with TTL
 * @param {string} key - Cache key
 * @param {any} data - Data to cache
 * @param {number} ttl - Time to live in ms
 */
export function setMemoryCache(key, data, ttl = DEFAULT_TTL) {
  memoryCache.set(key, {
    data,
    expires: Date.now() + ttl
  });
}

/**
 * Get item from memory cache
 * @param {string} key - Cache key
 * @returns {any|null} Cached data or null
 */
export function getMemoryCache(key) {
  const entry = memoryCache.get(key);
  if (!entry) return null;
  
  if (Date.now() > entry.expires) {
    memoryCache.delete(key);
    return null;
  }
  
  return entry.data;
}

/**
 * Clear expired entries from memory cache
 */
export function cleanMemoryCache() {
  const now = Date.now();
  for (const [key, entry] of memoryCache.entries()) {
    if (now > entry.expires) {
      memoryCache.delete(key);
    }
  }
}

/**
 * Set item in localStorage with TTL
 * @param {string} key - Cache key
 * @param {any} data - Data to cache
 * @param {number} ttl - Time to live in ms
 */
export function setLocalCache(key, data, ttl = DEFAULT_TTL) {
  try {
    const entry = {
      data,
      expires: Date.now() + ttl
    };
    localStorage.setItem(`cache_${key}`, JSON.stringify(entry));
  } catch (e) {
    // Storage full - clear old entries
    cleanLocalCache();
  }
}

/**
 * Get item from localStorage
 * @param {string} key - Cache key
 * @returns {any|null} Cached data or null
 */
export function getLocalCache(key) {
  try {
    const raw = localStorage.getItem(`cache_${key}`);
    if (!raw) return null;
    
    const entry = JSON.parse(raw);
    if (Date.now() > entry.expires) {
      localStorage.removeItem(`cache_${key}`);
      return null;
    }
    
    return entry.data;
  } catch (e) {
    return null;
  }
}

/**
 * Clear expired entries from localStorage
 */
export function cleanLocalCache() {
  const now = Date.now();
  const keysToRemove = [];
  
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key?.startsWith('cache_')) {
      try {
        const entry = JSON.parse(localStorage.getItem(key));
        if (now > entry.expires) {
          keysToRemove.push(key);
        }
      } catch (e) {
        keysToRemove.push(key);
      }
    }
  }
  
  keysToRemove.forEach(key => localStorage.removeItem(key));
}

/**
 * Unified cache - checks memory first, then localStorage
 * @param {string} key - Cache key
 * @param {Function} fetcher - Async function to fetch data if not cached
 * @param {number} ttl - Time to live in ms
 * @returns {Promise<any>} Data
 */
export async function cachedFetch(key, fetcher, ttl = DEFAULT_TTL) {
  // Check memory cache first (fastest)
  let data = getMemoryCache(key);
  if (data !== null) return data;
  
  // Check localStorage (persisted)
  data = getLocalCache(key);
  if (data !== null) {
    // Restore to memory cache
    setMemoryCache(key, data, ttl);
    return data;
  }
  
  // Fetch fresh data
  data = await fetcher();
  
  // Store in both caches
  setMemoryCache(key, data, ttl);
  setLocalCache(key, data, ttl);
  
  return data;
}

/**
 * Batch cache for user data
 * Reduces Firebase reads by caching user profiles
 */
const userDataCache = new Map();
const USER_CACHE_TTL = 10 * 60 * 1000; // 10 minutes

export function getCachedUser(userId) {
  const entry = userDataCache.get(userId);
  if (!entry) return null;
  if (Date.now() > entry.expires) {
    userDataCache.delete(userId);
    return null;
  }
  return entry.data;
}

export function setCachedUser(userId, data) {
  userDataCache.set(userId, {
    data,
    expires: Date.now() + USER_CACHE_TTL
  });
}

/**
 * Preload and cache images
 * @param {string[]} urls - Image URLs to preload
 * @returns {Promise<void>}
 */
export function preloadAndCacheImages(urls) {
  return Promise.all(
    urls.map(url => new Promise((resolve) => {
      const img = new Image();
      img.onload = resolve;
      img.onerror = resolve; // Don't fail on error
      img.src = url;
    }))
  );
}

// Clean caches periodically
setInterval(() => {
  cleanMemoryCache();
}, 60000); // Every minute
