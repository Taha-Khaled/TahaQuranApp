import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { TabActions } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeProvider';
import { AppText } from '../ui/AppText';
import { Icon } from '../ui/Icon';
import { tabs } from './tabs';

/**
 * Bottom bar from design S01Home (FR-002, FR-003): card background, top border, icon over label,
 * active item in `primary` and weight 600, others in `nav` and weight 400.
 */
export function TabBar({ state, navigation }: BottomTabBarProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel="التنقل الرئيسي"
      style={[
        styles.bar,
        {
          backgroundColor: colors.card,
          borderTopColor: colors.border,
          paddingBottom: Math.max(insets.bottom, 8),
        },
      ]}>
      {state.routes.map((route, index) => {
        const tab = tabs.find(t => t.route === route.name);
        if (!tab) {
          return null;
        }
        const focused = state.index === index;
        const color = focused ? colors.primary : colors.nav;

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!focused && !event.defaultPrevented) {
            // Switch tabs only: re-sending the route's params would reopen a nested screen
            // (e.g. the qibla screen Home opened inside «المواقيت»).
            navigation.dispatch({ ...TabActions.jumpTo(route.name), target: state.key });
          }
        };

        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityLabel={tab.label}
            accessibilityState={{ selected: focused }}
            onPress={onPress}
            style={styles.item}>
            <Icon name={tab.icon} size={22} color={color} />
            <AppText size={12} weight={focused ? 600 : 400} color={color}>
              {tab.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingTop: 8,
    paddingHorizontal: 8,
  },
  item: {
    flex: 1,
    minHeight: 52,
    minWidth: 48,
    paddingVertical: 6,
    alignItems: 'center',
    gap: 4,
  },
});
