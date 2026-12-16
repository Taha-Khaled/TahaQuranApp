import { getPlacesFile, type Country, type Place } from './places';

const EARTH_RADIUS_KM = 6371;
const toRad = (deg: number) => (deg * Math.PI) / 180;

/** Great-circle distance in km. */
export function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(a)));
}

/**
 * The place whose coordinates are closest to the position, across every country (research R6).
 * Only its name is shown; the saved coordinates stay the phone's own (FR-006).
 */
export function nearestPlace(
  lat: number,
  lon: number,
  countries: Country[] = getPlacesFile().countries,
): { country: Country; place: Place } {
  let best: { country: Country; place: Place } | null = null;
  let bestKm = Infinity;
  for (const country of countries) {
    for (const place of country.places) {
      const km = haversineKm(lat, lon, place.lat, place.lon);
      if (km < bestKm) {
        bestKm = km;
        best = { country, place };
      }
    }
  }
  if (best === null) {
    throw new Error('nearestPlace: no places');
  }
  return best;
}
