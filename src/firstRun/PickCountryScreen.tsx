import React, { useMemo, useRef, useState } from 'react';
import { locateAndBuildLocation } from '../location/locate';
import { saveLocation } from '../location/store';
import type { PickReason } from '../navigation/types';
import { getCountries, getRegionCode } from '../places/places';
import { LOCATING_LABEL } from './LocationPermissionScreen';
import { PlacePickerList, type PickerRow } from './PlacePickerList';

/** Reason lines above step 1 (FR-018, approved copy). */
export const REASON_TEXT: Record<PickReason, string> = {
  denied: 'مفيش مشكلة، اختار مكانك من القايمة',
  unavailable: 'مقدرناش نحدد موقعك، اختار مكانك من القايمة',
};

type Props = {
  /** Why the picker opened, from the location screen. */
  reason?: PickReason;
  onBack: () => void;
  /** Opens step 2 for the country. */
  onPickCountry: (countryCode: string) => void;
  /** «استخدم موقعي الحالي» found and saved a location (first run: leave it; «احفظ»: return). */
  onLocated: () => void;
};

/** Picker step 1: the country (FR-009, FR-012). Nothing is preselected. */
export function PickCountryScreen({ reason, onBack, onPickCountry, onLocated }: Props) {
  const rows = useMemo<PickerRow[]>(
    () =>
      getCountries(getRegionCode()).map(c => ({
        key: c.code,
        name: c.name,
        searchNames: [c.en],
      })),
    [],
  );
  const [selected, setSelected] = useState<string | null>(null);
  const [localReason, setLocalReason] = useState<PickReason | undefined>(reason);
  const [locating, setLocating] = useState(false);
  const running = useRef(false);

  const locateMe = async () => {
    if (running.current) {
      return;
    }
    running.current = true;
    setLocating(true);
    const result = await locateAndBuildLocation();
    if (result.kind === 'located') {
      saveLocation(result.location);
      onLocated();
      return;
    }
    running.current = false;
    setLocating(false);
    setLocalReason(result.reason);
  };

  return (
    <PlacePickerList
      title="اختار بلدك"
      filterPlaceholder="ابحث عن بلد"
      heading="البلاد"
      emptyText="مفيش بلد بالاسم ده"
      rows={rows}
      selectedKey={selected}
      onSelect={setSelected}
      onBack={onBack}
      onContinue={onPickCountry}
      reason={localReason ? REASON_TEXT[localReason] : undefined}
      useLocation={{
        onPress: () => {
          locateMe();
        },
        busy: locating,
        busyLabel: LOCATING_LABEL,
      }}
    />
  );
}
