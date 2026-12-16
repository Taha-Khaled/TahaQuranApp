import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { ThemeProvider } from '../theme/ThemeProvider';
import { AppText } from '../ui/AppText';
import { Icon } from '../ui/Icon';
import type { PrayerKey } from '../prayer/times';
import { AdhanArt } from './AdhanArt';
import { ADHAN_LINES } from './lines';
import { MUTE_ADHAN, STOP_ADHAN } from './copy';
import TahaAdhan from './NativeTahaAdhan';
import type { PlanEntry } from './plan';

type Current = { entry: PlanEntry; startedAt: number; muted: boolean };

/** S15 colors per prayer, the same in light and dark (FR-009). */
type Palette = {
  sky: string;
  ink: string;
  soft: string;
  accent: string;
  button: string;
  buttonInk: string;
  border: string;
  muteInk: string;
};

export const ADHAN_PALETTES: Readonly<Record<PrayerKey, Palette>> = {
  fajr: {
    sky: '#17130E',
    ink: '#F1EADA',
    soft: '#C9BBA0',
    accent: '#E0B866',
    button: '#C9A04A',
    buttonInk: '#17130E',
    border: '#5A4A30',
    muteInk: '#E0B866',
  },
  dhuhr: {
    sky: '#F6EBCF',
    ink: '#241A0D',
    soft: '#5E5442',
    accent: '#8A6420',
    button: '#241A0D',
    buttonInk: '#F3DFA8',
    border: '#C9A04A',
    muteInk: '#8A6420',
  },
  asr: {
    sky: '#EBCB8B',
    ink: '#2A1D0A',
    soft: '#5A4320',
    accent: '#6E4A12',
    button: '#2A1D0A',
    buttonInk: '#F6E2AE',
    border: '#8C6A2E',
    muteInk: '#2A1D0A',
  },
  maghrib: {
    sky: '#3B1E1C',
    ink: '#FBEDE4',
    soft: '#E5BFAE',
    accent: '#F2A065',
    button: '#F2A065',
    buttonInk: '#3B1E1C',
    border: '#7A3E30',
    muteInk: '#F2A065',
  },
  isha: {
    sky: '#121316',
    ink: '#EDEAE3',
    soft: '#A9A599',
    accent: '#E0B866',
    button: '#C9A04A',
    buttonInk: '#121316',
    border: '#3A3B42',
    muteInk: '#E0B866',
  },
};

function readCurrent(): Current | null {
  const text = TahaAdhan.getCurrentAdhan();
  if (!text) {
    return null;
  }
  try {
    const value = JSON.parse(text) as Current;
    return value.entry?.screen ? value : null;
  } catch {
    return null;
  }
}

/** S15 content (FR-009, FR-010, FR-012). Renders nothing when no adhan is playing. */
export function AdhanContent() {
  const [current, setCurrent] = useState<Current | null>(readCurrent);

  useEffect(() => {
    const sub = TahaAdhan.onAdhanEnded(() => setCurrent(null));
    return () => sub.remove();
  }, []);

  const screen = current?.entry.screen;
  if (!current || !screen) {
    return null;
  }
  const colors = ADHAN_PALETTES[screen.prayer];
  const line = ADHAN_LINES[screen.prayer];
  const isFajr = screen.prayer === 'fajr';

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.sky }]}>
      <View style={styles.top}>
        <AppText size={56} color={colors.ink} style={styles.time}>
          {screen.time}{' '}
          <AppText size={22} color={colors.ink}>
            {screen.suffix}
          </AppText>
        </AppText>
        <AppText size={14} color={colors.soft}>
          {screen.dateLine}
        </AppText>
      </View>
      <View style={styles.middle}>
        <AdhanArt
          prayer={screen.prayer}
          label={`مسجد وقت صلاة ${screen.name}`}
        />
        <AppText size={16} color={colors.soft} style={styles.lead}>
          حان الآن موعد
        </AppText>
        <AppText
          variant="adhkar"
          weight={700}
          size={46}
          color={colors.accent}
          style={styles.name}
        >
          {`صلاة ${screen.name}`}
        </AppText>
        <AppText
          variant="adhkar"
          size={isFajr ? 20 : 19}
          color={colors.accent}
          style={isFajr ? null : styles.verse}
        >
          {line.text}
        </AppText>
        {line.source ? (
          <AppText size={12} color={colors.soft}>
            {line.source}
          </AppText>
        ) : null}
        <View style={styles.place}>
          <Icon name="pin" size={14} color={colors.soft} />
          <AppText size={14} color={colors.soft}>
            {screen.place}
          </AppText>
        </View>
      </View>
      <View style={styles.buttons}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={STOP_ADHAN}
          onPress={() => TahaAdhan.stopAdhan()}
          style={[styles.stop, { backgroundColor: colors.button }]}
        >
          <AppText size={18} weight={700} color={colors.buttonInk}>
            {STOP_ADHAN}
          </AppText>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={MUTE_ADHAN}
          accessibilityState={{ disabled: current.muted }}
          disabled={current.muted}
          onPress={() => {
            TahaAdhan.muteAdhan();
            setCurrent({ ...current, muted: true });
          }}
          style={[
            styles.mute,
            { borderColor: colors.border },
            current.muted && styles.muted,
          ]}
        >
          <AppText size={15} color={colors.muteInk}>
            {MUTE_ADHAN}
          </AppText>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

/** The `TahaAdhan` root component shown by AdhanActivity over the lock screen (research R5). */
export function AdhanScreen() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AdhanContent />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    paddingHorizontal: 28,
    paddingTop: 56,
    paddingBottom: 40,
    alignItems: 'center',
  },
  top: { alignItems: 'center', gap: 8 },
  time: { letterSpacing: 1 },
  middle: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  lead: { marginTop: 6 },
  name: { lineHeight: 56 },
  verse: { lineHeight: 36, textAlign: 'center' },
  place: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  muted: { opacity: 0.5 },
  buttons: { alignSelf: 'stretch', gap: 8 },
  stop: {
    minHeight: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mute: {
    minHeight: 48,
    borderRadius: 24,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
