import React from 'react';
import {
  NavigationContainer,
  createNavigationContainerRef,
} from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  act,
  cleanup,
  render,
  screen,
  within,
} from '@testing-library/react-native';
import { createMMKV } from 'react-native-mmkv';
import { reloadForTests } from '../../src/adhkar/store';
import { saveLocation } from '../../src/location/store';
import { AdhkarStack } from '../../src/navigation/AdhkarStack';
import type { AdhkarStackParamList } from '../../src/navigation/types';
import { computeDay, type LocalDate } from '../../src/prayer/times';
import { updateSettings } from '../../src/settings/store';
import { ThemeProvider } from '../../src/theme/ThemeProvider';

/** Feature 6 component tests: the «الأذكار» stack alone, in Cairo (the phone's zone in tests). */
export const adhkarRef = createNavigationContainerRef<AdhkarStackParamList>();

const METRICS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

export const cairo = { latitude: 30.0626, longitude: 31.2497 };
const settings = { prayerMethod: 'egyptian', asrMadhab: 'jumhur' } as const;
export const DAY: LocalDate = { year: 2026, month: 12, day: 9 };
export const NEXT_DAY: LocalDate = { year: 2026, month: 12, day: 10 };
export const times = (date: LocalDate) => computeDay(cairo, date, settings);
export const at = (date: LocalDate, h: number, m = 0) =>
  new Date(date.year, date.month - 1, date.day, h, m);
export const plus = (d: Date, minutes: number) =>
  new Date(d.getTime() + minutes * 60 * 1000);

/** Fake clock at `now`, Cairo saved, a fresh adhkar record. */
export function setUp(now: Date) {
  jest.useFakeTimers();
  jest.setSystemTime(now);
  saveLocation({
    ...cairo,
    placeName: 'القاهرة',
    countryCode: 'EG',
    countryName: 'مصر',
    source: 'picker',
  });
  updateSettings(settings);
  createMMKV().remove('adhkar');
  reloadForTests();
}

export async function tearDown() {
  // Unmount while the fake clock is still installed; switching to real timers first hangs cleanup.
  await cleanup();
  jest.useRealTimers();
}

export async function renderAdhkar(
  initial?: { name: keyof AdhkarStackParamList; params?: object },
  handlers: {
    onOpenSettings?: () => void;
    onOpenAdhkarSettings?: () => void;
    onBackToHome?: () => void;
  } = {},
) {
  await render(
    <SafeAreaProvider initialMetrics={METRICS}>
      <ThemeProvider appearance="light">
        <NavigationContainer
          ref={adhkarRef}
          initialState={
            initial
              ? { routes: [{ name: initial.name, params: initial.params }] }
              : undefined
          }
        >
          <AdhkarStack
            onOpenSettings={handlers.onOpenSettings ?? jest.fn()}
            onOpenAdhkarSettings={handlers.onOpenAdhkarSettings ?? jest.fn()}
            onBackToHome={handlers.onBackToHome ?? jest.fn()}
          />
        </NavigationContainer>
      </ThemeProvider>
    </SafeAreaProvider>,
  );
}

export async function tick(ms: number) {
  await act(async () => {
    jest.advanceTimersByTime(ms);
  });
}

/** Runs a store call (or any change) inside act. */
export async function change(fn: () => void) {
  await act(async () => {
    fn();
  });
}

export const card = (n: number) => within(screen.getByTestId(`dhikr-${n}`));

/** The tab's list data (all of it, not only the rendered cards). */
export function listData<T = { itemKey: number; number: number }>(): T[] {
  return screen.getByTestId('adhkar-list').props.data as T[];
}
