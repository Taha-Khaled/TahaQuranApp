import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { AppText } from '../ui/AppText';
import { RoundButton, ScreenHeader } from '../ui/ScreenHeader';
import { PLACEHOLDER_LINE } from './PlaceholderScreen';

type Props = {
  /** Opens Settings (the gear, contracts/navigation.md). */
  onOpenSettings: () => void;
};

/** Home (S01Home top row): greeting and the gear; the rest comes with later features. */
export function HomeScreen({ onOpenSettings }: Props) {
  const { colors } = useTheme();
  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <ScreenHeader
        title="السلام عليكم"
        titleSize={24}
        layout="home"
        end={
          <RoundButton
            icon="gear"
            accessibilityLabel="الإعدادات"
            onPress={onOpenSettings}
          />
        }
      />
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
