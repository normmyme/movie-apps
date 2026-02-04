/**
 * Lazy Loading Utilities
 * Performance optimizations for images and modules
 */

// Cache for loaded modules
const moduleCache = new Map();

/**
 * Lazy load a module only when needed
 * @param {string} modulePath - Path to module
 * @returns {Promise<any>} Module
 */
export async function lazyLoadModule(modulePath) {
  if (moduleCache.has(modulePath)) {
    return moduleCache.get(modulePath);
  }
  
  const module = await import(modulePath);
  moduleCache.set(modulePath, module);
  return module;
}

/**
 * Setup Intersection Observer for lazy loading images
 * Call this after DOM is ready
 */
export function setupLazyImages() {
  // Check for native lazy loading support
  if ('loading' in HTMLImageElement.prototype) {
    // Browser supports native lazy loading
    document.querySelectorAll('img[data-src]').forEach(img => {
      img.src = img.dataset.src;
      img.loading = 'lazy';
    });
    return;
  }
  
  // Fallback: Intersection Observer
  const imageObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target;
        if (img.dataset.src) {
          img.src = img.dataset.src;
          img.removeAttribute('data-src');
        }
        observer.unobserve(img);
      }
    });
  }, {
    rootMargin: '50px 0px', // Load 50px before visible
    threshold: 0.01
  });
  
  document.querySelectorAll('img[data-src]').forEach(img => {
    imageObserver.observe(img);
  });
}

/**
 * Create a lazy-loaded image element
 * @param {string} src - Image source
 * @param {string} alt - Alt text
 * @param {string} className - CSS class
 * @param {string} fallback - Fallback image
 * @returns {HTMLImageElement}
 */
export function createLazyImage(src, alt = '', className = '', fallback = '') {
  const img = document.createElement('img');
  img.className = className;
  img.alt = alt;
  img.loading = 'lazy'; // Native lazy loading
  img.decoding = 'async'; // Non-blocking decode
  
  if (fallback) {
    img.onerror = () => { img.src = fallback; };
  }
  
  // Use data-src for intersection observer fallback
  if ('loading' in HTMLImageElement.prototype) {
    img.src = src;
  } else {
    img.dataset.src = src;
    img.src = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'; // 1x1 transparent
  }
  
  return img;
}

/**
 * Preload critical images
 * @param {string[]} urls - Array of image URLs
 */
export function preloadImages(urls) {
  urls.forEach(url => {
    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = 'image';
    link.href = url;
    document.head.appendChild(link);
  });
}

/**
 * Debounce function for scroll/resize handlers
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in ms
 * @returns {Function}
 */
export function debounce(func, wait = 100) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/**
 * Throttle function for frequent events
 * @param {Function} func - Function to throttle
 * @param {number} limit - Limit in ms
 * @returns {Function}
 */
export function throttle(func, limit = 100) {
  let inThrottle;
  return function executedFunction(...args) {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

/**
 * Request Idle Callback polyfill
 * Run non-critical tasks when browser is idle
 */
export const requestIdleCallback = 
  window.requestIdleCallback || 
  ((cb) => setTimeout(cb, 1));

/**
 * Run task when browser is idle
 * @param {Function} task - Task to run
 */
export function runWhenIdle(task) {
  requestIdleCallback(() => task());
}
