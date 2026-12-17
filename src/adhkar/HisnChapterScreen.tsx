import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  FlatList,
  type ListRenderItem,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { toArabicDigits } from '../lib/digits';
import type { AdhkarStackParamList } from '../navigation/types';
import { useTheme } from '../theme/ThemeProvider';
import { AppText } from '../ui/AppText';
import { Icon } from '../ui/Icon';
import { RoundButton, ScreenHeader } from '../ui/ScreenHeader';
import { copyDhikr } from './copy';
import { adhkarCount } from './counting';
import {
  chapter as chapterOf,
  dhikr,
  nextChapter,
  sequence,
  type Dhikr,
  type SequencePlace,
} from './data';
import { DhikrCard } from './DhikrCard';
import { longHaptic, tapHaptic } from './haptics';
import { countsOf, sequenceOf } from './record';
import {
  countDhikr,
  isFavorite,
  resetDhikr,
  restartSequence,
  toggleFavorite,
  useAdhkar,
} from './store';
import { usePeriod } from './usePeriod';

type Props = NativeStackScreenProps<AdhkarStackParamList, 'HisnChapter'>;

/** FR-020: how long a favorite opened from S34 stays highlighted. */
export const HIGHLIGHT_MS = 1500;

const CHAPTER_SEQUENCES: Record<number, SequencePlace> = {
  69: 'chapter:69',
  106: 'chapter:106',
};

/** S35 (FR-018): one chapter's adhkar with their counters, references and the next chapter. */
export function HisnChapterScreen({ navigation, route }: Props) {
  const { colors } = useTheme();
  const period = usePeriod();
  const record = useAdhkar();
  const { chapter: number, dhikr: target } = route.params;
  const chapter = chapterOf(number);
  const next = nextChapter(number);
  const items = useMemo(() => chapter.adhkar.map(dhikr), [chapter]);
  const counts = countsOf(record, 'chapter', period);

  const list = useRef<FlatList<Dhikr>>(null);
  const [highlight, setHighlight] = useState<number | undefined>(target);
  useEffect(() => {
    if (target === undefined) return;
    setHighlight(target);
    const index = chapter.adhkar.indexOf(target);
    if (index > 0) {
      // Let the list lay out first; a failed jump is retried by onScrollToIndexFailed.
      setTimeout(
        () => list.current?.scrollToIndex({ index, animated: true }),
        0,
      );
    }
    const timer = setTimeout(() => setHighlight(undefined), HIGHLIGHT_MS);
    return () => clearTimeout(timer);
  }, [chapter, target]);

  const renderItem: ListRenderItem<Dhikr> = useCallback(
    ({ item }) => {
      const place = CHAPTER_SEQUENCES[item.number];
      const steps = place ? sequence(item.number)?.steps.length ?? 0 : 0;
      return (
        <DhikrCard
          layout="chapter"
          number={item.number}
          text={item.text}
          count={item.count}
          done={counts[String(item.number)] ?? 0}
          reference={item.reference}
          highlighted={highlight === item.number}
          sequence={
            place
              ? {
                  line: sequence(item.number)?.line ?? '',
                  done: sequenceOf(record, place, period).step >= steps,
                  onOpen: () =>
                    navigation.navigate('Sebha', { sequence: place }),
                }
              : undefined
          }
          onCount={() => {
            const result = countDhikr('chapter', item.number);
            if (result === 'completed') longHaptic();
            else if (result === 'counted') tapHaptic();
          }}
          onReset={() => {
            if (place) restartSequence(place);
            else resetDhikr('chapter', item.number);
            tapHaptic();
          }}
          favorite={isFavorite(record, item.number)}
          onToggleFavorite={() => toggleFavorite(item.number)}
          onCopy={() => copyDhikr(item.number, item.text)}
        />
      );
    },
    [counts, highlight, navigation, period, record],
  );

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <ScreenHeader
        title={chapter.name}
        titleColor="ink"
        start={
          <RoundButton
            icon="back"
            accessibilityLabel="رجوع"
            onPress={() => navigation.goBack()}
          />
        }
      >
        <AppText size={13} color={colors.muted}>
          {`حصن المسلم · باب ${toArabicDigits(number)} · ${adhkarCount(
            chapter.adhkar.length,
          )}`}
        </AppText>
      </ScreenHeader>
      <AppText size={12} color={colors.muted} style={styles.hint}>
        الذكر اللي بيتكرر، اضغط على العدّاد عشان تعدّ
      </AppText>
      <FlatList
        ref={list}
        testID="chapter-list"
        data={items}
        keyExtractor={item => String(item.number)}
        renderItem={renderItem}
        extraData={highlight}
        initialNumToRender={8}
        contentContainerStyle={styles.list}
        onScrollToIndexFailed={info => {
          list.current?.scrollToOffset({
            offset: info.averageItemLength * info.index,
            animated: false,
          });
          setTimeout(
            () =>
              list.current?.scrollToIndex({
                index: info.index,
                animated: true,
              }),
            100,
          );
        }}
        ListFooterComponent={
          next ? (
            <Pressable
              accessible
              accessibilityRole="button"
              accessibilityLabel={`الباب الجاي، ${toArabicDigits(
                next.number,
              )}، ${next.name}`}
              onPress={() =>
                navigation.replace('HisnChapter', { chapter: next.number })
              }
              style={[styles.next, { backgroundColor: colors.strip }]}
            >
              <View style={styles.nextText}>
                <AppText size={12} color={colors.muted}>
                  {`الباب الجاي · ${toArabicDigits(next.number)}`}
                </AppText>
                <AppText size={15} weight={600}>
                  {next.name}
                </AppText>
              </View>
              <Icon name="forward" size={20} color={colors.primary} />
            </Pressable>
          ) : undefined
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  hint: { marginHorizontal: 20, marginBottom: 10 },
  list: { paddingHorizontal: 20, paddingBottom: 16, gap: 10 },
  next: {
    marginTop: 2,
    minHeight: 56,
    borderRadius: 14,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  nextText: { flex: 1, gap: 2 },
});
