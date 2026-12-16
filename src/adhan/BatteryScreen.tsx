import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getSavedLocation } from '../location/store';
import { toArabicDigits } from '../lib/digits';
import { getSettings } from '../settings/store';
import { useTheme } from '../theme/ThemeProvider';
import { AppText } from '../ui/AppText';
import { HIT_44 } from '../ui/PressableTarget';
import { PrimaryButton } from '../ui/Buttons';
import { Icon } from '../ui/Icon';
import { RoundButton, ScreenHeader } from '../ui/ScreenHeader';
import { INK_BUTTON_TEXT } from './AdhanBanner';
import { OPEN_SETTINGS } from './copy';
import TahaAdhan from './NativeTahaAdhan';
import { buildTestEntry } from './plan';
import { openStep, type SetupStep } from './setupSteps';
import { useSetupState } from './useSetupState';

type Step = { step: SetupStep; title: string; line: string };

/** S12's steps (FR-029). The fourth shows only on phones that have an autostart page. */
export const BATTERY_STEPS: readonly Step[] = [
  {
    step: 'exactAlarms',
    title: 'السماح بالمنبهات الدقيقة',
    line: 'عشان الأذان يشتغل في الدقيقة بالظبط، مش قبلها ولا بعدها.',
  },
  {
    step: 'fullScreen',
    title: 'شاشة الأذان والموبايل مقفول',
    line: 'عشان شاشة الأذان تظهر فوق القفل. لو مسمحتش، هيوصلك إشعار عادي فيه زرار إيقاف.',
  },
  {
    step: 'battery',
    title: 'استثناء طه من توفير البطارية',
    line: 'اختار "بدون قيود" في إعدادات البطارية للتطبيق.',
  },
  {
    step: 'autostart',
    title: 'التشغيل التلقائي',
    line: 'في موبايلات زي شاومي وأوبو وريلمي، فعّل "التشغيل التلقائي" لتطبيق طه.',
  },
];

export const TEST_ADHAN = 'جرّب الأذان دلوقتي';

/** «جرّب الأذان دلوقتي» (FR-029, research R12): the next prayer's adhan, now. */
export function testAdhanNow(now: Date = new Date()): void {
  const location = getSavedLocation();
  if (!location) {
    return;
  }
  TahaAdhan.testAdhan(
    JSON.stringify(buildTestEntry(now, location, getSettings())),
  );
}

/** S12 (FR-029): the steps that keep the adhan on time, and a test. */
export function BatteryScreen({ onBack }: { onBack: () => void }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const state = useSetupState();
  const steps = BATTERY_STEPS.filter(
    s => s.step !== 'autostart' || state.autostartAvailable,
  );

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <ScreenHeader
        title="عشان الأذان يوصلك في وقته"
        titleColor="ink"
        start={
          <RoundButton icon="back" accessibilityLabel="رجوع" onPress={onBack} />
        }
      />
      <ScrollView contentContainerStyle={styles.scroll}>
        <AppText size={14} color={colors.muted} style={styles.intro}>
          بعض الموبايلات بتقفل التطبيقات في الخلفية عشان توفّر البطارية، وده
          ممكن يمنع الأذان. الخطوات دي بتاخد دقيقة.
        </AppText>
        <View style={styles.list}>
          {steps.map((s, i) => {
            // Autostart can't be read, so it never shows «تم».
            const done = s.step !== 'autostart' && state[s.step] === true;
            return (
              <View
                key={s.step}
                style={[
                  styles.card,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                {done ? (
                  <View
                    style={[styles.badge, { backgroundColor: colors.gold }]}
                  >
                    <Icon name="check" size={18} color={colors.bg} />
                  </View>
                ) : (
                  <View
                    style={[
                      styles.badge,
                      styles.ring,
                      { borderColor: colors.gold },
                    ]}
                  >
                    <AppText size={14} weight={700} color={colors.primary}>
                      {toArabicDigits(String(i + 1))}
                    </AppText>
                  </View>
                )}
                <View style={styles.body}>
                  <AppText size={15} weight={700}>
                    {s.title}
                  </AppText>
                  <AppText size={13} color={colors.muted} style={styles.line}>
                    {s.line}
                  </AppText>
                  {done ? (
                    <AppText size={13} weight={600} color={colors.primary}>
                      تم
                    </AppText>
                  ) : (
                    <Pressable
                      accessibilityRole="button"
                      hitSlop={HIT_44}
                      accessibilityLabel={`${OPEN_SETTINGS}، ${s.title}`}
                      onPress={() => openStep(s.step)}
                      style={[
                        styles.inkButton,
                        { backgroundColor: colors.inkbg },
                      ]}
                    >
                      <AppText size={14} weight={600} color={INK_BUTTON_TEXT}>
                        {OPEN_SETTINGS}
                      </AppText>
                    </Pressable>
                  )}
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: 28 + insets.bottom }]}>
        <PrimaryButton label={TEST_ADHAN} onPress={() => testAdhanNow()} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scroll: { paddingBottom: 16 },
  intro: { marginHorizontal: 20, lineHeight: 25 },
  list: { marginTop: 16, marginHorizontal: 20, gap: 10 },
  card: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    gap: 12,
  },
  badge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: { borderWidth: 1.5 },
  body: { flex: 1, gap: 6 },
  line: { lineHeight: 22 },
  inkButton: {
    alignSelf: 'flex-start',
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: { paddingHorizontal: 20, paddingTop: 8 },
});
