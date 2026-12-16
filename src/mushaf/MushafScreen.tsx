import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { toArabicDigits } from '../lib/digits';
import type { QuranStackParamList } from '../navigation/types';
import { useTheme } from '../theme/ThemeProvider';
import { AppText } from '../ui/AppText';
import { Icon } from '../ui/Icon';
import { HIT_44, PressableTarget } from '../ui/PressableTarget';
import { RoundButton } from '../ui/ScreenHeader';
import { fromGlobal, juzOf, surahName, toGlobal } from './meta';
import { MAX_SIZE, MIN_SIZE, SIZE_STEP } from './record';
import { bookmarksOnPage } from './pages';
import {
  savePosition,
  setSize,
  toggleBookmarkOnPage,
  useMushaf,
} from './store';
import TahaMushafView, {
  type LayoutStateEvent,
  type PageChangeEvent,
} from './TahaMushafViewNativeComponent';

type Props = NativeStackScreenProps<QuranStackParamList, 'Mushaf'>;

type PageState = {
  page: number;
  pageCount: number;
  firstAyah: number;
  nextFirstAyah: number;
};

/** «الجزء ١٥ · صفحة ١٢ من ٨٤٠ · اضغط على الاسم للتنقل» (FR-009); no page part before the first page. */
export function headerLine(firstAyah: number, page: PageState | null): string {
  const juz = `الجزء ${toArabicDigits(juzOf(firstAyah))}`;
  const pages = page
    ? ` · صفحة ${toArabicDigits(page.page)} من ${toArabicDigits(
        page.pageCount,
      )}`
    : '';
  return `${juz}${pages} · اضغط على الاسم للتنقل`;
}

/**
 * S03 (FR-007–FR-011): the native pager fills the page card; the header follows the page's first
 * ayah. Release 1 has no speaker button, no «قراءة | استماع» and no mini player (FR-026).
 */
