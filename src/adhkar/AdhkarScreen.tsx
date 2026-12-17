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
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { toArabicDigits } from '../lib/digits';
import type { AdhkarStackParamList } from '../navigation/types';
import { useTheme } from '../theme/ThemeProvider';
import { AppText } from '../ui/AppText';
import { Icon } from '../ui/Icon';
import { PressableTarget } from '../ui/PressableTarget';
import { BELL_LABEL } from '../reminders/copy';
import { RoundButton, ScreenHeader } from '../ui/ScreenHeader';
import { AzkarDone } from './AzkarDone';
import { copyDhikr } from './copy';
import { LIST_KEYS, sequence, TOTAL_CHAPTERS, type ListKey } from './data';
import { DhikrCard, ON_INK } from './DhikrCard';
import { HIGHLIGHT_MS } from './HisnChapterScreen';
import { longHaptic, tapHaptic } from './haptics';
import { LIST_LABELS, listItems, progress, type ListItem } from './lists';
import {
  countDhikr,
  isFavorite,
  resetDhikr,
  restartSequence,
  toggleFavorite,
  useAdhkar,
} from './store';
import { usePeriod } from './usePeriod';

type Props = NativeStackScreenProps<AdhkarStackParamList, 'Adhkar'> & {
  onOpenSettings: () => void;
  /** Feature 7: the bell opens S16 (research R12). */
  onOpenAdhkarSettings: () => void;
};

/**
 * S09 / S38 / S25 (FR-004–FR-011): the five tabs, the progress line, the cards, and «تقبّل الله»
 * when the morning or evening adhkar are all done. Feature 7: `focus` (from a short reminder) scrolls
 * «عامة» to that dhikr and highlights it (FR-008).
 */
