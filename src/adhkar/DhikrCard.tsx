import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { toArabicDigits } from '../lib/digits';
import { useTheme } from '../theme/ThemeProvider';
import { AppText } from '../ui/AppText';
import { Icon } from '../ui/Icon';
import type { IconName } from '../ui/iconPaths';
import { counterText } from './counting';

/** «#F3DFA8»: text on the dark ink fill (S09 selected tab, S37 current step). */
export const ON_INK = '#F3DFA8';

type Props = {
  /** Hisn number shown as «حصن المسلم · N» (S09) or in the number box (S35). */
  number: number;
  text: string;
  count: number;
  done: number;
  onCount: () => void;
  onReset: () => void;
  favorite: boolean;
  onToggleFavorite: () => void;
  onCopy: () => void;
  /** `list`: S09/S38 cards; `chapter`: S35 cards (number box, «مرة واحدة», reference). */
  layout?: 'list' | 'chapter';
  /** S35 «الفضل والتخريج». */
  reference?: string;
  /** FR-009: 72/73 outside their prayers: the label chip, faded, out of the progress. */
  inactiveLabel?: string;
  /** FR-008: 69/106 are counted in the sebha's order mode. */
  sequence?: { line: string; done: boolean; onOpen: () => void };
  /** FR-020: a favorite opened from S34 is highlighted for a moment. */
  highlighted?: boolean;
};

/**
 * One dhikr (S09, S38, S35): the text exactly as stored, the counter or «تم», and «المفضلة»,
 * «نسخ», reset. No «مشاركة» before Release 2 (FR-007, FR-025).
 */
export function DhikrCard({
  number,
  text,
  count,
  done,
  onCount,
  onReset,
  favorite,
  onToggleFavorite,
  onCopy,
  layout = 'list',
  reference,
  inactiveLabel,
  sequence,
  highlighted,
}: Props) {
  const { colors } = useTheme();
  const complete = sequence ? sequence.done : done >= count;
  const once = layout === 'chapter' && count === 1 && !sequence;
  // S35: only a repeated dhikr has a counter; «مرة واحدة» is not counted (FR-018).
  const countable = !sequence && !once;
  const counterLabel = complete ? 'تم' : counterText(done, count);
  const source = `حصن المسلم · ${toArabicDigits(number)}`;

  const pill = sequence ? (
    complete ? (
      <DonePill />
    ) : (
      <Pressable
        accessible
        accessibilityRole="button"
        accessibilityLabel={`عدّ في السبحة، ${sequence.line}`}
        onPress={sequence.onOpen}
        hitSlop={{ top: 2, bottom: 2 }}
        style={[
          styles.sebhaButton,
          { backgroundColor: colors.goldbg, borderColor: colors.goldline },
        ]}
      >
        <Icon name="beads" size={18} color={colors.ink} />
        <AppText size={14} weight={700}>
          عدّ في السبحة
        </AppText>
      </Pressable>
    )
  ) : once ? (
    <AppText size={12} color={colors.muted}>
      مرة واحدة
    </AppText>
  ) : complete ? (
    <DonePill />
  ) : (
    <View
      style={[
        styles.pill,
        styles.bordered,
        inactiveLabel
          ? { borderColor: colors.border }
          : {
              backgroundColor: colors.goldbg,
              borderColor: colors.goldline,
            },
      ]}
    >
      <AppText
        size={15}
        weight={700}
        color={inactiveLabel ? colors.muted : colors.ink}
      >
        {counterLabel}
      </AppText>
    </View>
  );

  const body =
    layout === 'chapter' ? (
      <>
        <View style={styles.row}>
          <View style={[styles.numberBox, { backgroundColor: colors.tint }]}>
            <AppText size={13} weight={700} color={colors.primary}>
              {toArabicDigits(number)}
            </AppText>
          </View>
          {pill}
        </View>
        <AdhkarText text={text} faded={complete && !sequence} large />
        {sequence ? (
          <AppText size={12} weight={600} color={colors.primary}>
            {sequence.line}
          </AppText>
        ) : null}
      </>
    ) : (
      <>
        {inactiveLabel ? (
          <View style={[styles.chip, { backgroundColor: colors.tint }]}>
            <AppText size={12} weight={700} color={colors.primary}>
              {inactiveLabel}
            </AppText>
          </View>
        ) : null}
        <AdhkarText
          text={text}
          faded={complete && !sequence}
          muted={!!inactiveLabel}
        />
        <View style={styles.row}>
          <View style={styles.source}>
            <AppText size={12} color={colors.muted}>
              {inactiveLabel ? `${source} · مش محسوب دلوقتي` : source}
            </AppText>
            {sequence ? (
              <AppText size={12} weight={600} color={colors.primary}>
                {sequence.line}
              </AppText>
            ) : null}
          </View>
          {pill}
        </View>
      </>
    );

  return (
    <View
      style={[
        styles.card,
        (sequence || highlighted) && styles.accent,
        inactiveLabel ? styles.dashed : null,
        {
          backgroundColor: colors.card,
          borderColor: sequence || highlighted ? colors.gold : colors.border,
        },
      ]}
      testID={`dhikr-${number}`}
    >
      {countable ? (
        <Pressable
          accessible
          accessibilityRole="button"
          accessibilityLabel={`${text}، عدّ: ${counterLabel}`}
          accessibilityState={{ disabled: complete }}
          onPress={onCount}
          style={styles.body}
        >
          {body}
        </Pressable>
      ) : (
        <View style={styles.body}>{body}</View>
      )}
      {layout === 'chapter' && reference ? (
        <View style={[styles.reference, { borderTopColor: colors.tint }]}>
          <AppText size={12} weight={700} color={colors.primary}>
            الفضل والتخريج
          </AppText>
          <AppText size={12} color={colors.muted} style={styles.referenceText}>
            {reference}
          </AppText>
        </View>
      ) : null}
      <View style={[styles.actions, { borderTopColor: colors.tint }]}>
        <Action
          icon={favorite ? 'heartFilled' : 'heart'}
          label="المفضلة"
          filled
          selected={favorite}
          onPress={onToggleFavorite}
        />
        <Action icon="copy" label="نسخ" onPress={onCopy} />
        <Pressable
          accessible
          accessibilityRole="button"
          accessibilityLabel="تصفير عدّاد الذكر ده"
          onPress={onReset}
          hitSlop={{ top: 2, bottom: 2, left: 2, right: 2 }}
          style={[
            styles.reset,
            { borderColor: colors.border, backgroundColor: colors.card },
          ]}
        >
          <Icon name="reset" size={18} color={colors.primary} />
        </Pressable>
      </View>
    </View>
  );
}

