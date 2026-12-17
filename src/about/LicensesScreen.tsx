import React from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { AppText } from '../ui/AppText';
import { RoundButton, ScreenHeader } from '../ui/ScreenHeader';
import { LICENSES_ROW } from './AboutScreen';
import { licenses, type License } from './data';

/**
 * «نص الرخص كاملة» (feature 7, FR-023): every license and notice of `licenses/` and of the bundled
 * libraries, in full and offline. License texts stay in their original language.
 */
export function LicensesScreen({ onBack }: { onBack: () => void }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <ScreenHeader
        title={LICENSES_ROW}
        titleColor="ink"
        start={
          <RoundButton icon="back" accessibilityLabel="رجوع" onPress={onBack} />
        }
      />
      <FlatList
        testID="licenses-list"
        data={licenses as License[]}
        keyExtractor={item => item.id}
        initialNumToRender={6}
        windowSize={5}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View
            style={[
              styles.card,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <AppText accessibilityRole="header" size={15} weight={700}>
              {item.title}
            </AppText>
            <AppText size={12} color={colors.muted} style={styles.text}>
              {item.text}
            </AppText>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  list: { paddingHorizontal: 20, paddingBottom: 32, gap: 10 },
  card: { borderWidth: 1, borderRadius: 16, padding: 14, gap: 8 },
  // License texts are mostly English: keep them left-to-right.
  text: { lineHeight: 18, writingDirection: 'ltr', textAlign: 'left' },
});
