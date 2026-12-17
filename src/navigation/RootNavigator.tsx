import React from 'react';
import { StackActions, useFocusEffect } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import {
  createNativeStackNavigator,
  type NativeStackScreenProps,
} from '@react-navigation/native-stack';
import { AboutScreen } from '../about/AboutScreen';
import { LicensesScreen } from '../about/LicensesScreen';
import { PolicyScreen } from '../about/PolicyScreen';
import { AdhanSetupScreen } from '../adhan/AdhanSetupScreen';
import { AdhanVoiceScreen } from '../adhan/AdhanVoiceScreen';
import { BatteryScreen } from '../adhan/BatteryScreen';
import { refreshSetupState } from '../adhan/useSetupState';
import { LocationPermissionScreen } from '../firstRun/LocationPermissionScreen';
import { PickCountryScreen } from '../firstRun/PickCountryScreen';
import { PickPlaceScreen } from '../firstRun/PickPlaceScreen';
import { WelcomeScreen } from '../firstRun/WelcomeScreen';
import { getSavedLocation } from '../location/store';
import { AdhkarSettingsScreen } from '../reminders/AdhkarSettingsScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { useTheme } from '../theme/ThemeProvider';
import { AdhkarStack } from './AdhkarStack';
import { PrayerStack } from './PrayerStack';
import { QuranStack } from './QuranStack';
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
      }}
    >
      {tabs.map(tab =>
        tab.route === 'Home' ? (
          <Tab.Screen key={tab.route} name="Home">
            {({ navigation: tabNavigation }) => (
              <HomeScreen
                onOpenSettings={() => navigation.navigate('Settings')}
                onOpenBattery={() => navigation.navigate('Battery')}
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
                onOpenSebha={() =>
                  tabNavigation.navigate('Adhkar', {
                    screen: 'Sebha',
                    params: { from: 'Home' },
                    // Keep the adhkar list under it, so back works the same every time.
                    initial: false,
                  })
                }
                onOpenAdhkar={listTab =>
                  tabNavigation.navigate('Adhkar', {
                    screen: 'Adhkar',
                    params: { tab: listTab },
                  })
                }
                onContinueReading={ayah =>
                  tabNavigation.navigate('Quran', {
                    screen: 'Mushaf',
                    params: { ayah },
                    // Keep the index under the reader, so back from it lands on S02.
                    initial: false,
                  })
                }
              />
            )}
          </Tab.Screen>
        ) : tab.route === 'Quran' ? (
          <Tab.Screen key={tab.route} name="Quran">
            {() => (
              <QuranStack
                onOpenSettings={() => navigation.navigate('Settings')}
              />
            )}
          </Tab.Screen>
        ) : tab.route === 'Prayer' ? (
          <Tab.Screen key={tab.route} name="Prayer">
            {({ navigation: tabNavigation }) => (
              <PrayerStack
                onOpenSettings={() => navigation.navigate('Settings')}
                onBackToHome={() => tabNavigation.navigate('Home')}
                onChangeCity={() =>
                  navigation.navigate('PickCountry', { mode: 'save' })
                }
              />
            )}
          </Tab.Screen>
        ) : (
          <Tab.Screen key={tab.route} name="Adhkar">
            {({ navigation: tabNavigation }) => (
              <AdhkarStack
                onOpenSettings={() => navigation.navigate('Settings')}
                onOpenAdhkarSettings={() =>
                  navigation.navigate('AdhkarSettings')
                }
                onBackToHome={() => tabNavigation.navigate('Home')}
              />
            )}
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
      onOpenLocation={() =>
        navigation.navigate('PickCountry', { mode: 'save' })
      }
      onOpenAdhanVoice={() => navigation.navigate('AdhanVoice')}
      onOpenBattery={() => navigation.navigate('Battery')}
      onOpenAdhkarSettings={() => navigation.navigate('AdhkarSettings')}
      onOpenAbout={() => navigation.navigate('About')}
    />
  );
}

/** Setup steps are granted in the phone's settings: read them again on every visit (R8). */
function useRefreshSetupOnFocus() {
  useFocusEffect(
    React.useCallback(() => {
      refreshSetupState();
    }, []),
  );
}

type AdhanSetupProps = NativeStackScreenProps<RootStackParamList, 'AdhanSetup'>;

/** S22: «خلصت» and «بعدين» end first run, so back can never return to it. */
function AdhanSetup({ navigation }: AdhanSetupProps) {
  useRefreshSetupOnFocus();
  return (
    <AdhanSetupScreen
      onFinish={() =>
        navigation.reset({ index: 0, routes: [{ name: 'Tabs' }] })
      }
      onChangeVoice={() => navigation.navigate('AdhanVoice')}
    />
  );
}

type BatteryProps = NativeStackScreenProps<RootStackParamList, 'Battery'>;

function Battery({ navigation }: BatteryProps) {
  useRefreshSetupOnFocus();
  return <BatteryScreen onBack={() => navigation.goBack()} />;
}

type AdhanVoiceProps = NativeStackScreenProps<RootStackParamList, 'AdhanVoice'>;

function AdhanVoice({ navigation }: AdhanVoiceProps) {
  return <AdhanVoiceScreen onBack={() => navigation.goBack()} />;
}

type AdhkarSettingsProps = NativeStackScreenProps<
  RootStackParamList,
  'AdhkarSettings'
>;

/** S16 (feature 7): from the bell or Settings; back returns there (research R12). */
function AdhkarSettings({ navigation }: AdhkarSettingsProps) {
  useRefreshSetupOnFocus();
  return <AdhkarSettingsScreen onBack={() => navigation.goBack()} />;
}

type AboutProps = NativeStackScreenProps<RootStackParamList, 'About'>;

/** S29 / S36 (feature 7) and its two text screens. */
function About({ navigation }: AboutProps) {
  return (
    <AboutScreen
      onBack={() => navigation.goBack()}
      onOpenPolicy={() => navigation.navigate('PrivacyPolicy')}
      onOpenLicenses={() => navigation.navigate('Licenses')}
    />
  );
}

type PrivacyPolicyProps = NativeStackScreenProps<
  RootStackParamList,
  'PrivacyPolicy'
>;

function PrivacyPolicy({ navigation }: PrivacyPolicyProps) {
  return <PolicyScreen onBack={() => navigation.goBack()} />;
}

type LicensesProps = NativeStackScreenProps<RootStackParamList, 'Licenses'>;

function Licenses({ navigation }: LicensesProps) {
  return <LicensesScreen onBack={() => navigation.goBack()} />;
}

type WelcomeProps = NativeStackScreenProps<RootStackParamList, 'Welcome'>;

function Welcome({ navigation }: WelcomeProps) {
  return (
    <WelcomeScreen onStart={() => navigation.navigate('LocationPermission')} />
  );
}

type LocationPermissionProps = NativeStackScreenProps<
  RootStackParamList,
  'LocationPermission'
>;

type FirstRunNavigation = {
  navigate: LocationPermissionProps['navigation']['navigate'];
};

/** The city is known: first run goes on to the adhan setup, S22 (contracts/navigation.md). */
const finishFirstRun = (navigation: FirstRunNavigation) =>
  navigation.navigate('AdhanSetup');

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

type PickCountryProps = NativeStackScreenProps<
  RootStackParamList,
  'PickCountry'
>;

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
      onPickCountry={countryCode =>
        navigation.navigate('PickPlace', { countryCode, mode })
      }
      onLocated={() =>
        mode === 'save'
          ? navigation.dispatch(StackActions.pop(1))
          : finishFirstRun(navigation)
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
      }}
    >
      <Stack.Screen name="Welcome" component={Welcome} />
      <Stack.Screen name="LocationPermission" component={LocationPermission} />
      <Stack.Screen name="PickCountry" component={PickCountry} />
      <Stack.Screen name="PickPlace" component={PickPlace} />
      <Stack.Screen name="AdhanSetup" component={AdhanSetup} />
      <Stack.Screen name="Tabs" component={Tabs} />
      <Stack.Screen name="Settings" component={Settings} />
      <Stack.Screen name="Battery" component={Battery} />
      <Stack.Screen name="AdhanVoice" component={AdhanVoice} />
      <Stack.Screen name="AdhkarSettings" component={AdhkarSettings} />
      <Stack.Screen name="About" component={About} />
      <Stack.Screen name="PrivacyPolicy" component={PrivacyPolicy} />
      <Stack.Screen name="Licenses" component={Licenses} />
    </Stack.Navigator>
  );
}
