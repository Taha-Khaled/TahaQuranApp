import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { QuranIndexScreen } from '../mushaf/QuranIndexScreen';
import { MushafScreen } from '../mushaf/MushafScreen';
import { TimingDebugScreen } from '../mushaf/TimingDebugScreen';
import { useTheme } from '../theme/ThemeProvider';
import type { QuranStackParamList } from './types';

const Stack = createNativeStackNavigator<QuranStackParamList>();

type Props = {
  /** Opens the root `Settings` screen (the S02 gear). */
  onOpenSettings: () => void;
};

/**
 * The «القرآن» tab (specs/005-mushaf/contracts/navigation.md): a stack inside the tab, so the tab
 * bar stays visible on the index and the reader.
 */
export function QuranStack({ onOpenSettings }: Props) {
  const { colors } = useTheme();
  return (
    <Stack.Navigator
      initialRouteName="QuranIndex"
      screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
      <Stack.Screen name="QuranIndex">
        {props => <QuranIndexScreen {...props} onOpenSettings={onOpenSettings} />}
      </Stack.Screen>
      <Stack.Screen name="Mushaf" component={MushafScreen} />
      <Stack.Screen name="MushafTiming" component={TimingDebugScreen} />
    </Stack.Navigator>
  );
}