function AdhkarText({
  text,
  faded,
  muted,
  large,
}: {
  text: string;
  faded?: boolean;
  muted?: boolean;
  /** S35 uses 19 / 1.8, the tabs 17 / 1.7. */
  large?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <AppText
      variant="adhkar"
      size={large ? 19 : 17}
      color={muted ? colors.muted : colors.ink}
      style={[large ? styles.textLarge : styles.text, faded && styles.faded]}
    >
      {text}
    </AppText>
  );
}

function DonePill() {
  const { colors } = useTheme();
  return (
    <View style={[styles.pill, { backgroundColor: colors.tint }]}>
      <Icon name="check" size={18} color={colors.primary} />
      <AppText size={15} weight={700}>
        تم
      </AppText>
    </View>
  );
}

function Action({
  icon,
  label,
  onPress,
  filled,
  selected,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  filled?: boolean;
  selected?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessible
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={filled ? { selected: !!selected } : undefined}
      onPress={onPress}
      hitSlop={{ top: 2, bottom: 2 }}
      style={[
        styles.action,
        filled
          ? { backgroundColor: colors.goldbg }
          : [
              styles.bordered,
              { backgroundColor: colors.card, borderColor: colors.border },
            ],
      ]}
    >
      <Icon
        name={icon}
        size={18}
        color={filled ? colors.ink : colors.primary}
      />
      <AppText
        size={13}
        weight={filled ? 600 : 400}
        color={filled ? colors.ink : colors.primary}
      >
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 16, borderWidth: 1, padding: 16, gap: 12 },
  accent: { borderWidth: 1.5 },
  dashed: { borderStyle: 'dashed' },
  bordered: { borderWidth: 1 },
  body: { gap: 12 },
  text: { lineHeight: 29 },
  textLarge: { lineHeight: 34 },
  faded: { opacity: 0.75 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  source: { flexShrink: 1, gap: 2 },
  pill: {
    minWidth: 96,
    minHeight: 44,
    borderRadius: 22,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  sebhaButton: {
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: 22,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  chip: {
    alignSelf: 'flex-start',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  numberBox: {
    minWidth: 36,
    height: 28,
    borderRadius: 8,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reference: { borderTopWidth: 1, paddingTop: 10, gap: 4 },
  referenceText: { lineHeight: 22 },
  actions: {
    flexDirection: 'row',
    gap: 8,
    borderTopWidth: 1,
    paddingTop: 10,
  },
  action: {
    flex: 1,
    minHeight: 44,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  reset: {
    width: 44,
    minHeight: 44,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
