import React, { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { locateAndBuildLocation } from '../location/locate';
import { saveLocation } from '../location/store';
import type { PickReason } from '../navigation/types';
import { useTheme } from '../theme/ThemeProvider';
import { PrimaryButton, SecondaryButton } from '../ui/Buttons';
import { Icon } from '../ui/Icon';
import { FirstRunLayout } from './FirstRunLayout';

export const LOCATING_LABEL = 'بندوّر على موقعك…';

type Props = {
  /** The location is saved; leave first run. */
  onLocated: () => void;
  /**
   * Opens the picker, with the reason when the phone's location could not be used.
   * Not given until the picker exists (User Story 2): the button is then disabled.
   */
  onPickManually?: (reason?: PickReason) => void;
};

/** S21: asks for the location; the picker is the way out (FR-005, FR-006, FR-007). */
export function LocationPermissionScreen({ onLocated, onPickManually }: Props) {
  const { colors } = useTheme();
  const [busy, setBusy] = useState(false);
  // A ref as well as state, so two quick taps cannot start two requests.
  const running = useRef(false);

  const allow = async () => {
    if (running.current) {
      return;
    }
    running.current = true;
    setBusy(true);
    const result = await locateAndBuildLocation();
    if (result.kind === 'located') {
      saveLocation(result.location);
      onLocated();
      return;
    }
    running.current = false;
    setBusy(false);
    onPickManually?.(result.reason);
  };

  return (
    <FirstRunLayout
      art={
        <View style={[styles.outer, { backgroundColor: colors.tint }]}>
          <View
            style={[
              styles.inner,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}>
            <Icon name="pin" size={44} color={colors.primary} strokeWidth={1.6} />
          </View>
        </View>
      }
      title="محتاجين نعرف مدينتك"
      titleSize={24}
      line="عشان نحسب مواقيت الصلاة واتجاه القبلة بدقة. موقعك بيفضل على موبايلك ومش بيتبعت لأي حد."
      step={1}
      footerGap={10}>
      <PrimaryButton
        label="اسمح بالموقع"
        busy={busy}
        busyLabel={LOCATING_LABEL}
        onPress={() => {
          allow();
        }}
      />
      <SecondaryButton
        label="اختار المدينة بنفسك"
        disabled={busy || onPickManually === undefined}
        onPress={() => onPickManually?.()}
      />
    </FirstRunLayout>
  );
}

const styles = StyleSheet.create({
  outer: {
    width: 140,
    height: 140,
    borderRadius: 70,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inner: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
