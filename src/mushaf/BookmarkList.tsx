import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { toArabicDigits } from '../lib/digits';
import { useTheme } from '../theme/ThemeProvider';
import { AppText } from '../ui/AppText';
import { Icon } from '../ui/Icon';
import { PressableTarget } from '../ui/PressableTarget';
import { bookmarkAge } from './age';
import { juzOf, surahName, toGlobal, type AyahRef } from './meta';
import type { Bookmark } from './record';
import { removeBookmark, useMushaf } from './store';

/** «آية ٧٥ · الجزء ١٦ · النهارده» (FR-022). */
export function bookmarkLine(b: Bookmark, now: number): string {
  return `آية ${toArabicDigits(b.ayah)} · الجزء ${toArabicDigits(
    juzOf(toGlobal(b)),
  )} · ${bookmarkAge(b.addedAt, now)}`;
}

/** S40: the «العلامات» tab, newest first, «×» removes at once (FR-022–FR-024). */
export function BookmarkList({
  onOpen,
  now = Date.now(),
}: {
  onOpen: (ayah: AyahRef) => void;
  /** Tests pin the clock for the ages. */
  now?: number;
}) {
  const { colors } = useTheme();
  const { bookmarks } = useMushaf();
  const newestFirst = [...bookmarks].sort((a, b) => b.addedAt - a.addedAt);

  return (
    <ScrollView
      testID="bookmark-list"
      style={styles.scroll}
      contentContainerStyle={styles.content}
    >
      <View
        style={[
          styles.card,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        {newestFirst.length === 0 ? (
          <AppText size={14} color={colors.muted} style={styles.empty}>
            لسه مفيش علامات
          </AppText>
        ) : (
          newestFirst.map((b, i) => {
            const name = surahName(b.surah);
            const line = bookmarkLine(b, now);
            return (
              <View
                key={`${b.surah}:${b.ayah}`}
                style={[
                  styles.row,
                  i < newestFirst.length - 1 && styles.divider,
                  { borderBottomColor: colors.tint },
                ]}
              >
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`${name}، ${line}`}
                  onPress={() => onOpen({ surah: b.surah, ayah: b.ayah })}
                  style={styles.open}
                >
                  <View style={[styles.icon, { backgroundColor: colors.tint }]}>
                    <Icon
                      name="bookmarkFilled"
                      size={20}
                      color={colors.primary}
                    />
                  </View>
                  <View style={styles.texts}>
                    <AppText size={15} weight={600}>
                      {name}
                    </AppText>
                    <AppText size={12} color={colors.muted}>
                      {line}
                    </AppText>
                  </View>
                </Pressable>
                <PressableTarget
                  width={44}
                  height={44}
                  accessibilityLabel={`امسح علامة ${name}`}
                  onPress={() => removeBookmark(b)}
                  style={styles.remove}
                >
                  <Icon name="close" size={18} color={colors.nav} />
                </PressableTarget>
              </View>
            );
          })
        )}
      </View>
      <AppText size={12} color={colors.muted} style={styles.hint}>
        ضيف علامة من زرار العلامة فوق صفحة المصحف. العلامات بتتحفظ على موبايلك.
      </AppText>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { paddingBottom: 12 },
  card: {
    marginHorizontal: 20,
    borderWidth: 1,
    borderRadius: 16,
    overflow: 'hidden',
  },
  empty: { textAlign: 'center', paddingVertical: 24, paddingHorizontal: 16 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingStart: 16,
    paddingEnd: 6,
  },
  divider: { borderBottomWidth: 1 },
  open: {
    flex: 1,
    minHeight: 60,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  icon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: { flex: 1, gap: 2 },
  remove: { alignItems: 'center', justifyContent: 'center' },
  hint: { marginTop: 12, marginHorizontal: 24, lineHeight: 20 },
});
