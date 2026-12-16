import React from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { toArabicDigits } from '../lib/digits';
import { useSavedLocation } from '../location/store';
import { isAligned, qiblaAngle, qiblaWords } from '../qibla/qibla';
import { useHeading } from '../qibla/useHeading';
import { useTheme } from '../theme/ThemeProvider';
import { AppText } from '../ui/AppText';
import { Icon } from '../ui/Icon';
import { RoundButton, ScreenHeader } from '../ui/ScreenHeader';
import { CompassDial } from './CompassDial';

export const QIBLA_HINT =
  'امسك الموبايل مفرود، وبعّده عن أي حاجة معدن أو مغناطيس. لو الاتجاه مش ثابت، حرّك الموبايل على شكل رقم ٨ عشان البوصلة تتظبط.';
export const NO_COMPASS_LINE = 'موبايلك مفيهوش بوصلة، استخدم الرقم ده مع أي بوصلة.';
export const ALIGNED_TEXT = 'إنت في اتجاه القبلة';

type Props = {
  /** True while the screen is focused: the sensors run only then (FR-013). */
  active: boolean;
  onBack: () => void;
};

/** «اتجاه القبلة» (S05, FR-012–FR-015). Works offline; the angle needs only the saved place. */
export function QiblaScreen({ active, onBack }: Props) {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const location = useSavedLocation();
  const coords = {
    latitude: location?.latitude ?? 0,
    longitude: location?.longitude ?? 0,
  };
  const { hasCompass, heading, accuracy } = useHeading(coords, active && location !== null);
  const qibla = qiblaAngle(coords);
  const rounded = Math.round(qibla) % 360;
  const aligned = hasCompass && heading !== null && isAligned(heading, qibla);
  const needsCalibration = hasCompass && (accuracy === 'low' || accuracy === 'unreliable');

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <ScreenHeader
        title="اتجاه القبلة"
        titleColor="ink"
        start={<RoundButton icon="back" accessibilityLabel="رجوع" onPress={onBack} />}>
        {location ? (
          <AppText size={13} color={colors.muted}>
            {location.placeName}
          </AppText>
        ) : null}
      </ScreenHeader>
      <ScrollView contentContainerStyle={styles.content}>
        <CompassDial
          qibla={qibla}
          heading={hasCompass ? heading : null}
          size={Math.min(300, width - 40)}
        />
        <View style={styles.angle}>
          <AppText size={34} weight={700} color={colors.primary} style={styles.center}>
            {`${toArabicDigits(rounded)}°`}
          </AppText>
          <AppText size={14} color={colors.muted} style={styles.center}>
            {qiblaWords(qibla)}
          </AppText>
          {hasCompass ? null : (
            <AppText size={14} weight={600} style={[styles.center, styles.noCompass]}>
              {NO_COMPASS_LINE}
            </AppText>
          )}
        </View>
        {aligned ? (
          <View
            accessibilityLiveRegion="polite"
            style={[styles.banner, { backgroundColor: colors.goldbg }]}>
            <Icon name="check" size={24} color={colors.ink} />
            <AppText size={15} weight={600}>
              {ALIGNED_TEXT}
            </AppText>
          </View>
        ) : null}
        <View
          testID="qibla-hint"
          style={[
            styles.hint,
            needsCalibration
              ? [styles.hintStrong, { backgroundColor: colors.tint, borderColor: colors.primary }]
              : { backgroundColor: colors.card, borderColor: colors.border },
          ]}>
          <Icon name="warning" size={22} color={colors.primary} />
          <AppText
            size={13}
            weight={needsCalibration ? 600 : 400}
            color={needsCalibration ? colors.ink : colors.muted}
            style={styles.hintText}>
            {QIBLA_HINT}
          </AppText>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingTop: 16, paddingBottom: 24 },
  center: { textAlign: 'center' },
  angle: { marginTop: 20, marginHorizontal: 20 },
  noCompass: { marginTop: 8 },
  banner: {
    marginTop: 18,
    marginHorizontal: 20,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  hint: {
    marginTop: 12,
    marginHorizontal: 20,
    borderWidth: 1,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 16,
    flexDirection: 'row',
    gap: 12,
  },
  /** Calibration needed (US3 scenario 4): a thicker primary border. */
  hintStrong: { borderWidth: 2 },
  hintText: { flex: 1, lineHeight: 22 },
});
