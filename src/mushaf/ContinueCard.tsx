import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { toArabicDigits } from '../lib/digits';
import { useTheme } from '../theme/ThemeProvider';
import { AppText } from '../ui/AppText';
import { Icon } from '../ui/Icon';
import { juzOf, surahName, toGlobal, type AyahRef } from './meta';
import { useMushaf } from './store';

type Props = {
  /** `index`: S02 (gold card, with the juz); `home`: S01 (white card, book icon). */
  variant: 'index' | 'home';
  onOpen: (ayah: AyahRef) => void;
};

/** «سورة الكهف · آية ٧٥ · الجزء ١٥» on S02, «سورة الكهف · آية ٧٥» on Home (FR-016). */
export function continueLine(ref: AyahRef, variant: Props['variant']): string {
  const base = `${surahName(ref.surah)} · آية ${toArabicDigits(ref.ayah)}`;
  return variant === 'index'
    ? `${base} · الجزء ${toArabicDigits(juzOf(toGlobal(ref)))}`
    : base;
}

/**
 * «كمّل القراءة» (FR-015, FR-016): the last read position, saved automatically. Nothing is shown
 * until the first page has been opened.
 */
export function ContinueCard({ variant, onOpen }: Props) {
  const { colors } = useTheme();
  const { position } = useMushaf();
  if (!position) return null;

  const line = continueLine(position, variant);
  const onPress = () => onOpen(position);

  if (variant === 'index') {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`كمّل القراءة، ${line}`}
        onPress={onPress}
        style={[styles.indexCard, { backgroundColor: colors.goldbg }]}
      >
        <Icon name="bookmark" size={22} color={colors.ink} />
        <View style={styles.texts}>
          <AppText size={15} weight={700}>
            كمّل القراءة
          </AppText>
          <AppText size={13} color={colors.deep}>
            {line}
          </AppText>
        </View>
        <Icon name="forward" size={20} color={colors.ink} />
      </Pressable>
    );
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`كمّل القراءة، ${line}`}
      onPress={onPress}
      style={[
        styles.homeCard,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      <View style={[styles.homeIcon, { backgroundColor: colors.tint }]}>
        <Icon name="book" size={22} color={colors.primary} />
      </View>
      <View style={[styles.texts, styles.homeTexts]}>
        <AppText size={16} weight={600}>
          كمّل القراءة
        </AppText>
        <AppText size={13} color={colors.muted}>
          {line}
        </AppText>
      </View>
      <Icon name="forward" size={20} color={colors.primary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  indexCard: {
    marginTop: 14,
    marginHorizontal: 20,
    marginBottom: 10,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  texts: { flex: 1 },
  homeTexts: { gap: 2 },
  homeCard: {
    marginTop: 12,
    marginHorizontal: 20,
    borderWidth: 1,
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  homeIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