export function AdhkarScreen({
  navigation,
  route,
  onOpenSettings,
  onOpenAdhkarSettings,
}: Props) {
  const { colors } = useTheme();
  const period = usePeriod();
  const record = useAdhkar();
  const paramTab = route.params?.tab;
  const focus = route.params?.focus;
  const [tab, setTab] = useState<ListKey>(() => paramTab ?? period.defaultTab);
  useEffect(() => {
    if (paramTab) setTab(paramTab);
  }, [paramTab]);

  const items = useMemo(
    () => listItems(tab, record, period),
    [tab, record, period],
  );
  const list = useRef<FlatList<ListItem>>(null);
  const [highlight, setHighlight] = useState<number | undefined>(undefined);
  useEffect(() => {
    if (focus === undefined || tab !== 'general') return;
    // Taken once: a later visit to the tab must not jump again.
    navigation.setParams({ focus: undefined });
    const index = items.findIndex(item => item.itemKey === focus);
    if (index < 0) return;
    setHighlight(focus);
    if (index > 0) {
      // Let the list lay out first; a failed jump is retried by onScrollToIndexFailed.
      setTimeout(
        () => list.current?.scrollToIndex({ index, animated: true }),
        0,
      );
    }
  }, [focus, items, navigation, tab]);
  useEffect(() => {
    if (highlight === undefined) return;
    const timer = setTimeout(() => setHighlight(undefined), HIGHLIGHT_MS);
    return () => clearTimeout(timer);
  }, [highlight]);

  const { done, total } = progress(items);
  const allDone = total > 0 && done === total;

  // «راجع»: shows the list again until it is no longer all done (a reset, or Fajr).
  const [reviewing, setReviewing] = useState<ListKey | null>(null);
  useEffect(() => {
    if (!allDone && reviewing === tab) setReviewing(null);
  }, [allDone, reviewing, tab]);
  const showDone =
    (tab === 'morning' || tab === 'evening') && allDone && reviewing !== tab;

  const openSebha = useCallback(
    () => navigation.navigate('Sebha'),
    [navigation],
  );

  const renderItem: ListRenderItem<ListItem> = useCallback(
    ({ item }) => {
      const place = item.sequencePlace;
      return (
        <DhikrCard
          number={item.number}
          text={item.text}
          count={item.count}
          done={item.done}
          inactiveLabel={item.inactiveLabel}
          highlighted={tab === 'general' && highlight === item.itemKey}
          sequence={
            place
              ? {
                  line: sequence(item.number)?.line ?? '',
                  done: !!item.sequenceDone,
                  onOpen: () =>
                    navigation.navigate('Sebha', { sequence: place }),
                }
              : undefined
          }
          onCount={() => {
            const result = countDhikr(tab, item.itemKey);
            if (result === 'completed') longHaptic();
            else if (result === 'counted') tapHaptic();
          }}
          onReset={() => {
            if (place) restartSequence(place);
            else resetDhikr(tab, item.itemKey);
            tapHaptic();
          }}
          favorite={isFavorite(record, item.number)}
          onToggleFavorite={() => toggleFavorite(item.number)}
          onCopy={() => copyDhikr(item.number, item.text)}
        />
      );
    },
    [highlight, navigation, record, tab],
  );

  const header = (
    <ScreenHeader
      title="الأذكار"
      titleColor="ink"
      end={
        <RoundButton
          icon="gear"
          accessibilityLabel="الإعدادات"
          onPress={onOpenSettings}
        />
      }
    />
  );

  if (showDone) {
    return (
      <View style={[styles.screen, { backgroundColor: colors.bg }]}>
        {header}
        <AzkarDone
          tab={tab as 'morning' | 'evening'}
          onOpenSebha={openSebha}
          onReview={() => setReviewing(tab)}
        />
      </View>
    );
  }

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      {header}
      <Pressable
        accessible
        accessibilityRole="button"
        accessibilityLabel={`حصن المسلم، أذكار كل المواقف، ${toArabicDigits(
          TOTAL_CHAPTERS,
        )} باب`}
        onPress={() => navigation.navigate('Hisn')}
        style={[
          styles.hisn,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <View style={[styles.hisnIcon, { backgroundColor: colors.tint }]}>
          <Icon name="book" size={20} color={colors.primary} />
        </View>
        <View style={styles.hisnText}>
          <AppText size={15} weight={600}>
            حصن المسلم
          </AppText>
          <AppText size={12} color={colors.muted}>
            {`أذكار كل المواقف · ${toArabicDigits(TOTAL_CHAPTERS)} باب`}
          </AppText>
        </View>
        <Icon name="forward" size={20} color={colors.primary} />
      </Pressable>
      <View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          accessibilityRole="tablist"
          accessibilityLabel="قوائم الأذكار"
          contentContainerStyle={styles.tabs}
        >
          {LIST_KEYS.map(key => {
            const selected = key === tab;
            return (
              <Pressable
                key={key}
                accessible
                accessibilityRole="tab"
                accessibilityLabel={LIST_LABELS[key]}
                accessibilityState={{ selected }}
                hitSlop={{ top: 2, bottom: 2 }}
                onPress={() => setTab(key)}
                style={[
                  styles.tab,
                  selected
                    ? { backgroundColor: colors.inkbg }
                    : [
                        styles.tabIdle,
                        {
                          backgroundColor: colors.card,
                          borderColor: colors.border,
                        },
                      ],
                ]}
              >
                <AppText
                  size={14}
                  weight={selected ? 600 : 400}
                  color={selected ? ON_INK : colors.muted}
                >
                  {LIST_LABELS[key]}
                </AppText>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>
      <View style={styles.progressRow}>
        <View
          style={[styles.track, { backgroundColor: colors.strip }]}
          accessible
          accessibilityRole="progressbar"
          accessibilityLabel={`${toArabicDigits(done)} من ${toArabicDigits(
            total,
          )}`}
          accessibilityValue={{ min: 0, max: total, now: done }}
        >
          <View
            style={[
              styles.fill,
              {
                backgroundColor: colors.gold,
                width: `${total ? (done / total) * 100 : 0}%`,
              },
            ]}
          />
        </View>
        <AppText size={12} color={colors.muted}>
          {`${toArabicDigits(done)} من ${toArabicDigits(total)}`}
        </AppText>
        <Pressable
          accessible
          accessibilityRole="button"
          accessibilityLabel="السبحة"
          onPress={openSebha}
          hitSlop={{ top: 2, bottom: 2 }}
          style={[
            styles.sebha,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Icon name="beads" size={16} color={colors.primary} />
          <AppText size={13} weight={600} color={colors.primary}>
            السبحة
          </AppText>
        </Pressable>
        <PressableTarget
          width={44}
          height={44}
          accessibilityLabel={BELL_LABEL}
          onPress={onOpenAdhkarSettings}
          style={[
            styles.bell,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Icon name="bell" size={18} color={colors.primary} />
        </PressableTarget>
      </View>
      <AppText size={12} color={colors.muted} style={styles.hint}>
        اضغط على الذكر عشان تعدّ
      </AppText>
      <FlatList
        ref={list}
        key={tab}
        testID="adhkar-list"
        data={items}
        extraData={highlight}
        keyExtractor={item => String(item.itemKey)}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        style={styles.flex}
        initialNumToRender={8}
        windowSize={7}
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
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  hisn: {
    marginHorizontal: 20,
    marginBottom: 12,
    borderWidth: 1,
    borderRadius: 16,
    paddingVertical: 10,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  hisnIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hisnText: { flex: 1, gap: 2 },
  tabs: { paddingHorizontal: 20, gap: 8 },
  tab: {
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: 20,
    justifyContent: 'center',
  },
  tabIdle: { borderWidth: 1 },
  progressRow: {
    marginTop: 12,
    marginHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  track: { flex: 1, height: 6, borderRadius: 3, overflow: 'hidden' },
  fill: { height: 6, borderRadius: 3 },
  sebha: {
    minHeight: 44,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  bell: {
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hint: { marginTop: 6, marginHorizontal: 20 },
  list: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 12, gap: 10 },
});
