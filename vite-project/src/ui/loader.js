// UI Loader Module

/**
 * Show the loading screen
 */
export function showLoader() {
  const loader = document.getElementById('loaderScreen');
  if (loader) loader.style.display = 'flex';
}

/**
 * Hide the loading screen
 */
export function hideLoader() {
  const loader = document.getElementById('loaderScreen');
  if (loader) loader.style.display = 'none';
}

// Make hideLoader available globally for other modules
window.hideLoader = hideLoader;