export function MushafScreen({ navigation, route }: Props) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { size, bookmarks } = useMushaf();
  const routeAyah = toGlobal(route.params.ayah);

  // A new request jumps; the same screen gets new params when an index row is tapped again.
  const request = useRef(0);
  const [target, setTarget] = useState(() => ({
    ayah: routeAyah,
    request: ++request.current,
  }));
  useEffect(() => {
    setTarget(old =>
      old.ayah === routeAyah
        ? old
        : { ayah: routeAyah, request: ++request.current },
    );
  }, [routeAyah]);

  const [page, setPage] = useState<PageState | null>(null);
  const [layingOut, setLayingOut] = useState(true);
  const firstAyah = page?.firstAyah ?? target.ayah;
  const surah = fromGlobal(firstAyah).surah;

  const onPageChange = (e: { nativeEvent: PageChangeEvent }) => {
    const { page: p, pageCount, firstAyah: f, nextFirstAyah } = e.nativeEvent;
    setPage({ page: p, pageCount, firstAyah: f, nextFirstAyah });
    // FR-015: the store writes it 500 ms after the last page change.
    savePosition(fromGlobal(f));
  };
  const onLayoutState = (e: { nativeEvent: LayoutStateEvent }) => {
    setLayingOut(e.nativeEvent.state !== 'ready');
  };

  // FR-021: one button per page; filled while any bookmarked ayah is on the page.
  const marked =
    page !== null &&
    bookmarksOnPage(bookmarks, page.firstAyah, page.nextFirstAyah).length > 0;
  const toggleBookmark = () => {
    if (page) toggleBookmarkOnPage(page.firstAyah, page.nextFirstAyah);
  };

  // Research R7: the reader stays on the ayah it showed before the size changed.
  const changeSize = (next: number) => {
    setTarget({ ayah: firstAyah, request: ++request.current });
    setSize(next);
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <View style={[styles.header, { paddingTop: insets.top + 24 }]}>
        <RoundButton
          icon="back"
          accessibilityLabel="رجوع"
          onPress={() => navigation.goBack()}
        />
        <View style={styles.titleBlock}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${surahName(surah)}، افتح الفهرس`}
            // push, not navigate: back from the index returns to this same reader (FR-010).
            onPress={() => navigation.push('QuranIndex')}
            hitSlop={HIT_44}
            style={styles.name}
          >
            <AppText size={22} weight={700}>
              {surahName(surah)}
            </AppText>
            <Icon name="chevronDown" size={18} color={colors.primary} />
          </Pressable>
          <AppText size={13} color={colors.muted}>
            {headerLine(firstAyah, page)}
          </AppText>
        </View>
        <RoundButton
          icon={marked ? 'bookmarkFilled' : 'bookmark'}
          accessibilityLabel={
            marked ? 'علامة على الصفحة، مضافة' : 'علامة على الصفحة، مش مضافة'
          }
          onPress={toggleBookmark}
        />
      </View>
      <SizeBar
        size={size}
        onSmaller={() => changeSize(size - SIZE_STEP)}
        onBigger={() => changeSize(size + SIZE_STEP)}
      />
      <View
        style={[
          styles.card,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <TahaMushafView
          style={styles.pages}
          fontSize={size}
          target={target}
          textColor={colors.ink}
          titleFill={colors.tint}
          titleBorder={colors.gold}
          titleText={colors.primary}
          pageNumberColor={colors.muted}
          onPageChange={onPageChange}
          onLayoutState={onLayoutState}
        />
        {layingOut ? (
          <View
            testID="mushaf-laying-out"
            accessibilityLabel="بيجهّز الصفحات"
            style={[styles.progress, { backgroundColor: colors.gold }]}
          />
        ) : null}
      </View>
      <View style={styles.bottomGap} />
    </View>
  );
}

/** S03 «حجم الخط» row: «أ−» value «أ+», 18–44 in steps of 2 (FR-012). */
function SizeBar({
  size,
  onSmaller,
  onBigger,
}: {
  size: number;
  onSmaller: () => void;
  onBigger: () => void;
}) {
  const { colors } = useTheme();
  const atMin = size <= MIN_SIZE;
  const atMax = size >= MAX_SIZE;
  const button = [
    styles.sizeButton,
    { backgroundColor: colors.card, borderColor: colors.border },
  ];
  return (
    <View style={styles.sizeBar}>
      <AppText size={13} color={colors.muted}>
        حجم الخط
      </AppText>
      <View style={styles.sizeControls}>
        <PressableTarget
          width={44}
          height={44}
          accessibilityLabel="صغّر الخط"
          accessibilityState={{ disabled: atMin }}
          onPress={atMin ? undefined : onSmaller}
          style={[button, atMin && styles.disabled]}
        >
          <AppText size={14} color={colors.primary}>
            أ−
          </AppText>
        </PressableTarget>
        <AppText size={14} weight={600} style={styles.sizeValue}>
          {toArabicDigits(size)}
        </AppText>
        <PressableTarget
          width={44}
          height={44}
          accessibilityLabel="كبّر الخط"
          accessibilityState={{ disabled: atMax }}
          onPress={atMax ? undefined : onBigger}
          style={[button, atMax && styles.disabled]}
        >
          <AppText size={17} color={colors.primary}>
            أ+
          </AppText>
        </PressableTarget>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  titleBlock: { flex: 1, minWidth: 0 },
  name: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    minHeight: 44,
    alignSelf: 'flex-start',
  },
  sizeBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginHorizontal: 20,
  },
  sizeControls: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sizeButton: {
    borderWidth: 1,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sizeValue: { minWidth: 32, textAlign: 'center' },
  disabled: { opacity: 0.4 },
  card: {
    flex: 1,
    marginTop: 12,
    marginHorizontal: 20,
    borderWidth: 1,
    borderRadius: 18,
    overflow: 'hidden',
  },
  pages: { flex: 1 },
  progress: { position: 'absolute', top: 0, left: 0, right: 0, height: 2 },
  bottomGap: { height: 12 },
});
