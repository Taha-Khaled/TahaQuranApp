import React from 'react';
import { StackActions } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import {
  createNativeStackNavigator,
  type NativeStackScreenProps,
} from '@react-navigation/native-stack';
import { LocationPermissionScreen } from '../firstRun/LocationPermissionScreen';
import { PickCountryScreen } from '../firstRun/PickCountryScreen';
import { PickPlaceScreen } from '../firstRun/PickPlaceScreen';
import { WelcomeScreen } from '../firstRun/WelcomeScreen';
import { getSavedLocation } from '../location/store';
import { HomeScreen } from '../screens/HomeScreen';
import { PlaceholderScreen } from '../screens/PlaceholderScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { useTheme } from '../theme/ThemeProvider';
import { PrayerStack } from './PrayerStack';
import { TabBar } from './TabBar';
import { tabs } from './tabs';
import type { PickerMode, RootStackParamList, TabParamList } from './types';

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
            {({ navigation: tabNavigation }) => (
              <HomeScreen
                onOpenSettings={() => navigation.navigate('Settings')}
                onOpenPrayerTimes={() =>
                  tabNavigation.navigate('Prayer', { screen: 'PrayerTimes' })
                }
                onOpenQibla={() =>
                  tabNavigation.navigate('Prayer', {
                    screen: 'Qibla',
                    params: { from: 'Home' },
                    // Keep «المواقيت» under it, so back works the same every time.
                    initial: false,
                  })
                }
              />
            )}
          </Tab.Screen>
        ) : tab.route === 'Prayer' ? (
          <Tab.Screen key={tab.route} name="Prayer">
            {({ navigation: tabNavigation }) => (
              <PrayerStack
                onOpenSettings={() => navigation.navigate('Settings')}
                onBackToHome={() => tabNavigation.navigate('Home')}
                onChangeCity={() => navigation.navigate('PickCountry', { mode: 'save' })}
              />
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
  return (
    <SettingsScreen
      onBack={() => navigation.goBack()}
      onOpenLocation={() => navigation.navigate('PickCountry', { mode: 'save' })}
    />
  );
}

type WelcomeProps = NativeStackScreenProps<RootStackParamList, 'Welcome'>;

function Welcome({ navigation }: WelcomeProps) {
  return <WelcomeScreen onStart={() => navigation.navigate('LocationPermission')} />;
}

type LocationPermissionProps = NativeStackScreenProps<
  RootStackParamList,
  'LocationPermission'
>;

type FirstRunNavigation = { reset: LocationPermissionProps['navigation']['reset'] };

/** Finishing first run replaces the whole stack, so back can never return to it. */
const finishFirstRun = (navigation: FirstRunNavigation) =>
  navigation.reset({ index: 0, routes: [{ name: 'Tabs' }] });

function LocationPermission({ navigation }: LocationPermissionProps) {
  return (
    <LocationPermissionScreen
      onLocated={() => finishFirstRun(navigation)}
      onPickManually={reason =>
        navigation.navigate('PickCountry', reason ? { reason } : undefined)
      }
    />
  );
}

type PickCountryProps = NativeStackScreenProps<RootStackParamList, 'PickCountry'>;

/**
 * Step 1 stays mounted under step 2, so back from step 2 keeps its selection (FR-013). In «احفظ»
 * mode finishing pops the picker, landing exactly on its opener (research R8).
 */
function PickCountry({ navigation, route }: PickCountryProps) {
  const mode: PickerMode = route.params?.mode ?? 'firstRun';
  return (
    <PickCountryScreen
      reason={route.params?.reason}
      onBack={() => navigation.goBack()}
      onPickCountry={countryCode => navigation.navigate('PickPlace', { countryCode, mode })}
      onLocated={() =>
        mode === 'save' ? navigation.dispatch(StackActions.pop(1)) : finishFirstRun(navigation)
      }
    />
  );
}

type PickPlaceProps = NativeStackScreenProps<RootStackParamList, 'PickPlace'>;

function PickPlace({ navigation, route }: PickPlaceProps) {
  return (
    <PickPlaceScreen
      countryCode={route.params.countryCode}
      mode={route.params.mode}
      onBack={() => navigation.goBack()}
      onDone={() =>
        route.params.mode === 'save'
          ? navigation.dispatch(StackActions.pop(2))
          : finishFirstRun(navigation)
      }
    />
  );
}

export function RootNavigator() {
  const { colors } = useTheme();
  // Read once at start: a saved location skips first run (FR-001).
  const [initialRoute] = React.useState<keyof RootStackParamList>(() =>
    getSavedLocation() === null ? 'Welcome' : 'Tabs',
  );
  return (
    <Stack.Navigator
      initialRouteName={initialRoute}
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.bg },
      }}>
      <Stack.Screen name="Welcome" component={Welcome} />
      <Stack.Screen name="LocationPermission" component={LocationPermission} />
      <Stack.Screen name="PickCountry" component={PickCountry} />
      <Stack.Screen name="PickPlace" component={PickPlace} />
      <Stack.Screen name="Tabs" component={Tabs} />
      <Stack.Screen name="Settings" component={Settings} />
    </Stack.Navigator>
  );
}
