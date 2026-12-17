import React, { useCallback, useEffect } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { toArabicDigits } from '../lib/digits';
import type { AdhkarStackParamList } from '../navigation/types';
import { useTheme } from '../theme/ThemeProvider';
import { AppText } from '../ui/AppText';
import { Icon } from '../ui/Icon';
import { RoundButton, ScreenHeader } from '../ui/ScreenHeader';
import {
  sebhaFree,
  sequence as sequenceData,
  sequenceNumberOf,
  type SequencePlace,
} from './data';
import { ON_INK } from './DhikrCard';
import { longHaptic, tapHaptic } from './haptics';
import { SEBHA_ROUND, sebhaOf, sequenceOf } from './record';
import {
  advanceSequence,
  restartSequence,
  sebhaReset,
  sebhaSelect,
  sebhaTap,
  useAdhkar,
} from './store';
import { usePeriod } from './usePeriod';

type Props = NativeStackScreenProps<AdhkarStackParamList, 'Sebha'> & {
  onBackToHome: () => void;
};

/**
 * S10 (free sebha, FR-012–FR-014) and S37 (order mode for 69 and 106, FR-015). From Home, back
 * returns to Home and leaves the stack on «الأذكار», as the qibla does (contracts/navigation.md).
 */
export function SebhaScreen({ navigation, route, onBackToHome }: Props) {
  const fromHome = route.params?.from === 'Home';
  const place = route.params?.sequence;

  const back = useCallback(() => {
    if (fromHome) {
      navigation.popTo('Adhkar');
      onBackToHome();
    } else {
      navigation.goBack();
    }
  }, [fromHome, navigation, onBackToHome]);

  useEffect(() => {
    if (!fromHome) return;
    return navigation.addListener('beforeRemove', event => {
      // Only the system back is redirected; our own popTo passes through.
      if (event.data.action.type === 'GO_BACK') {
        event.preventDefault();
        back();
      }
    });
  }, [back, fromHome, navigation]);

  return place ? (
    <OrderMode place={place} onBack={back} />
  ) : (
    <FreeMode onBack={back} />
  );
}

function Header({
  onBack,
  subtitle,
}: {
  onBack: () => void;
  subtitle?: string;
}) {
  const { colors } = useTheme();
  return (
    <ScreenHeader
      title="السبحة"
      titleColor="ink"
      start={
        <RoundButton icon="back" accessibilityLabel="رجوع" onPress={onBack} />
      }
    >
      {subtitle ? (
        <AppText size={13} color={colors.muted}>
          {subtitle}
        </AppText>
      ) : null}
    </ScreenHeader>
  );
}

function FreeMode({ onBack }: { onBack: () => void }) {
  const { colors } = useTheme();
  const period = usePeriod();
  const record = useAdhkar();
  const sebha = sebhaOf(record, period);
  const selected = sebhaFree[sebha.selected] ?? sebhaFree[0]!;
  const count = sebha.counts[sebha.selected] ?? 0;

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <Header onBack={onBack} />
      <ScrollView contentContainerStyle={styles.content}>
        <View
          style={styles.chips}
          accessibilityRole="radiogroup"
          accessibilityLabel="الذكر"
        >
          {sebhaFree.map((phrase, i) => {
            const on = i === sebha.selected;
            return (
              <Pressable
                key={phrase.text}
                accessible
                accessibilityRole="radio"
                accessibilityLabel={phrase.text}
                accessibilityState={{ checked: on }}
                hitSlop={{ top: 2, bottom: 2 }}
                onPress={() => sebhaSelect(i)}
                style={[
                  styles.chip,
                  on
                    ? { backgroundColor: colors.inkbg }
                    : [
                        styles.bordered,
                        {
                          backgroundColor: colors.card,
                          borderColor: colors.border,
                        },
                      ],
                ]}
              >
                <AppText
                  variant="adhkar"
                  size={16}
                  color={on ? ON_INK : colors.ink}
                >
                  {phrase.text}
                </AppText>
              </Pressable>
            );
          })}
        </View>
        <AppText
          variant="adhkar"
          size={30}
          weight={700}
          color={colors.primary}
          style={styles.current}
        >
          {selected.text}
        </AppText>
        <Circle
          value={toArabicDigits(count)}
          of={`من ${toArabicDigits(SEBHA_ROUND)}`}
          label={`عدّ، العدد الحالي ${toArabicDigits(count)}`}
          onPress={() => {
            if (sebhaTap() === 'round') longHaptic();
            else tapHaptic();
          }}
        />
        <AppText size={14} color={colors.muted} style={styles.hint}>
          {`اضغط في أي حتة على الدايرة · المجموع النهارده ${toArabicDigits(
            sebha.total,
          )}`}
        </AppText>
        <ResetButton
          label="تصفير"
          onPress={() => {
            sebhaReset();
            tapHaptic();
          }}
        />
      </ScrollView>
    </View>
  );
}

