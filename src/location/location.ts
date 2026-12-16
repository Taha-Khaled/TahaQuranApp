/** data-model.md, SavedLocation. Device only; never sent anywhere or put in crash reports. */
export type LocationSource = 'gps' | 'picker';

export type SavedLocation = {
  schemaVersion: 1;
  latitude: number;
  longitude: number;
  placeName: string;
  countryCode: string;
  countryName: string;
  source: LocationSource;
  savedAt: string;
};

const isNumberIn = (value: unknown, min: number, max: number): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max;

const isText = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length > 0;

const isIsoTime = (value: unknown): value is string =>
  typeof value === 'string' &&
  /^\d{4}-\d{2}-\d{2}T/.test(value) &&
  !Number.isNaN(Date.parse(value));

/**
 * Reads the saved location. Never throws. Any missing or invalid field gives null, because a wrong
 * position would give wrong prayer times; first run then shows again (FR-001).
 */
export function parseLocation(raw: string | undefined): SavedLocation | null {
  if (raw === undefined) {
    return null;
  }
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }
  if (typeof data !== 'object' || data === null || Array.isArray(data)) {
    return null;
  }
  const o = data as Record<string, unknown>;
  if (
    o.schemaVersion !== 1 ||
    !isNumberIn(o.latitude, -90, 90) ||
    !isNumberIn(o.longitude, -180, 180) ||
    !isText(o.placeName) ||
    typeof o.countryCode !== 'string' ||
    !/^[A-Z]{2}$/.test(o.countryCode) ||
    !isText(o.countryName) ||
    (o.source !== 'gps' && o.source !== 'picker') ||
    !isIsoTime(o.savedAt)
  ) {
    return null;
  }
  return {
    schemaVersion: 1,
    latitude: o.latitude,
    longitude: o.longitude,
    placeName: o.placeName,
    countryCode: o.countryCode,
    countryName: o.countryName,
    source: o.source,
    savedAt: o.savedAt,
  };
}
