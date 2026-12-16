import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { AppText } from '../ui/AppText';
import { HIT_44 } from '../ui/PressableTarget';
import { Icon } from '../ui/Icon';
import { adhanBanner } from './banner';
import {
  EXACT_ALARMS_OFF,
  NOTIFICATIONS_OFF,
  OPEN_SETTINGS,
  SETTINGS_BANNER_TITLE,
  SETUP_BANNER_LEAD,
  setupBannerAction,
  settingsBannerLine,
} from './copy';
import TahaAdhan from './NativeTahaAdhan';
import { useSetupState } from './useSetupState';

/** Text on the dark ink buttons (S22, S31), the same in light and dark. */
export const INK_BUTTON_TEXT = '#F3DFA8';

/** S01: the thin strip under the header while adhan setup is incomplete (FR-030). */
export function SetupBanner({
  missing,
  onPress,
}: {
  missing: number;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  const action = setupBannerAction(missing);
  return (
    <Pressable
      accessibilityRole="button"
      hitSlop={HIT_44}
      accessibilityLabel={`${SETUP_BANNER_LEAD} ${action}`}
      onPress={onPress}
      style={[
        styles.strip,
        { backgroundColor: colors.strip, borderColor: colors.border },
      ]}
    >
      <Icon name="warning" size={20} color={colors.primary} />
      <AppText size={13} style={styles.grow}>
        <AppText size={13} weight={700}>
          {SETUP_BANNER_LEAD}
        </AppText>
        {` ${action}`}
      </AppText>
      <Icon name="forward" size={18} color={colors.primary} />
    </Pressable>
  );
}

/** S31 card: notifications off or exact alarms off, with «افتح الإعدادات» (FR-030). */
export function AlertBanner({
  kind,
  onPress,
}: {
  kind: 'notificationsOff' | 'exactAlarmsOff';
  onPress: () => void;
}) {
  const { colors } = useTheme();
  const copy =
    kind === 'notificationsOff' ? NOTIFICATIONS_OFF : EXACT_ALARMS_OFF;
  return (
    <View
      accessibilityRole="alert"
      style={[
        styles.card,
        { backgroundColor: colors.card, borderColor: colors.gold },
      ]}
    >
      <View style={[styles.tile, { backgroundColor: colors.tint }]}>
        <Icon
          name={kind === 'notificationsOff' ? 'belloff' : 'clock'}
          size={20}
          color={colors.primary}
        />
      </View>
      <View style={styles.cardBody}>
        <AppText size={15} weight={700}>
          {copy.title}
        </AppText>
        <AppText size={13} color={colors.muted} style={styles.line}>
          {copy.line}
        </AppText>
        <Pressable
          accessibilityRole="button"
          hitSlop={HIT_44}
          accessibilityLabel={`${OPEN_SETTINGS}، ${copy.title}`}
          onPress={onPress}
          style={[styles.inkButton, { backgroundColor: colors.inkbg }]}
        >
          <AppText size={13} weight={600} color={INK_BUTTON_TEXT}>
            {OPEN_SETTINGS}
          </AppText>
        </Pressable>
      </View>
    </View>
  );
}

/** S11: the gold row at the top of Settings while steps are missing (FR-028). */
export function SettingsSetupBanner({
  missing,
  onPress,
}: {
  missing: number;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  const line = settingsBannerLine(missing);
  return (
    <Pressable
      accessibilityRole="button"
      hitSlop={HIT_44}
      accessibilityLabel={`${SETTINGS_BANNER_TITLE}، ${line}`}
      onPress={onPress}
      style={[styles.settings, { backgroundColor: colors.goldbg }]}
    >
      <Icon name="warning" size={22} color={colors.ink} />
      <View style={styles.grow}>
        <AppText size={14} weight={700}>
          {SETTINGS_BANNER_TITLE}
        </AppText>
        <AppText size={12} color={colors.deep}>
          {line}
        </AppText>
      </View>
      <Icon name="forward" size={18} color={colors.ink} />
    </Pressable>
  );
}

/**
 * The one adhan banner of Home or «المواقيت» (FR-030, spec Clarifications Q3): notifications
 * off, then exact alarms off, then setup incomplete (Home only).
 */
export function AdhanBannerSlot({
  screen,
  onOpenBattery,
}: {
  screen: 'home' | 'prayer';
  onOpenBattery?: () => void;
}) {
  const state = useSetupState();
  const kind = adhanBanner(state, screen);
  // Home: under the header strip (S01); «المواقيت»: right under the header (S31).
  const slot = screen === 'home' ? styles.slot : styles.prayerSlot;
  if (kind === null) {
    return null;
  }
  if (kind === 'setupIncomplete') {
    return (
      <View style={slot}>
        <SetupBanner
          missing={state.missing}
          onPress={() => onOpenBattery?.()}
        />
      </View>
    );
  }
  return (
    <View style={styles.slot}>
      <AlertBanner
        kind={kind}
        onPress={() =>
          TahaAdhan.openSetupStep(
            kind === 'notificationsOff' ? 'notifications' : 'exactAlarms',
          )
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  slot: { marginHorizontal: 20, marginTop: 8 },
  prayerSlot: { marginHorizontal: 20, marginBottom: 10 },
  grow: { flex: 1 },
  strip: {
    borderWidth: 1,
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 14,
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  card: {
    borderWidth: 1,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 16,
    flexDirection: 'row',
    gap: 12,
  },
  tile: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBody: { flex: 1, gap: 6 },
  line: { lineHeight: 22 },
  inkButton: {
    alignSelf: 'flex-start',
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settings: {
    marginHorizontal: 20,
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 16,
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
});
