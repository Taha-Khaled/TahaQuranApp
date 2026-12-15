import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { AppText } from '../ui/AppText';
import { ScreenHeader } from '../ui/ScreenHeader';

/** The line every section shows until its feature is built (FR-004, owner decision). */
export const PLACEHOLDER_LINE = 'القسم ده لسه بيتجهّز';

/** A tab not built yet: its title and one line, nothing tappable (FR-004). */
export function PlaceholderScreen({ title }: { title: string }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <ScreenHeader title={title} />
      <AppText size={14} color={colors.muted} style={styles.line}>
        {PLACEHOLDER_LINE}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  line: { paddingHorizontal: 20 },
});
