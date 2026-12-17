import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { AlertBanner } from '../adhan/AdhanBanner';
import { ON_INK } from '../adhkar/DhikrCard';
import TahaAdhan from '../adhan/NativeTahaAdhan';
import { useSetupState } from '../adhan/useSetupState';
import { updateSettings, useSettings } from '../settings/store';
import { useTheme } from '../theme/ThemeProvider';
import { AppText } from '../ui/AppText';
import { BottomSheetList } from '../ui/BottomSheetList';
import { RoundButton, ScreenHeader } from '../ui/ScreenHeader';
import { SwitchRow } from '../ui/Switch';
import {
  CUSTOM_HOURS_TITLE,
  delayLabel,
  EVENING_LABEL,
  formatHour,
  FREQUENCY_LABELS,
  FREQUENCY_TITLE,
  MASTER_LABEL,
  MORNING_EVENING_TITLE,
  MORNING_LABEL,
  NO_TYPE_LINE,
  QUIET_FOOTER,
  QUIET_FROM,
  QUIET_LABEL,
  QUIET_TITLE,
  QUIET_TO,
  S16_TITLE,
  TYPES_TITLE,
} from './copy';
import { HourSheet } from './HourSheet';
import {
  REMINDER_DELAYS,
  REMINDER_FREQUENCIES,
  REMINDER_TYPES,
  TYPE_LABELS,
  type AdhkarReminders,
  type ReminderDelay,
} from './settings';

type Sheet = 'morning' | 'evening' | 'custom' | 'from' | 'to' | null;

const DELAY_KEYS = [...REMINDER_DELAYS.map(String), 'off'] as const;
const toDelay = (key: string): ReminderDelay =>
  key === 'off' ? null : (Number(key) as ReminderDelay);

/**
 * S16 «إعدادات الأذكار» (feature 7, spec FR-011–FR-015, research R7): every choice is saved at
 * once and re-plans the reminders (sync.ts). With the master switch off the rest is faded and
 * inactive, its values kept.
 */
