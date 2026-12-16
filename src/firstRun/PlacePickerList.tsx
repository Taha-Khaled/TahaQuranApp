import React, { useContext, useEffect, useMemo, useRef, useState } from 'react';
import { NavigationContext } from '@react-navigation/native';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { filterEntries, searchKeys } from '../places/search';
import { useTheme } from '../theme/ThemeProvider';
import { AppText } from '../ui/AppText';
import { AppTextInput } from '../ui/AppTextInput';
import { PrimaryButton } from '../ui/Buttons';
import { Icon } from '../ui/Icon';
import { RoundButton, ScreenHeader } from '../ui/ScreenHeader';

export type PickerRow = {
  key: string;
  name: string;
  /** Extra names the filter also matches (English name, the governorate's capital). */
  searchNames: readonly string[];
};

type Props = {
  title: string;
  filterPlaceholder: string;
  heading: string;
  emptyText: string;
  rows: readonly PickerRow[];
  selectedKey: string | null;
  onSelect: (key: string) => void;
  onBack: () => void;
  /** Called once with the picked row; later presses are ignored until the screen changes. */
  onContinue: (key: string) => void;
  /** Reason line above the list (FR-018). */
  reason?: string;
  /** «استخدم موقعي الحالي» (step 1 only). */
  useLocation?: { onPress: () => void; busy: boolean; busyLabel: string };
  /** Fixed button text (step 2 in «احفظ» mode, FR-019); default «كمّل ب<name>». */
  continueLabel?: string;
};

const SEARCH_ICON = 18;

/** S17 style, shared by both picker steps (FR-011, FR-012, FR-015). */
export function PlacePickerList({
  title,
  filterPlaceholder,
  heading,
  emptyText,
  rows,
  selectedKey,
  onSelect,
  onBack,
  onContinue,
  reason,
  useLocation,
  continueLabel,
}: Props) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  // Ignores a second quick press. Unlocked when the screen shows again (back from step 2).
  const continued = useRef(false);
  const navigation = useContext(NavigationContext);
  useEffect(
    () =>
      navigation?.addListener('focus', () => {
        continued.current = false;
      }),
    [navigation],
  );

  // Search keys are built once per list, not on every letter (SC-003).
  const keyed = useMemo(
    () => rows.map(row => ({ row, keys: searchKeys([row.name, ...row.searchNames]) })),
    [rows],
  );
  const visible = useMemo(
    () => filterEntries(keyed, query, e => e.keys).map(e => e.row),
    [keyed, query],
  );
  const selected = rows.find(r => r.key === selectedKey) ?? null;

  const handleContinue = () => {
    if (selected === null || continued.current) {
      return;
    }
    continued.current = true;
    onContinue(selected.key);
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <ScreenHeader
        title={title}
        titleColor="ink"
        start={<RoundButton icon="back" accessibilityLabel="رجوع" onPress={onBack} />}
      />

      <View style={styles.filter}>
        <AppTextInput
          value={query}
          onChangeText={setQuery}
          placeholder={filterPlaceholder}
          accessibilityLabel={filterPlaceholder}
          returnKeyType="search"
          style={styles.input}
        />
        <View style={styles.searchIcon} pointerEvents="none">
          <Icon name="search" size={SEARCH_ICON} color={colors.muted} />
        </View>
      </View>

      {useLocation ? (
        <Pressable
          accessible
          accessibilityRole="button"
          accessibilityLabel={useLocation.busy ? useLocation.busyLabel : 'استخدم موقعي الحالي'}
          accessibilityState={{ disabled: useLocation.busy, busy: useLocation.busy }}
          disabled={useLocation.busy}
          onPress={useLocation.onPress}
          style={[
            styles.useLocation,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}>
          <Icon name="pin" size={20} color={colors.primary} />
          <AppText size={15} weight={600} color={colors.primary}>
            {useLocation.busy ? useLocation.busyLabel : 'استخدم موقعي الحالي'}
          </AppText>
        </Pressable>
      ) : null}

      {reason ? (
        <AppText size={14} color={colors.primary} weight={600} style={styles.reason}>
          {reason}
        </AppText>
      ) : null}

      <AppText
        accessibilityRole="header"
        size={13}
        weight={600}
        color={colors.muted}
        style={styles.heading}>
        {heading}
      </AppText>

      <View
        style={[styles.listBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <FlatList
          data={visible}
          keyExtractor={row => row.key}
          keyboardShouldPersistTaps="handled"
          initialNumToRender={14}
          ListEmptyComponent={
            <AppText size={14} color={colors.muted} style={styles.empty}>
              {emptyText}
            </AppText>
          }
          renderItem={({ item }) => {
            const isSelected = item.key === selectedKey;
            return (
              <Pressable
                accessible
                accessibilityRole="button"
                accessibilityLabel={item.name}
                accessibilityState={{ selected: isSelected }}
                onPress={() => onSelect(item.key)}
                style={[
                  styles.row,
                  { borderBottomColor: colors.tint },
                  isSelected ? { backgroundColor: colors.tint } : null,
                ]}>
                <AppText size={15} weight={600} style={styles.rowName}>
                  {item.name}
                </AppText>
                {isSelected ? <Icon name="check" size={20} color={colors.primary} /> : null}
              </Pressable>
            );
          }}
        />
      </View>

      <View style={[styles.footer, { paddingBottom: 28 + insets.bottom }]}>
        <PrimaryButton
          label={continueLabel ?? (selected ? `كمّل ب${selected.name}` : 'كمّل')}
          disabled={selected === null}
          onPress={handleContinue}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  filter: { marginHorizontal: 20, justifyContent: 'center' },
  input: { paddingStart: 44 },
  searchIcon: { position: 'absolute', start: 14 },
  useLocation: {
    marginHorizontal: 20,
    marginTop: 12,
    minHeight: 52,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  reason: { marginHorizontal: 20, marginTop: 12 },
  heading: { marginHorizontal: 20, marginTop: 16, marginBottom: 8 },
  listBox: {
    marginHorizontal: 20,
    borderWidth: 1,
    borderRadius: 16,
    overflow: 'hidden',
    flex: 1,
    minHeight: 0,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    paddingHorizontal: 16,
    minHeight: 56,
    borderBottomWidth: 1,
  },
  rowName: { flex: 1 },
  empty: { padding: 16, textAlign: 'center' },
  footer: { paddingHorizontal: 20, paddingTop: 12 },
});
