import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FIRST_RUN_STEPS } from '../firstRun/FirstRunLayout';
import { useSettings } from '../settings/store';
import { useTheme } from '../theme/ThemeProvider';
import { AppText } from '../ui/AppText';
import { HIT_44 } from '../ui/PressableTarget';
import { PrimaryButton, SecondaryButton } from '../ui/Buttons';
import { Icon } from '../ui/Icon';
import { ProgressDots } from '../ui/ProgressDots';
import { INK_BUTTON_TEXT } from './AdhanBanner';
import { openStep, type SetupStep } from './setupSteps';
import { usePreview } from './usePreview';
import { useSetupState } from './useSetupState';
import { voiceInfo } from './voices';

type Row = { step: SetupStep; title: string; line: string; action: string };

/** S22's four rows, in order (FR-027). */
export const SETUP_ROWS: readonly Row[] = [
  {
    step: 'notifications',
    title: 'الإشعارات',
    line: 'عشان يوصلك الأذان والأذكار',
    action: 'فعّل',
  },
  {
    step: 'exactAlarms',
    title: 'المنبهات الدقيقة',
    line: 'عشان الأذان يشتغل في الدقيقة بالظبط',
    action: 'فعّل',
  },
  {
    step: 'fullScreen',
    title: 'شاشة الأذان والموبايل مقفول',
    line: 'عشان شاشة الأذان تظهر فوق القفل، ولو مسمحتش هيوصلك إشعار عادي',
    action: 'اسمح',
  },
  {
    step: 'battery',
    title: 'توفير البطارية',
    line: 'استثني طه عشان الموبايل ميقفلوش',
    action: 'افتح',
  },
];

export const DONE = 'تم';

type Props = {
  /** «خلصت» and «بعدين، فكّرني من الرئيسية»: first run ends (contracts/navigation.md). */
  onFinish: () => void;
  /** «غيّر»: S24. */
  onChangeVoice: () => void;
};

/** First run step 3, S22 (FR-027). */
export function AdhanSetupScreen({ onFinish, onChangeVoice }: Props) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const state = useSetupState();
  const { adhanVoice } = useSettings();
  const preview = usePreview();
  const voice = voiceInfo(adhanVoice);
  const listening = preview.playing === adhanVoice;

  const finish = () => {
    preview.stop();
    onFinish();
  };

  return (
    <View
      style={[
        styles.screen,
        { backgroundColor: colors.bg, paddingTop: insets.top },
      ]}
    >
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.head}>
          <AppText accessibilityRole="header" size={24} weight={700}>
            خلّي الأذان يوصلك في وقته
          </AppText>
          <AppText size={14} color={colors.muted} style={styles.intro}>
            ٤ خطوات بسيطة، ومن غيرهم الموبايل ممكن يمنع الأذان.
          </AppText>
        </View>
        <View
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          {SETUP_ROWS.map((row, i) => {
            const granted = state[row.step as keyof typeof state] === true;
            return (
              <View
                key={row.step}
                style={[
                  styles.row,
                  i < SETUP_ROWS.length - 1 && [
                    styles.divider,
                    { borderBottomColor: colors.tint },
                  ],
                ]}
              >
                <View style={styles.grow}>
                  <AppText size={15} weight={600}>
                    {row.title}
                  </AppText>
                  <AppText
                    size={12}
                    color={colors.muted}
                    style={styles.rowLine}
                  >
                    {row.line}
                  </AppText>
                </View>
                {granted ? (
                  <View
                    style={styles.done}
                    accessible
                    accessibilityLabel={`${row.title}: ${DONE}`}
                  >
                    <Icon name="check" size={18} color={colors.primary} />
                    <AppText size={13} weight={600} color={colors.primary}>
                      {DONE}
                    </AppText>
                  </View>
                ) : (
                  <Pressable
                    accessibilityRole="button"
                    hitSlop={HIT_44}
                    accessibilityLabel={`${row.action}، ${row.title}`}
                    onPress={() => openStep(row.step)}
                    style={[
                      styles.inkButton,
                      { backgroundColor: colors.inkbg },
                    ]}
                  >
                    <AppText size={13} weight={600} color={INK_BUTTON_TEXT}>
                      {row.action}
                    </AppText>
                  </Pressable>
                )}
              </View>
            );
          })}
        </View>
        <View
          style={[
            styles.card,
            styles.voice,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Icon name="speaker" size={22} color={colors.primary} />
          <View style={styles.grow}>
            <AppText size={15} weight={600}>
              صوت الأذان
            </AppText>
            <AppText size={12} color={colors.muted}>
              {voice.title}
            </AppText>
          </View>
          <Pressable
            accessibilityRole="button"
            hitSlop={HIT_44}
            accessibilityLabel={`اسمع ${voice.title}`}
            accessibilityState={{ selected: listening }}
            onPress={() => preview.toggle(adhanVoice)}
            style={[
              styles.outline,
              { borderColor: listening ? colors.primary : colors.border },
            ]}
          >
            <AppText size={13} color={colors.primary}>
              اسمع
            </AppText>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            hitSlop={HIT_44}
            accessibilityLabel="غيّر صوت الأذان"
            onPress={() => {
              preview.stop();
              onChangeVoice();
            }}
            style={[styles.outline, { borderColor: colors.border }]}
          >
            <AppText size={13} color={colors.primary}>
              غيّر
            </AppText>
          </Pressable>
        </View>
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: 36 + insets.bottom }]}>
        <ProgressDots count={FIRST_RUN_STEPS} current={2} />
        <PrimaryButton label="خلصت" onPress={finish} />
        <SecondaryButton label="بعدين، فكّرني من الرئيسية" onPress={finish} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scroll: { paddingBottom: 16 },
  head: { paddingTop: 48, paddingHorizontal: 24 },
  intro: { marginTop: 8, lineHeight: 25 },
  card: {
    marginTop: 20,
    marginHorizontal: 20,
    borderWidth: 1,
    borderRadius: 16,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  divider: { borderBottomWidth: 1 },
  grow: { flex: 1, gap: 2 },
  rowLine: { lineHeight: 19 },
  done: { flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 44 },
  inkButton: {
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  voice: {
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  outline: {
    minHeight: 44,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: { paddingHorizontal: 24, gap: 10 },
});
