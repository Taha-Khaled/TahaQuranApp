import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { AppText } from '../ui/AppText';
import { PrimaryButton, SecondaryButton } from '../ui/Buttons';
import { Icon } from '../ui/Icon';

type Props = {
  tab: 'morning' | 'evening';
  onOpenSebha: () => void;
  onReview: () => void;
};

const LINES = {
  morning: 'خلّصت أذكار الصباح النهارده. أذكار المساء هتوصلك بعد صلاة العصر.',
  evening: 'خلّصت أذكار المساء النهارده. أذكار الصباح هتوصلك بعد صلاة الفجر.',
} as const;

const REVIEW = {
  morning: 'راجع أذكار الصباح',
  evening: 'راجع أذكار المساء',
} as const;

/** S25 (FR-011): every dhikr of «الصباح» or «المساء» is complete. */
export function AzkarDone({ tab, onOpenSebha, onReview }: Props) {
  const { colors } = useTheme();
  return (
    <View style={styles.screen}>
      <View style={styles.center}>
        <View style={[styles.halo, { backgroundColor: colors.tint }]}>
          <View
            style={[
              styles.badge,
              { backgroundColor: colors.goldbg, borderColor: colors.goldline },
            ]}
          >
            <Icon name="check" size={36} color={colors.ink} />
          </View>
        </View>
        <AppText
          accessibilityRole="header"
          variant="adhkar"
          size={34}
          weight={700}
          color={colors.primary}
          style={styles.title}
        >
          تقبّل الله
        </AppText>
        <AppText size={15} color={colors.muted} style={styles.line}>
          {LINES[tab]}
        </AppText>
      </View>
      <View style={styles.buttons}>
        <PrimaryButton label="افتح السبحة" onPress={onOpenSebha} />
        <SecondaryButton label={REVIEW[tab]} onPress={onReview} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
    paddingHorizontal: 32,
  },
  halo: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    width: 84,
    height: 84,
    borderRadius: 42,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { marginTop: 6 },
  line: { textAlign: 'center', lineHeight: 27 },
  buttons: { paddingHorizontal: 20, paddingBottom: 14, gap: 8 },
});
