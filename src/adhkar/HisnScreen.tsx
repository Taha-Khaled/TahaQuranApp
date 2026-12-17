import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { toArabicDigits } from '../lib/digits';
import type { AdhkarStackParamList } from '../navigation/types';
import { useTheme } from '../theme/ThemeProvider';
import { AppText } from '../ui/AppText';
import { Icon } from '../ui/Icon';
import { RoundButton, ScreenHeader } from '../ui/ScreenHeader';
import { adhkarCount, chaptersCount } from './counting';
import {
  chapter,
  chips,
  dhikr,
  groups,
  TOTAL_ADHKAR,
  TOTAL_CHAPTERS,
} from './data';
import { useAdhkar } from './store';

type Props = NativeStackScreenProps<AdhkarStackParamList, 'Hisn'>;

/** FR-019: the first 3 favorites, then «كل المفضلة · N أذكار» shows the rest in place. */
const FIRST_FAVORITES = 3;

/**
 * S34 (FR-016, FR-017, FR-019): favorites, the most used chapters, the 16 groups that open in
 * place, and the book credit. No search (phase 2).
 */
export function HisnScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const { favorites } = useAdhkar();
  const [open, setOpen] = useState<number | null>(null);
  const [allFavorites, setAllFavorites] = useState(false);
  const openChapter = (n: number, d?: number) =>
    navigation.navigate(
      'HisnChapter',
      d ? { chapter: n, dhikr: d } : { chapter: n },
    );
  const shown = allFavorites ? favorites : favorites.slice(0, FIRST_FAVORITES);

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <ScreenHeader
        title="حصن المسلم"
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
          {`${toArabicDigits(TOTAL_CHAPTERS)} باب · ${toArabicDigits(
            TOTAL_ADHKAR,
          )} ذكر`}
        </AppText>
      </ScreenHeader>
      <ScrollView contentContainerStyle={styles.content}>
        {favorites.length > 0 ? (
          <>
            <View style={styles.sectionRow}>
              <Icon name="heartFilled" size={15} color={colors.primary} />
              <SectionTitle text="المفضلة" />
            </View>
            <View
              style={[
                styles.box,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              {shown.map(f => {
                const d = dhikr(f.number);
                const where = `${chapter(d.chapter).name} · ${toArabicDigits(
                  d.number,
                )}`;
                return (
                  <Pressable
                    key={f.number}
                    accessible
                    accessibilityRole="button"
                    accessibilityLabel={`${d.text}، ${where}`}
                    onPress={() => openChapter(d.chapter, d.number)}
                    style={[
                      styles.favorite,
                      { borderBottomColor: colors.tint },
                    ]}
                  >
                    <AppText
                      variant="adhkar"
                      size={16}
                      numberOfLines={1}
                      style={styles.favoriteText}
                    >
                      {d.text}
                    </AppText>
                    <AppText size={12} color={colors.muted}>
                      {where}
                    </AppText>
                  </Pressable>
                );
              })}
              {favorites.length > FIRST_FAVORITES && !allFavorites ? (
                <Pressable
                  accessible
                  accessibilityRole="button"
                  onPress={() => setAllFavorites(true)}
                  style={[
                    styles.allFavorites,
                    { backgroundColor: colors.tint },
                  ]}
                >
                  <AppText size={13} weight={600} color={colors.primary}>
                    {`كل المفضلة · ${adhkarCount(favorites.length)}`}
                  </AppText>
                </Pressable>
              ) : null}
            </View>
          </>
        ) : null}

        <View style={styles.sectionRow}>
          <SectionTitle text="الأكثر استخداماً" />
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chips}
        >
          {chips.map(c => (
            <Pressable
              key={c.chapter}
              accessible
              accessibilityRole="button"
              accessibilityLabel={c.label}
              hitSlop={{ top: 2, bottom: 2 }}
              onPress={() => openChapter(c.chapter)}
              style={[
                styles.chip,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <AppText size={13}>{c.label}</AppText>
            </Pressable>
          ))}
        </ScrollView>

        <View style={styles.sectionRow}>
          <SectionTitle text="الأبواب حسب الموقف" />
        </View>
        <View
          style={[
            styles.box,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          {groups.map((g, i) => {
            const expanded = open === i;
            return (
              <View key={g.name}>
                <Pressable
                  accessible
                  accessibilityRole="button"
                  accessibilityLabel={`${g.name}، ${chaptersCount(
                    g.chapters.length,
                  )}`}
                  accessibilityState={{ expanded }}
                  onPress={() => setOpen(expanded ? null : i)}
                  style={[
                    styles.group,
                    i < groups.length - 1 || expanded
                      ? [styles.divider, { borderBottomColor: colors.tint }]
                      : null,
                  ]}
                >
                  <AppText
                    size={15}
                    weight={expanded ? 700 : 500}
                    style={styles.grow}
                  >
                    {g.name}
                  </AppText>
                  <AppText size={12} color={colors.muted}>
                    {chaptersCount(g.chapters.length)}
                  </AppText>
                  <View style={expanded ? styles.up : null}>
                    <Icon name="chevronDown" size={18} color={colors.primary} />
                  </View>
                </Pressable>
                {expanded ? (
                  <View
                    style={[styles.chapters, { backgroundColor: colors.tint }]}
                  >
                    {g.chapters.map((n, j) => {
                      const c = chapter(n);
                      const count = adhkarCount(c.adhkar.length);
                      return (
                        <Pressable
                          key={n}
                          accessible
                          accessibilityRole="button"
                          accessibilityLabel={`باب ${toArabicDigits(n)}، ${
                            c.name
                          }، ${count}`}
                          onPress={() => openChapter(n)}
                          style={[
                            styles.chapterRow,
                            j < g.chapters.length - 1
                              ? [
                                  styles.divider,
                                  { borderBottomColor: colors.border },
                                ]
                              : null,
                          ]}
                        >
                          <View
                            style={[
                              styles.chapterNumber,
                              { backgroundColor: colors.card },
                            ]}
                          >
                            <AppText
                              size={12}
                              weight={700}
                              color={colors.primary}
                            >
                              {toArabicDigits(n)}
                            </AppText>
                          </View>
                          <AppText size={14} style={styles.grow}>
                            {c.name}
                          </AppText>
                          <AppText size={12} color={colors.muted}>
                            {count}
                          </AppText>
                        </Pressable>
                      );
                    })}
                  </View>
                ) : null}
              </View>
            );
          })}
        </View>
        <AppText size={12} color={colors.muted} style={styles.credit}>
          {
            '«حصن المسلم من أذكار الكتاب والسنة» للشيخ سعيد بن علي بن وهف القحطاني\nوقف لله تعالى'
          }
        </AppText>
      </ScrollView>
    </View>
  );
}

function SectionTitle({ text }: { text: string }) {
  const { colors } = useTheme();
  return (
    <AppText
      accessibilityRole="header"
      size={13}
      weight={600}
      color={colors.primary}
    >
      {text}
    </AppText>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingBottom: 24 },
  grow: { flex: 1 },
  sectionRow: {
    marginTop: 16,
    marginBottom: 8,
    marginHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  box: {
    marginHorizontal: 20,
    borderWidth: 1,
    borderRadius: 16,
    overflow: 'hidden',
  },
  favorite: {
    minHeight: 52,
    paddingVertical: 10,
    paddingHorizontal: 16,
    gap: 2,
    borderBottomWidth: 1,
  },
  favoriteText: { lineHeight: 26 },
  allFavorites: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chips: { paddingHorizontal: 20, gap: 8 },
  chip: {
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    justifyContent: 'center',
  },
  group: {
    minHeight: 54,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  divider: { borderBottomWidth: 1 },
  up: { transform: [{ rotate: '180deg' }] },
  chapters: {
    marginHorizontal: 12,
    marginVertical: 12,
    borderRadius: 12,
    overflow: 'hidden',
  },
  chapterRow: {
    minHeight: 48,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  chapterNumber: {
    minWidth: 30,
    height: 24,
    borderRadius: 8,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  credit: {
    marginTop: 14,
    marginHorizontal: 20,
    textAlign: 'center',
    lineHeight: 22,
  },
});
