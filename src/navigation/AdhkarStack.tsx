import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AdhkarScreen } from '../adhkar/AdhkarScreen';
import { SebhaScreen } from '../adhkar/SebhaScreen';
import { PlaceholderScreen } from '../screens/PlaceholderScreen';
import { useTheme } from '../theme/ThemeProvider';
import type { AdhkarStackParamList } from './types';

const Stack = createNativeStackNavigator<AdhkarStackParamList>();

type Props = {
  /** Opens the root `Settings` screen (the S09 gear). */
  onOpenSettings: () => void;
  /** Goes to the Home tab (back from a sebha opened from Home). */
  onBackToHome: () => void;
};

/**
 * The «الأذكار» tab (specs/006-adhkar/contracts/navigation.md): a stack inside the tab, so the tab
 * bar stays visible on every adhkar screen (research R8).
 */
export function AdhkarStack({ onOpenSettings, onBackToHome }: Props) {
  const { colors } = useTheme();
  return (
    <Stack.Navigator
      initialRouteName="Adhkar"
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.bg },
      }}
    >
      <Stack.Screen name="Adhkar">
        {props => <AdhkarScreen {...props} onOpenSettings={onOpenSettings} />}
      </Stack.Screen>
      <Stack.Screen name="Sebha">
        {props => <SebhaScreen {...props} onBackToHome={onBackToHome} />}
      </Stack.Screen>
      <Stack.Screen name="Hisn">
        {() => <PlaceholderScreen title="حصن المسلم" />}
      </Stack.Screen>
      <Stack.Screen name="HisnChapter">
        {() => <PlaceholderScreen title="حصن المسلم" />}
      </Stack.Screen>
    </Stack.Navigator>
  );
}
