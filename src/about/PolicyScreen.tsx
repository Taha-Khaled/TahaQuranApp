import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { AppText } from '../ui/AppText';
import { RoundButton, ScreenHeader } from '../ui/ScreenHeader';
import { policy, type PolicyBlock, type Span } from './data';
import { POLICY_ROW } from './AboutScreen';

/** «سياسة الخصوصية» (feature 7, FR-022): the policy as written, on the phone, offline. */
export function PolicyScreen({ onBack }: { onBack: () => void }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <ScreenHeader
        title={POLICY_ROW}
        titleColor="ink"
        start={
          <RoundButton icon="back" accessibilityLabel="رجوع" onPress={onBack} />
        }
      />
      <ScrollView contentContainerStyle={styles.scroll}>
        {policy.blocks.map((block, i) => (
          <Block key={i} block={block} />
        ))}
      </ScrollView>
    </View>
  );
}

function Spans({ spans }: { spans: Span[] }) {
  return (
    <>
      {spans.map((span, i) =>
        span.bold ? (
          <AppText key={i} size={14} weight={700}>
            {span.text}
          </AppText>
        ) : (
          span.text
        ),
      )}
    </>
  );
}

function Block({ block }: { block: PolicyBlock }) {
  const { colors } = useTheme();
  if ('h' in block) {
    return (
      <AppText
        accessibilityRole="header"
        size={block.h === 1 ? 18 : block.h === 2 ? 16 : 15}
        weight={700}
        color={block.h === 1 ? colors.ink : colors.primary}
        style={block.h === 1 ? styles.h1 : styles.h}
      >
        {block.text}
      </AppText>
    );
  }
  if ('p' in block) {
    return (
      <AppText size={14} style={styles.p}>
        <Spans spans={block.p} />
      </AppText>
    );
  }
  if ('ul' in block) {
    return (
      <View style={styles.list}>
        {block.ul.map((item, i) => (
          <View key={i} style={styles.item}>
            <AppText size={14} color={colors.primary}>
              •
            </AppText>
            <AppText size={14} style={styles.itemText}>
              <Spans spans={item} />
            </AppText>
          </View>
        ))}
      </View>
    );
  }
  const { head, rows } = block.table;
  return (
    <View style={styles.list}>
      {rows.map((row, i) => (
        <View
          key={i}
          style={[
            styles.tableRow,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          {row.map((cell, j) => (
            <AppText
              key={j}
              size={j === 0 ? 15 : 13}
              weight={j === 0 ? 700 : 400}
            >
              {j === 0 ? cell : `${head[j] ?? ''}: ${cell}`}
            </AppText>
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingBottom: 32 },
  h1: { marginBottom: 8 },
  h: { marginTop: 18, marginBottom: 6 },
  p: { lineHeight: 24, marginBottom: 8 },
  list: { gap: 6, marginBottom: 8 },
  item: { flexDirection: 'row', gap: 8 },
  itemText: { flex: 1, lineHeight: 24 },
  tableRow: { borderWidth: 1, borderRadius: 12, padding: 12, gap: 4 },
});
