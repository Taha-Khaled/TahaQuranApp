import React from 'react';
import { useIsFocused } from '@react-navigation/native';
import {
  createNativeStackNavigator,
  type NativeStackScreenProps,
} from '@react-navigation/native-stack';
import { PrayerTimesScreen } from '../screens/PrayerTimesScreen';
import { QiblaScreen } from '../screens/QiblaScreen';
import { useTheme } from '../theme/ThemeProvider';
import type { PrayerStackParamList } from './types';

const Stack = createNativeStackNavigator<PrayerStackParamList>();

type Props = {
  /** Opens the root `Settings` screen (the S04 gear). */
  onOpenSettings: () => void;
  /** Goes to the Home tab (back from a qibla screen opened from Home). */
  onBackToHome: () => void;
  /** «تغيير المدينة»: the root picker in «احفظ» mode (FR-019). */
  onChangeCity: () => void;
};

/**
 * The «المواقيت» tab (contracts/navigation.md): a stack inside the tab, so the tab bar stays
 * visible with «المواقيت» active on every screen of it (research R8).
 */
export function PrayerStack({ onOpenSettings, onBackToHome, onChangeCity }: Props) {
  const { colors } = useTheme();
  return (
    <Stack.Navigator
      initialRouteName="PrayerTimes"
      screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
      <Stack.Screen name="PrayerTimes">
        {({ navigation }) => (
          <PrayerTimesScreen
            onOpenSettings={onOpenSettings}
            onChangeCity={onChangeCity}
            onOpenQibla={() => navigation.navigate('Qibla')}
          />
        )}
      </Stack.Screen>
      <Stack.Screen name="Qibla">
        {props => <Qibla {...props} onBackToHome={onBackToHome} />}
      </Stack.Screen>
    </Stack.Navigator>
  );
}

type QiblaProps = NativeStackScreenProps<PrayerStackParamList, 'Qibla'> & {
  onBackToHome: () => void;
};

/**
 * Back from a qibla screen opened from Home returns to Home and leaves this stack on «المواقيت»;
 * from S04 it is an ordinary back (contracts/navigation.md). System back does the same.
 */
function Qibla({ navigation, route, onBackToHome }: QiblaProps) {
  const focused = useIsFocused();
  const fromHome = route.params?.from === 'Home';

  const back = React.useCallback(() => {
    if (fromHome) {
      navigation.popTo('PrayerTimes');
      onBackToHome();
    } else {
      navigation.goBack();
    }
  }, [fromHome, navigation, onBackToHome]);

  React.useEffect(() => {
    if (!fromHome) {
      return;
    }
    return navigation.addListener('beforeRemove', event => {
      // Only the system back (a POP/GO_BACK) is redirected; our own popTo passes through.
      if (event.data.action.type === 'GO_BACK') {
        event.preventDefault();
        back();
      }
    });
  }, [back, fromHome, navigation]);

  return <QiblaScreen active={focused} onBack={back} />;
}
