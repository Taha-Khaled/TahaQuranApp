import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { prayerLabel, PRAYER_KEYS, type PrayerKey } from '../prayer/times';
import {
  PRE_ADHAN_MINUTES,
  type PreAdhan,
  type PreAdhanMinutes,
} from '../settings/settings';
import { updateSettings, useSettings } from '../settings/store';
import { useTheme } from '../theme/ThemeProvider';
import { AppText } from '../ui/AppText';
import { PrimaryButton } from '../ui/Buttons';
import { Icon } from '../ui/Icon';
import { HIT_44, PressableTarget } from '../ui/PressableTarget';
import { SwitchRow } from '../ui/Switch';
import { INK_BUTTON_TEXT } from './AdhanBanner';
import { minutesLabel } from './copy';

export const PRE_ADHAN_TITLE = 'التنبيه قبل الأذان';
export const PRE_ADHAN_EXPLANATION = 'إشعار قبل الأذان عشان تلحق تتوضا.';
export const EACH_LABEL = 'مدة مختلفة لكل صلاة';
export const EACH_LINE = 'مثلاً ٣٠ دقيقة قبل الفجر و١٠ للباقي';

type Draft = {
  each: boolean;
  /** The single value, kept while the switch is on so turning it off returns to it. */
  minutes: PreAdhanMinutes;
  perPrayer: Record<PrayerKey, PreAdhanMinutes>;
};

function draftOf(pre: PreAdhan): Draft {
  if (pre.mode === 'all') {
    const perPrayer = Object.fromEntries(
      PRAYER_KEYS.map(k => [k, pre.minutes]),
    ) as Record<PrayerKey, PreAdhanMinutes>;
    return { each: false, minutes: pre.minutes, perPrayer };
  }
  return { each: true, minutes: 10, perPrayer: { ...pre.minutes } };
}

function saved(draft: Draft): PreAdhan {
  return draft.each
    ? { mode: 'each', minutes: draft.perPrayer }
    : { mode: 'all', minutes: draft.minutes };
}

type Props = { visible: boolean; onClose: () => void };

/**
 * S28 (FR-023, spec Clarifications Q2): one duration for all prayers, or with the switch on a
 * row per prayer that opens its own choices. A draft until «تم»; «قفل» and the backdrop discard.
 */
export function PreAdhanSheet({ visible, onClose }: Props) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      {visible ? <Sheet onClose={onClose} /> : null}
    </Modal>
  );
}

