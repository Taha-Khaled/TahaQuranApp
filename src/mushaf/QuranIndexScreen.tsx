import React, { useCallback } from 'react';
import { FlatList, type ListRenderItem, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { toArabicDigits } from '../lib/digits';
import type { QuranStackParamList } from '../navigation/types';
import { useTheme } from '../theme/ThemeProvider';
import { AppText } from '../ui/AppText';
import { RoundButton, ScreenHeader } from '../ui/ScreenHeader';
import { ContinueCard } from './ContinueCard';
import { IndexRow } from './IndexRows';
import {
  SURAHS,
  surahName,
  typeLabel,
  type AyahRef,
  type SurahMeta,
} from './meta';

type Props = NativeStackScreenProps<QuranStackParamList, 'QuranIndex'> & {
  onOpenSettings: () => void;
};

/** «مكية · ٧ آية» (FR-018: no page column). */
export function surahLine(s: SurahMeta): string {
  return `${typeLabel(s.type)} · ${toArabicDigits(s.ayahs)} آية`;
}

/** S02: the Quran index. */
export function QuranIndexScreen({ navigation, onOpenSettings }: Props) {
  const { colors } = useTheme();
  const open = useCallback(
    (ayah: AyahRef) => navigation.navigate('Mushaf', { ayah }),
    [navigation],
  );

  const renderSurah: ListRenderItem<SurahMeta> = useCallback(
    ({ item }) => (
      <IndexRow
        n={item.n}
        title={surahName(item.n)}
        subtitle={surahLine(item)}
        accessibilityLabel={`${surahName(item.n)}، ${typeLabel(
          item.type,
        )}، ${toArabicDigits(item.ayahs)} آية`}
        onPress={() => open({ surah: item.n, ayah: 1 })}
        last={item.n === 114}
      />
    ),
    [open],
  );

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <ScreenHeader
        title="القرآن الكريم"
        titleColor="ink"
        // TEMPORARY hidden entry to the quickstart §0 timing screen (removed in T047).
        onTitleLongPress={() => navigation.navigate('MushafTiming')}
        end={
          <RoundButton
            icon="gear"
            accessibilityLabel="الإعدادات"
            onPress={onOpenSettings}
          />
        }
      >
        <AppText size={13} color={colors.muted}>
          ١١٤ سورة · ٣٠ جزء
        </AppText>
      </ScreenHeader>
      <ContinueCard variant="index" onOpen={open} />
      <View
        style={[
          styles.list,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <FlatList
          testID="surah-list"
          data={SURAHS}
          keyExtractor={s => String(s.n)}
          renderItem={renderSurah}
          initialNumToRender={14}
        />
      </View>
      <View style={styles.bottomGap} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  list: {
    flex: 1,
    marginTop: 14,
    marginHorizontal: 20,
    borderWidth: 1,
    borderRadius: 16,
    overflow: 'hidden',
  },
  bottomGap: { height: 10 },
});
