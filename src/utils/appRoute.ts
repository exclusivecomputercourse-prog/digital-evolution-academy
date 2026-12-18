export type AppRouteMode = 'lab-root' | 'public-portal';

/**
 * Menentukan apakah pathname saat ini mengarah ke portal publik Android (/public).
 */
export function resolveRouteMode(
  pathname: string = typeof window !== 'undefined' ? window.location.pathname : '/'
): AppRouteMode {
  const normalized = pathname.toLowerCase().replace(/\/+$/, '') || '/';
  return normalized === '/public' || normalized.startsWith('/public/')
    ? 'public-portal'
    : 'lab-root';
}

/**
 * Menyelaraskan manifest PWA dan judul halaman sesuai rute aktif (/ vs /public).
 */
export function syncDocumentForRoute(mode: AppRouteMode): void {
  if (typeof document === 'undefined') return;
  const manifestLink = document.querySelector<HTMLLinkElement>('link[rel="manifest"]');
  if (manifestLink) {
    const nextHref =
      mode === 'public-portal'
        ? '/manifest-public.webmanifest'
        : '/manifest.webmanifest';
    if (manifestLink.getAttribute('href') !== nextHref) {
      manifestLink.setAttribute('href', nextHref);
    }
  }
  document.title =
    mode === 'public-portal'
      ? 'IDS Public — Portal Orang Tua & Siswa'
      : 'IDS World';
}
