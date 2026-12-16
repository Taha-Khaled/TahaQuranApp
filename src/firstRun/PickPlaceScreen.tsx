import React, { useMemo, useState } from 'react';
import { saveLocation } from '../location/store';
import type { PickerMode } from '../navigation/types';
import { getCountry } from '../places/places';
import { PlacePickerList, type PickerRow } from './PlacePickerList';

/** Step 2 copy (FR-018): Egypt has governorates, other countries regions. */
const COPY = {
  egypt: {
    title: 'اختار محافظتك',
    filterPlaceholder: 'ابحث عن محافظة',
    heading: 'المحافظات',
    emptyText: 'مفيش محافظة بالاسم ده',
  },
  other: {
    title: 'اختار منطقتك',
    filterPlaceholder: 'ابحث عن منطقة',
    heading: 'المناطق',
    emptyText: 'مفيش منطقة بالاسم ده',
  },
} as const;

type Props = {
  countryCode: string;
  /** `save`: the button reads «احفظ» (FR-019). Default first run. */
  mode?: PickerMode;
  onBack: () => void;
  /** The place is saved: leave first run, or return to the opener in «احفظ» mode. */
  onDone: () => void;
};

/**
 * Picker step 2: the governorate or region (FR-010, FR-012). Saves the capital's coordinates
 * with source `picker` (FR-017).
 */
export function PickPlaceScreen({ countryCode, mode = 'firstRun', onBack, onDone }: Props) {
  const country = getCountry(countryCode);
  const places = useMemo(() => country?.places ?? [], [country]);
  const rows = useMemo<PickerRow[]>(
    () =>
      places.map((p, i) => ({
        key: String(i),
        name: p.name,
        searchNames: [p.en, ...p.alt],
      })),
    [places],
  );
  const [selected, setSelected] = useState<string | null>(null);

  const finish = (key: string) => {
    const place = places[Number(key)];
    if (country === undefined || place === undefined) {
      return;
    }
    saveLocation({
      latitude: place.lat,
      longitude: place.lon,
      placeName: place.name,
      countryCode: country.code,
      countryName: country.name,
      source: 'picker',
    });
    onDone();
  };

  return (
    <PlacePickerList
      {...(countryCode === 'EG' ? COPY.egypt : COPY.other)}
      rows={rows}
      selectedKey={selected}
      onSelect={setSelected}
      onBack={onBack}
      onContinue={finish}
      continueLabel={mode === 'save' ? 'احفظ' : undefined}
    />
  );
}
