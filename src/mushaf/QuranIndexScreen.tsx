import React from 'react';
import { StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { QuranStackParamList } from '../navigation/types';
import { PLACEHOLDER_LINE } from '../screens/PlaceholderScreen';
import { useTheme } from '../theme/ThemeProvider';
import { AppText } from '../ui/AppText';
import { RoundButton, ScreenHeader } from '../ui/ScreenHeader';

type Props = NativeStackScreenProps<QuranStackParamList, 'QuranIndex'> & {
  onOpenSettings: () => void;
};

/** S02 (filled in by the US1, US4 and US5 tasks). */
export function QuranIndexScreen({ navigation, onOpenSettings }: Props) {
  const { colors } = useTheme();
  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <ScreenHeader
        title="القرآن الكريم"
        // TEMPORARY hidden entry to the quickstart §0 timing screen (removed in T047).
        onTitleLongPress={() => navigation.navigate('MushafTiming')}
        end={<RoundButton icon="gear" accessibilityLabel="الإعدادات" onPress={onOpenSettings} />}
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
