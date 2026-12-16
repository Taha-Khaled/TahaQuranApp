import React from 'react';
import { METHODS, type MethodId } from '../prayer/methods';
import { BottomSheetList, type SheetOption } from '../ui/BottomSheetList';
import { updateSettings, useSettings } from './store';

const OPTIONS: readonly SheetOption<MethodId>[] = METHODS.map(m => ({
  value: m.id,
  title: m.name,
  line: m.region,
}));

export const CALC_METHOD_EXPLANATION =
  'بتغيّر وقت الفجر والعشاء بكام دقيقة. لو في مصر، سيبها على الهيئة المصرية.';

type Props = { visible: boolean; onClose: () => void };

/** «طريقة الحساب» (S26). Saves `AppSettings.prayerMethod` on «تم» only (FR-017, FR-018). */
export function CalcMethodSheet({ visible, onClose }: Props) {
  const { prayerMethod } = useSettings();
  return (
    <BottomSheetList
      visible={visible}
      title="طريقة الحساب"
      explanation={CALC_METHOD_EXPLANATION}
      options={OPTIONS}
      value={prayerMethod}
      onDone={value => {
        updateSettings({ prayerMethod: value });
        onClose();
      }}
      onDismiss={onClose}
    />
  );
}
