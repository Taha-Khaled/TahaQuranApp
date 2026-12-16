import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { AppText } from './AppText';

export type SegmentedOption<T extends string> = { value: T; label: string };

type Props<T extends string> = {
  /** Arabic label of the group, read by screen readers. */
  accessibilityLabel: string;
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  /** `tab`: read as tabs (S02 «السور | الأجزاء | العلامات»); default radio buttons. */
  role?: 'radio' | 'tab';
};

/** Options are drawn 44dp tall; the 4dp container padding gives each a hit area of 48dp. */
const OPTION_HEIGHT = 44;
const PADDING = 4;
const HIT_SLOP = {
  top: PADDING / 2,
  bottom: PADDING / 2,
  left: PADDING / 2,
  right: PADDING / 2,
};

/** Segmented control from S11Settings «المظهر» (FR-009). One radio per option. */
export function Segmented<T extends string>({
  accessibilityLabel,
  options,
  value,
  onChange,
  role = 'radio',
}: Props<T>) {
  const { colors } = useTheme();
  const tabs = role === 'tab';
  return (
    <View
      accessibilityRole={tabs ? 'tablist' : 'radiogroup'}
      accessibilityLabel={accessibilityLabel}
      style={[styles.group, { backgroundColor: colors.strip }]}
    >
      {options.map(option => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessible
            accessibilityRole={tabs ? 'tab' : 'radio'}
            accessibilityLabel={option.label}
            accessibilityState={tabs ? { selected } : { checked: selected }}
            hitSlop={HIT_SLOP}
            onPress={() => {
              if (!selected) {
                onChange(option.value);
              }
            }}
            style={[
              styles.option,
              selected && { backgroundColor: colors.card },
            ]}
          >
            <AppText
              size={14}
              weight={selected ? 600 : 400}
              color={selected ? colors.primary : colors.muted}
            >
              {option.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  group: {
    flexDirection: 'row',
    marginHorizontal: 20,
    borderRadius: 12,
    padding: PADDING,
    gap: PADDING,
  },
  option: {
    flex: 1,
    minHeight: OPTION_HEIGHT,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
