import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AdhkarScreen } from '../adhkar/AdhkarScreen';
import { HisnChapterScreen } from '../adhkar/HisnChapterScreen';
import { HisnScreen } from '../adhkar/HisnScreen';
import { SebhaScreen } from '../adhkar/SebhaScreen';
import { useTheme } from '../theme/ThemeProvider';
import type { AdhkarStackParamList } from './types';

const Stack = createNativeStackNavigator<AdhkarStackParamList>();

type Props = {
  /** Opens the root `Settings` screen (the S09 gear). */
  onOpenSettings: () => void;
  /** Opens the root `AdhkarSettings` screen (the S09/S38 bell, feature 7). */
  onOpenAdhkarSettings: () => void;
  /** Goes to the Home tab (back from a sebha opened from Home). */
  onBackToHome: () => void;
};

/**
 * The «الأذكار» tab (specs/006-adhkar/contracts/navigation.md): a stack inside the tab, so the tab
 * bar stays visible on every adhkar screen (research R8).
 */
export function AdhkarStack({
  onOpenSettings,
  onOpenAdhkarSettings,
  onBackToHome,
}: Props) {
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
        {props => (
          <AdhkarScreen
            {...props}
            onOpenSettings={onOpenSettings}
            onOpenAdhkarSettings={onOpenAdhkarSettings}
          />
        )}
      </Stack.Screen>
      <Stack.Screen name="Sebha">
        {props => <SebhaScreen {...props} onBackToHome={onBackToHome} />}
      </Stack.Screen>
      <Stack.Screen name="Hisn" component={HisnScreen} />
      <Stack.Screen name="HisnChapter" component={HisnChapterScreen} />
    </Stack.Navigator>
  );
}
