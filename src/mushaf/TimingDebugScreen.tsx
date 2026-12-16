import React, { useState } from 'react';
import {
  type LayoutChangeEvent,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { toArabicDigits } from '../lib/digits';
import { useTheme } from '../theme/ThemeProvider';
import { AppText } from '../ui/AppText';
import { PrimaryButton } from '../ui/Buttons';
import NativeTahaMushaf, { type TimingRow } from './NativeTahaMushaf';

/**
 * TEMPORARY (task T017, quickstart §0): measures pagination on the owner's phone before any UI
 * work. Removed when the «القرآن» tab gets its real screens. The page card has S03's place and size
 * (docs/design/html/S03QuranPage.html): header, size bar, then the card whose inner box, above the
 * page number, is the reading area.
 */
const S03 = {
  /** Header: padding 24 + 12 around a 44dp title row and a 13px line. */
  header: 102,
  /** «حجم الخط» bar: 44dp buttons. */
  sizeBar: 44,
  cardMarginTop: 12,
  cardSide: 20,
  cardPadTop: 18,
  cardPadSide: 18,
  cardPadBottom: 22,
  /** Page number (12px) and the 16dp gap above it. */
  pageNumber: 34,
  bottomGap: 12,
};

type Box = { width: number; height: number };

const fmt = (n: number, digits = 0) => toArabicDigits(n.toFixed(digits));

export function TimingDebugScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [box, setBox] = useState<Box | null>(null);
  const [rows, setRows] = useState<TimingRow[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setBox({ width: Math.round(width), height: Math.round(height) });
  };

  const run = async () => {
    if (!box) return;
    setBusy(true);
    setError(null);
    try {
      setRows(await NativeTahaMushaf.debugTiming(box.width, box.height));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  const pass = (r: TimingRow) =>
    r.coldMs <= (r.size === 44 ? 1000 : 700) &&
    r.cachedMs <= 50 &&
    r.lookupUs <= 1000;

  return (
    <View
      style={[
        styles.screen,
        { backgroundColor: colors.bg, paddingTop: insets.top },
      ]}
    >
      <View style={[styles.header, { height: S03.header }]}>
        <AppText size={22} weight={700}>
          قياس سرعة تقسيم الصفحات
        </AppText>
        <AppText size={13} color={colors.muted}>
          شاشة مؤقتة للتجربة على الموبايل بس
        </AppText>
      </View>
      <View style={[styles.sizeBar, { height: S03.sizeBar }]}>
        <PrimaryButton
          label="ابدأ"
          busy={busy}
          busyLabel="بيقيس…"
          disabled={!box}
          onPress={run}
        />
      </View>
      <View
        style={[
          styles.card,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <View style={styles.reading} onLayout={onLayout}>
          <ScrollView>
            <AppText size={13} color={colors.muted}>
              {box
                ? `مساحة القراءة: ${toArabicDigits(
                    box.width,
                  )} × ${toArabicDigits(box.height)}`
                : 'بيقيس المساحة…'}
            </AppText>
            {error ? (
              <AppText size={14} color={colors.primary} style={styles.gap}>
                {`حصلت مشكلة: ${error}`}
              </AppText>
            ) : null}
            {rows?.map(r => (
              <View
                key={r.size}
                style={[styles.row, { borderColor: colors.border }]}
              >
                <AppText size={16} weight={700}>
                  {`حجم ${toArabicDigits(r.size)} ${pass(r) ? '✓' : '✗'}`}
                </AppText>
                <AppText size={14}>{`أول مرة: ${fmt(r.coldMs)} م.ث`}</AppText>
                <AppText size={14}>{`من الكاش: ${fmt(
                  r.cachedMs,
                  1,
                )} م.ث`}</AppText>
                <AppText size={14}>{`عدد الصفحات: ${toArabicDigits(
                  r.pageCount,
                )}`}</AppText>
                <AppText size={14}>{`البحث عن صفحة آية: ${fmt(
                  r.lookupUs,
                  2,
                )} ميكروثانية`}</AppText>
              </View>
            ))}
            {rows?.[0] ? (
              <AppText size={13} color={colors.muted} style={styles.gap}>
                {`تحميل النص: ${fmt(rows[0].textMs)} م.ث (مرة واحدة)`}
              </AppText>
            ) : null}
          </ScrollView>
        </View>
        <View style={{ height: S03.pageNumber }} />
      </View>
      <View style={{ height: S03.bottomGap }} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 12,
    justifyContent: 'center',
  },
  sizeBar: { marginHorizontal: 20, justifyContent: 'center' },
  card: {
    flex: 1,
    marginTop: S03.cardMarginTop,
    marginHorizontal: S03.cardSide,
    borderWidth: 1,
    borderRadius: 18,
    paddingTop: S03.cardPadTop,
    paddingHorizontal: S03.cardPadSide,
    paddingBottom: S03.cardPadBottom,
  },
  reading: { flex: 1 },
  row: { borderTopWidth: 1, paddingVertical: 8, marginTop: 8 },
  gap: { marginTop: 8 },
});
