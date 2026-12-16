import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeProvider';
import { AppText } from '../ui/AppText';
import { ProgressDots } from '../ui/ProgressDots';

/** First run has three steps: welcome, location and the adhan setup (S22, feature 4). */
export const FIRST_RUN_STEPS = 3;

type Props = {
  /** Picture above the title (S20 icon, S21 pin tile). */
  art: React.ReactNode;
  title: string;
  /** S20 title is 26, S21 is 24. */
  titleSize: 24 | 26;
  line: string;
  step: number;
  /** Buttons under the dots. */
  children: React.ReactNode;
  /** Space between the dots and the buttons: 16 on S20, 10 on S21. */
  footerGap: 10 | 16;
};

/** Shared S20/S21 layout: centered art, title and line; dots and buttons at the bottom. */
export function FirstRunLayout({
  art,
  title,
  titleSize,
  line,
  step,
  children,
  footerGap,
}: Props) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[
        styles.screen,
        { backgroundColor: colors.bg, paddingTop: insets.top },
      ]}>
      <View style={styles.body}>
        {art}
        <AppText
          accessibilityRole="header"
          size={titleSize}
          weight={700}
          style={styles.title}>
          {title}
        </AppText>
        <AppText size={15} color={colors.muted} style={styles.line}>
          {line}
        </AppText>
      </View>
      <View
        style={[
          styles.footer,
          { gap: footerGap, paddingBottom: 36 + insets.bottom },
        ]}>
        <ProgressDots count={FIRST_RUN_STEPS} current={step} />
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  body: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 18,
    paddingHorizontal: 32,
  },
  title: { marginTop: 8, textAlign: 'center' },
  line: { lineHeight: 27, textAlign: 'center' },
  footer: { paddingHorizontal: 24 },
});
