import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { HomeScreen } from '../screens/HomeScreen';
import { PlaceholderScreen } from '../screens/PlaceholderScreen';
import { useTheme } from '../theme/ThemeProvider';
import { TabBar } from './TabBar';
import { tabs } from './tabs';
import type { RootStackParamList, TabParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

const renderTabBar = (props: React.ComponentProps<typeof TabBar>) => (
  <TabBar {...props} />
);

/**
 * Four tabs (contracts/navigation.md). Back on any tab returns to Home; back on Home leaves the
 * app (backBehavior="initialRoute", User Story 1 scenario 3).
 */
function Tabs() {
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
          <Tab.Screen key={tab.route} name="Home" component={HomeScreen} />
        ) : (
          <Tab.Screen key={tab.route} name={tab.route}>
            {() => <PlaceholderScreen title={tab.label} />}
          </Tab.Screen>
        ),
      )}
    </Tab.Navigator>
  );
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
    </Stack.Navigator>
  );
}