function OrderMode({
  place,
  onBack,
}: {
  place: SequencePlace;
  onBack: () => void;
}) {
  const { colors } = useTheme();
  const period = usePeriod();
  const record = useAdhkar();
  const n = sequenceNumberOf(place);
  const data = sequenceData(n);
  const steps = data?.steps ?? [];
  // FR-015: «تسبيح بعد الصلاة · حصن المسلم ٦٩», «تسبيح قبل النوم · حصن المسلم ١٠٦».
  const subtitle = `${data?.title ?? ''} · حصن المسلم ${toArabicDigits(n)}`;
  const { step, count } = sequenceOf(record, place, period);
  const done = step >= steps.length;
  const current = steps[Math.min(step, steps.length - 1)];
  const next = steps[step + 1];

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <Header onBack={onBack} subtitle={subtitle} />
      <ScrollView contentContainerStyle={styles.content}>
        <View
          style={styles.steps}
          accessibilityRole="list"
          accessibilityLabel="خطوات الذكر"
        >
          {steps.map((s, i) => {
            const finished = i < step;
            const now = i === step;
            return (
              <View
                key={i}
                accessible
                accessibilityLabel={`${s.text}، ${toArabicDigits(s.target)}${
                  finished ? '، تم' : now ? '، الحالي' : ''
                }`}
                style={[
                  styles.step,
                  finished
                    ? { backgroundColor: colors.tint }
                    : now
                    ? { backgroundColor: colors.inkbg }
                    : [
                        styles.bordered,
                        {
                          backgroundColor: colors.card,
                          borderColor: colors.border,
                        },
                      ],
                ]}
              >
                <AppText
                  variant="adhkar"
                  size={16}
                  numberOfLines={1}
                  style={styles.stepText}
                  color={finished ? colors.muted : now ? ON_INK : colors.ink}
                >
                  {s.text}
                </AppText>
                {finished ? (
                  <Icon name="check" size={16} color={colors.primary} />
                ) : (
                  <AppText size={12} color={now ? ON_INK : colors.ink}>
                    {toArabicDigits(s.target)}
                  </AppText>
                )}
              </View>
            );
          })}
        </View>
        {current && !done ? (
          <AppText
            variant="adhkar"
            size={current.text.length > 40 ? 22 : 30}
            weight={700}
            color={colors.primary}
            style={styles.current}
          >
            {current.text}
          </AppText>
        ) : (
          <View style={styles.current} />
        )}
        <Circle
          value={done ? 'تم' : toArabicDigits(count)}
          of={done || !current ? '' : `من ${toArabicDigits(current.target)}`}
          label={
            done || !current
              ? 'تم'
              : `عدّ، العدد الحالي ${toArabicDigits(count)} من ${toArabicDigits(
                  current.target,
                )}`
          }
          disabled={done}
          onPress={() => {
            const result = advanceSequence(place);
            if (result === 'counted') tapHaptic();
            else longHaptic();
          }}
        />
        {!done && current && next ? (
          <AppText size={14} color={colors.muted} style={styles.hint}>
            {`لما توصل ${toArabicDigits(current.target)} هتنتقل لوحدها لـ «${
              next.text
            }»، مع اهتزازة أطول شوية`}
          </AppText>
        ) : null}
        <ResetButton
          label="ابدأ من الأول"
          onPress={() => {
            restartSequence(place);
            tapHaptic();
          }}
        />
      </ScrollView>
    </View>
  );
}

/** The big circle: a tap anywhere on it counts (FR-013). */
function Circle({
  value,
  of,
  label,
  onPress,
  disabled,
}: {
  value: string;
  of: string;
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessible
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      testID="sebha-circle"
      style={[styles.ring, { backgroundColor: colors.strip }]}
    >
      <View style={[styles.inner, { backgroundColor: colors.card }]}>
        <View style={[styles.disc, { backgroundColor: colors.goldbg }]}>
          <AppText size={76} weight={700} style={styles.number}>
            {value}
          </AppText>
          {of ? (
            <AppText size={16} color={colors.deep}>
              {of}
            </AppText>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

function ResetButton({
  label,
  onPress,
}: {
  label: string;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessible
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={[
        styles.reset,
        styles.bordered,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      <Icon name="reset" size={18} color={colors.primary} />
      <AppText size={15} weight={600} color={colors.primary}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingBottom: 24, alignItems: 'stretch' },
  chips: {
    marginHorizontal: 20,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },
  chip: {
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: 12,
    justifyContent: 'center',
  },
  bordered: { borderWidth: 1 },
  steps: {
    marginHorizontal: 20,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  step: {
    width: '48.5%',
    minHeight: 44,
    paddingHorizontal: 12,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  stepText: { flexShrink: 1 },
  current: { marginTop: 24, marginHorizontal: 20, textAlign: 'center' },
  ring: {
    marginTop: 18,
    alignSelf: 'center',
    width: 250,
    height: 250,
    borderRadius: 125,
    padding: 10,
  },
  inner: { flex: 1, borderRadius: 115, padding: 6 },
  disc: {
    flex: 1,
    borderRadius: 109,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  number: { lineHeight: 84 },
  hint: {
    marginTop: 18,
    marginHorizontal: 20,
    textAlign: 'center',
    lineHeight: 24,
  },
  reset: {
    marginTop: 18,
    alignSelf: 'center',
    minHeight: 48,
    paddingHorizontal: 24,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
});
