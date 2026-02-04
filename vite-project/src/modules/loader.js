// Loader control
export function showLoader() {
  const loader = document.getElementById('loaderScreen');
  if (loader) loader.style.display = 'flex';
}
export function hideLoader() {
  const loader = document.getElementById('loaderScreen');
  if (loader) loader.style.display = 'none';
}
