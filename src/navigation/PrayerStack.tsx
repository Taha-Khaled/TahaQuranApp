import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { PrayerTimesScreen } from '../screens/PrayerTimesScreen';
import { useTheme } from '../theme/ThemeProvider';
import type { PrayerStackParamList } from './types';

const Stack = createNativeStackNavigator<PrayerStackParamList>();

type Props = {
  /** Opens the root `Settings` screen (the S04 gear). */
  onOpenSettings: () => void;
};

/**
 * The «المواقيت» tab (contracts/navigation.md): a stack inside the tab, so the tab bar stays
 * visible with «المواقيت» active on every screen of it (research R8).
 */
export function PrayerStack({ onOpenSettings }: Props) {
  const { colors } = useTheme();
  return (
    <Stack.Navigator
      screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
      <Stack.Screen name="PrayerTimes">
        {() => <PrayerTimesScreen onOpenSettings={onOpenSettings} />}
      </Stack.Screen>
    </Stack.Navigator>
  );
}
