import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import {
  createNativeStackNavigator,
  type NativeStackScreenProps,
} from '@react-navigation/native-stack';
import { HomeScreen } from '../screens/HomeScreen';
import { PlaceholderScreen } from '../screens/PlaceholderScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { useTheme } from '../theme/ThemeProvider';
import { TabBar } from './TabBar';
import { tabs } from './tabs';
import type { RootStackParamList, TabParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

const renderTabBar = (props: React.ComponentProps<typeof TabBar>) => (
  <TabBar {...props} />
);

type TabsProps = NativeStackScreenProps<RootStackParamList, 'Tabs'>;

/**
 * Four tabs (contracts/navigation.md). Back on any tab returns to Home; back on Home leaves the
 * app (backBehavior="initialRoute", User Story 1 scenario 3).
 */
function Tabs({ navigation }: TabsProps) {
  const { colors } = useTheme();
  return (
    <Tab.Navigator
      initialRouteName="Home"
      backBehavior="initialRoute"
      tabBar={renderTabBar}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.bg },
      }}>
      {tabs.map(tab =>
        tab.route === 'Home' ? (
          <Tab.Screen key={tab.route} name="Home">
            {() => (
              <HomeScreen onOpenSettings={() => navigation.navigate('Settings')} />
            )}
          </Tab.Screen>
        ) : (
          <Tab.Screen key={tab.route} name={tab.route}>
            {() => <PlaceholderScreen title={tab.label} />}
          </Tab.Screen>
        ),
      )}
    </Tab.Navigator>
  );
}

type SettingsProps = NativeStackScreenProps<RootStackParamList, 'Settings'>;

/** System back and the «رجوع» arrow both return to where Settings was opened (US2 scenario 4). */
function Settings({ navigation }: SettingsProps) {
  return <SettingsScreen onBack={() => navigation.goBack()} />;
}

export function RootNavigator() {
  const { colors } = useTheme();
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.bg },
      }}>
      <Stack.Screen name="Tabs" component={Tabs} />
      <Stack.Screen name="Settings" component={Settings} />
    </Stack.Navigator>
  );
}