export function AdhkarSettingsScreen({ onBack }: { onBack: () => void }) {
  const { colors } = useTheme();
  const reminders = useSettings().adhkarReminders;
  const { notifications } = useSetupState();
  const [sheet, setSheet] = useState<Sheet>(null);
  const save = (patch: Partial<AdhkarReminders>) =>
    updateSettings({ adhkarReminders: { ...reminders, ...patch } });
  const close = () => setSheet(null);
  const card = [
    styles.card,
    { backgroundColor: colors.card, borderColor: colors.border },
  ];
  const off = !reminders.enabled;
  const noType = REMINDER_TYPES.every(t => !reminders.types[t]);

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <ScreenHeader
        title={S16_TITLE}
        titleColor="ink"
        start={
          <RoundButton icon="back" accessibilityLabel="رجوع" onPress={onBack} />
        }
      />
      <ScrollView contentContainerStyle={styles.scroll}>
        {notifications ? null : (
          <View style={styles.banner}>
            <AlertBanner
              kind="notificationsOff"
              onPress={() => TahaAdhan.openSetupStep('notifications')}
            />
          </View>
        )}
        <View style={card}>
          <SwitchRow
            label={MASTER_LABEL}
            value={reminders.enabled}
            onChange={enabled => save({ enabled })}
          />
        </View>
        <View
          testID="adhkar-settings-rest"
          pointerEvents={off ? 'none' : 'auto'}
          importantForAccessibility={off ? 'no-hide-descendants' : 'auto'}
          accessibilityElementsHidden={off}
          style={off && styles.faded}
        >
          <GroupTitle text={FREQUENCY_TITLE} />
          <View
            accessibilityRole="radiogroup"
            accessibilityLabel={FREQUENCY_TITLE}
            style={styles.chips}
          >
            {REMINDER_FREQUENCIES.map(frequency => {
              const selected = reminders.frequency === frequency;
              return (
                <Pressable
                  key={frequency}
                  accessible
                  accessibilityRole="radio"
                  accessibilityLabel={FREQUENCY_LABELS[frequency]}
                  accessibilityState={{ checked: selected }}
                  // 44dp chips, 48dp touch target (FR-026).
                  hitSlop={{ top: 2, bottom: 2 }}
                  onPress={() =>
                    frequency === 'custom'
                      ? setSheet('custom')
                      : save({ frequency })
                  }
                  style={[
                    styles.chip,
                    selected
                      ? { backgroundColor: colors.inkbg }
                      : [
                          styles.chipIdle,
                          {
                            backgroundColor: colors.card,
                            borderColor: colors.border,
                          },
                        ],
                  ]}
                >
                  <AppText
                    size={14}
                    weight={selected ? 600 : 400}
                    color={selected ? ON_INK : colors.ink}
                  >
                    {FREQUENCY_LABELS[frequency]}
                  </AppText>
                </Pressable>
              );
            })}
          </View>

          <GroupTitle text={TYPES_TITLE} />
          <View style={card}>
            {REMINDER_TYPES.map((type, i) => (
              <SwitchRow
                key={type}
                label={TYPE_LABELS[type]}
                value={reminders.types[type]}
                onChange={value =>
                  save({ types: { ...reminders.types, [type]: value } })
                }
                divider={i < REMINDER_TYPES.length - 1}
              />
            ))}
          </View>
          {noType ? (
            <AppText size={12} color={colors.primary} style={styles.note}>
              {NO_TYPE_LINE}
            </AppText>
          ) : null}

          <GroupTitle text={MORNING_EVENING_TITLE} />
          <View style={card}>
            <ValueRow
              label={MORNING_LABEL}
              value={delayLabel('morning', reminders.morningDelay)}
              onPress={() => setSheet('morning')}
              divider
            />
            <ValueRow
              label={EVENING_LABEL}
              value={delayLabel('evening', reminders.eveningDelay)}
              onPress={() => setSheet('evening')}
            />
          </View>

          <GroupTitle text={QUIET_TITLE} />
          <View style={card}>
            <SwitchRow
              label={QUIET_LABEL}
              value={reminders.quiet.enabled}
              onChange={enabled =>
                save({ quiet: { ...reminders.quiet, enabled } })
              }
              divider
            />
            <ValueRow
              label={QUIET_FROM}
              value={formatHour(reminders.quiet.from)}
              onPress={() => setSheet('from')}
              divider
            />
            <ValueRow
              label={QUIET_TO}
              value={formatHour(reminders.quiet.to)}
              onPress={() => setSheet('to')}
            />
          </View>
          <AppText size={12} color={colors.muted} style={styles.note}>
            {QUIET_FOOTER}
          </AppText>
        </View>
      </ScrollView>

      {(['morning', 'evening'] as const).map(which => (
        <BottomSheetList
          key={which}
          visible={sheet === which}
          title={which === 'morning' ? MORNING_LABEL : EVENING_LABEL}
          options={DELAY_KEYS.map(key => ({
            value: key,
            title: delayLabel(which, toDelay(key)),
          }))}
          value={String(
            (which === 'morning'
              ? reminders.morningDelay
              : reminders.eveningDelay) ?? 'off',
          )}
          onDone={key => {
            save(
              which === 'morning'
                ? { morningDelay: toDelay(key) }
                : { eveningDelay: toDelay(key) },
            );
            close();
          }}
          onDismiss={close}
        />
      ))}
      <HourSheet
        mode="multiple"
        visible={sheet === 'custom'}
        title={CUSTOM_HOURS_TITLE}
        value={reminders.customHours}
        onDone={customHours => {
          save({ frequency: 'custom', customHours });
          close();
        }}
        onDismiss={close}
      />
      <HourSheet
        mode="single"
        visible={sheet === 'from'}
        title={QUIET_FROM}
        value={reminders.quiet.from}
        exclude={reminders.quiet.to}
        onDone={from => {
          save({ quiet: { ...reminders.quiet, from } });
          close();
        }}
        onDismiss={close}
      />
      <HourSheet
        mode="single"
        visible={sheet === 'to'}
        title={QUIET_TO}
        value={reminders.quiet.to}
        exclude={reminders.quiet.from}
        onDone={to => {
          save({ quiet: { ...reminders.quiet, to } });
          close();
        }}
        onDismiss={close}
      />
    </View>
  );
}

function GroupTitle({ text }: { text: string }) {
  const { colors } = useTheme();
  return (
    <AppText
      accessibilityRole="header"
      size={13}
      weight={600}
      color={colors.primary}
      style={styles.group}
    >
      {text}
    </AppText>
  );
}

/** A row with its value in gold at the end, as on the board; opens a list. */
function ValueRow({
  label,
  value,
  onPress,
  divider = false,
}: {
  label: string;
  value: string;
  onPress: () => void;
  divider?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessible
      accessibilityRole="button"
      accessibilityLabel={`${label}، ${value}`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        divider && [styles.divider, { borderBottomColor: colors.tint }],
        pressed && { backgroundColor: colors.tint },
      ]}
    >
      <AppText size={15} style={styles.label}>
        {label}
      </AppText>
      <AppText size={14} weight={600} color={colors.primary}>
        {value}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scroll: { paddingBottom: 24 },
  banner: { marginHorizontal: 20, marginBottom: 12 },
  faded: { opacity: 0.4 },
  group: { marginTop: 16, marginBottom: 8, marginHorizontal: 20 },
  card: {
    marginHorizontal: 20,
    borderWidth: 1,
    borderRadius: 16,
    overflow: 'hidden',
  },
  chips: {
    marginHorizontal: 20,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: 20,
    justifyContent: 'center',
  },
  chipIdle: { borderWidth: 1 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    minHeight: 52,
  },
  divider: { borderBottomWidth: 1 },
  label: { flex: 1 },
  note: { marginTop: 10, marginHorizontal: 20, lineHeight: 20 },
});
