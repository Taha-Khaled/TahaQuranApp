import React, { useCallback, useEffect, useState } from 'react';
import {
  FlatList,
  type ListRenderItem,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { toArabicDigits } from '../lib/digits';
import type { QuranStackParamList } from '../navigation/types';
import { useTheme } from '../theme/ThemeProvider';
import { AppText } from '../ui/AppText';
import { RoundButton, ScreenHeader } from '../ui/ScreenHeader';
import { Segmented } from '../ui/Segmented';
import { BookmarkList } from './BookmarkList';
import { ContinueCard } from './ContinueCard';
import { IndexRow } from './IndexRows';
import {
  fromGlobal,
  HIZB_STARTS,
  JUZ_STARTS,
  SURAHS,
  surah,
  surahName,
  typeLabel,
  type AyahRef,
  type SurahMeta,
} from './meta';
import { useMushaf } from './store';

type Props = NativeStackScreenProps<QuranStackParamList, 'QuranIndex'> & {
  onOpenSettings: () => void;
};

type Tab = 'surahs' | 'juz' | 'bookmarks';

const TABS = [
  { value: 'surahs', label: 'السور' },
  { value: 'juz', label: 'الأجزاء' },
  { value: 'bookmarks', label: 'العلامات' },
] as const;

/** «مكية · ٧ آية» (FR-018: no page column). */
export function surahLine(s: SurahMeta): string {
  return `${typeLabel(s.type)} · ${toArabicDigits(s.ayahs)} آية`;
}

/** «الكهف · آية ٧٥»: where a juz or hizb starts (FR-019: no page number). */
export function startLine(ref: AyahRef): string {
  return `${surah(ref.surah).name} · آية ${toArabicDigits(ref.ayah)}`;
}

type JuzItem = { n: number; start: AyahRef; hizbs: [number, number] };

const JUZ: readonly JuzItem[] = JUZ_STARTS.map((g, i) => ({
  n: i + 1,
  start: fromGlobal(g),
  hizbs: [2 * i + 1, 2 * i + 2],
}));

/** S02: the Quran index, tabs «السور» | «الأجزاء» | «العلامات». */
export function QuranIndexScreen({ navigation, route, onOpenSettings }: Props) {
  const { colors } = useTheme();
  const { position } = useMushaf();
  const [tab, setTab] = useState<Tab>(route.params?.tab ?? 'surahs');
  const paramTab = route.params?.tab;
  useEffect(() => {
    if (paramTab) setTab(paramTab);
  }, [paramTab]);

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

  const renderJuz: ListRenderItem<JuzItem> = useCallback(
    ({ item }) => (
      <IndexRow
        n={item.n}
        title={`الجزء ${toArabicDigits(item.n)}`}
        subtitle={startLine(item.start)}
        accessibilityLabel={`الجزء ${toArabicDigits(item.n)}، ${startLine(
          item.start,
        )}`}
        onPress={() => open(item.start)}
        last={item.n === 30}
      >
        <View style={styles.hizbs}>
          {item.hizbs.map(h => (
            <HizbButton key={h} n={h} onOpen={open} />
          ))}
        </View>
      </IndexRow>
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
      <Segmented
        role="tab"
        accessibilityLabel="فهرس القرآن"
        options={TABS}
        value={tab}
        onChange={setTab}
      />
      <ContinueCard variant="index" onOpen={open} />
      {tab === 'bookmarks' ? (
        <View style={[styles.bookmarks, !position && styles.listAfterTabs]}>
          <BookmarkList onOpen={open} />
        </View>
      ) : (
        <View
          style={[
            styles.list,
            !position && styles.listAfterTabs,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          {tab === 'surahs' ? (
            <FlatList
              testID="surah-list"
              data={SURAHS}
              keyExtractor={s => String(s.n)}
              renderItem={renderSurah}
              initialNumToRender={14}
            />
          ) : (
            <FlatList
              testID="juz-list"
              data={JUZ}
              keyExtractor={j => String(j.n)}
              renderItem={renderJuz}
              initialNumToRender={10}
            />
          )}
        </View>
      )}
      {tab === 'bookmarks' ? null : <View style={styles.bottomGap} />}
    </View>
  );
}

/** A small hizb button under its juz row (FR-019): «الحزب ٢» opens where the hizb starts. */
function HizbButton({
  n,
  onOpen,
}: {
  n: number;
  onOpen: (ayah: AyahRef) => void;
}) {
  const { colors } = useTheme();
  const start = fromGlobal(HIZB_STARTS[n - 1] ?? 0);
  const label = `الحزب ${toArabicDigits(n)}`;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}، ${startLine(start)}`}
      hitSlop={6}
      onPress={() => onOpen(start)}
      style={({ pressed }) => [
        styles.hizb,
        {
          borderColor: colors.border,
          backgroundColor: pressed ? colors.tint : colors.card,
        },
      ]}
    >
      <AppText size={13} weight={600} color={colors.primary}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  list: {
    flex: 1,
    marginHorizontal: 20,
    borderWidth: 1,
    borderRadius: 16,
    overflow: 'hidden',
  },
  listAfterTabs: { marginTop: 14 },
  bookmarks: { flex: 1 },
  // Under the row's texts: 16 padding + 36 diamond + 12 gap.
  hizbs: {
    flexDirection: 'row',
    gap: 8,
    paddingStart: 64,
    paddingEnd: 16,
    paddingBottom: 12,
  },
  hizb: {
    minHeight: 36,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomGap: { height: 10 },
});