function Sheet({ onClose }: { onClose: () => void }) {
  const { colors } = useTheme();
  const { preAdhan } = useSettings();
  const [draft, setDraft] = useState<Draft>(() => draftOf(preAdhan));
  const [open, setOpen] = useState<PrayerKey | null>(null);

  const setEach = (each: boolean) => {
    setOpen(null);
    setDraft(d => ({
      ...d,
      each,
      // Turning it on starts every prayer from the single value.
      perPrayer: each
        ? (Object.fromEntries(
            PRAYER_KEYS.map(k => [k, d.minutes]),
          ) as Draft['perPrayer'])
        : d.perPrayer,
    }));
  };

  return (
    <View style={styles.root}>
      <Pressable
        accessible={false}
        importantForAccessibility="no"
        onPress={onClose}
        style={[StyleSheet.absoluteFill, styles.backdrop]}
        testID="sheet-backdrop"
      />
      <View
        accessibilityViewIsModal
        style={[styles.sheet, { backgroundColor: colors.card }]}
      >
        <View style={[styles.handle, { backgroundColor: colors.border }]} />
        <View style={styles.header}>
          <AppText accessibilityRole="header" size={18} weight={700}>
            {PRE_ADHAN_TITLE}
          </AppText>
          <PressableTarget
            width={44}
            height={44}
            accessibilityLabel="قفل"
            onPress={onClose}
            style={styles.center}
          >
            <Icon name="close" size={20} color={colors.muted} />
          </PressableTarget>
        </View>
        <ScrollView style={styles.scroll}>
          <AppText size={12} color={colors.muted} style={styles.explanation}>
            {PRE_ADHAN_EXPLANATION}
          </AppText>
          {draft.each ? null : (
            <Chips
              label={PRE_ADHAN_TITLE}
              value={draft.minutes}
              onChange={minutes => setDraft(d => ({ ...d, minutes }))}
            />
          )}
          <SwitchRow
            label={EACH_LABEL}
            line={EACH_LINE}
            value={draft.each}
            onChange={setEach}
            style={[styles.switch, { borderTopColor: colors.tint }]}
          />
          {draft.each
            ? PRAYER_KEYS.map(prayer => {
                const name = prayerLabel(prayer, false);
                const isOpen = open === prayer;
                return (
                  <View key={prayer}>
                    <Pressable
                      accessibilityRole="button"
                      hitSlop={HIT_44}
                      accessibilityLabel={`${name}، ${minutesLabel(
                        draft.perPrayer[prayer],
                      )}`}
                      accessibilityState={{ expanded: isOpen }}
                      onPress={() => setOpen(isOpen ? null : prayer)}
                      style={[
                        styles.prayerRow,
                        { borderTopColor: colors.tint },
                      ]}
                    >
                      <AppText size={15} weight={600} style={styles.grow}>
                        {name}
                      </AppText>
                      <AppText size={13} color={colors.muted}>
                        {minutesLabel(draft.perPrayer[prayer])}
                      </AppText>
                      <Icon
                        name={isOpen ? 'close' : 'forward'}
                        size={16}
                        color={colors.nav}
                      />
                    </Pressable>
                    {isOpen ? (
                      <Chips
                        label={name}
                        value={draft.perPrayer[prayer]}
                        onChange={minutes =>
                          setDraft(d => ({
                            ...d,
                            perPrayer: { ...d.perPrayer, [prayer]: minutes },
                          }))
                        }
                      />
                    ) : null}
                  </View>
                );
              })
            : null}
        </ScrollView>
        <View style={styles.done}>
          <PrimaryButton
            label="تم"
            onPress={() => {
              updateSettings({ preAdhan: saved(draft) });
              onClose();
            }}
          />
        </View>
      </View>
    </View>
  );
}

/** S28 chips: «مقفول» … «٣٠ دقيقة»; the chosen one is dark. */
function Chips({
  label,
  value,
  onChange,
}: {
  label: string;
  value: PreAdhanMinutes;
  onChange: (minutes: PreAdhanMinutes) => void;
}) {
  const { colors } = useTheme();
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={label}
      style={styles.chips}
    >
      {PRE_ADHAN_MINUTES.map(minutes => {
        const checked = minutes === value;
        return (
          <Pressable
            key={minutes}
            hitSlop={HIT_44}
            accessibilityRole="radio"
            accessibilityLabel={minutesLabel(minutes)}
            accessibilityState={{ checked }}
            onPress={() => onChange(minutes)}
            style={[
              styles.chip,
              checked
                ? { backgroundColor: colors.inkbg, borderColor: colors.inkbg }
                : { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <AppText
              size={14}
              weight={checked ? 600 : 400}
              color={checked ? INK_BUTTON_TEXT : colors.ink}
            >
              {minutesLabel(minutes)}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { backgroundColor: 'rgba(10,8,4,0.55)' },
  sheet: {
    maxHeight: '90%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 10,
    paddingHorizontal: 20,
    paddingBottom: 32,
    gap: 4,
  },
  scroll: { flexGrow: 0 },
  handle: { alignSelf: 'center', width: 40, height: 5, borderRadius: 3 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  center: { alignItems: 'center', justifyContent: 'center' },
  explanation: { marginBottom: 8, lineHeight: 20 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingVertical: 6 },
  chip: {
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  switch: { marginTop: 14, paddingHorizontal: 0, borderTopWidth: 1 },
  prayerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 48,
    borderTopWidth: 1,
  },
  grow: { flex: 1 },
  done: { marginTop: 12 },
});
