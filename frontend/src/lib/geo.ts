/* Privacy-first 25 km radius Haversine helpers.
   Distance is calculated 100% locally in the browser; GPS coordinates never leave the device. */

export const POPUP_SEEN_KEY = 'rdh_geo_popup_seen_v1';

export function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

export function hasSeenGeoPopupThisSession(): boolean {
  try {
    return sessionStorage.getItem(POPUP_SEEN_KEY) === '1';
  } catch {
    return false;
  }
}

export function markGeoPopupSeen(): void {
  try {
    sessionStorage.setItem(POPUP_SEEN_KEY, '1');
  } catch {
    // ignore storage errors
  }
}

export function clearGeoPopupSeen(): void {
  try {
    sessionStorage.removeItem(POPUP_SEEN_KEY);
  } catch {
    // ignore storage errors
  }
}
