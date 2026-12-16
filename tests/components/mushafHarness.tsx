import React from 'react';
import {
  NavigationContainer,
  createNavigationContainerRef,
} from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { QuranStack } from '../../src/navigation/QuranStack';
import type { QuranStackParamList } from '../../src/navigation/types';
import { ThemeProvider } from '../../src/theme/ThemeProvider';
import type { PageChangeEvent } from '../../src/mushaf/TahaMushafViewNativeComponent';

/** Feature 5 component tests: the Quran stack alone, with the native pager mocked (jest.setup.ts). */
export const quranRef = createNavigationContainerRef<QuranStackParamList>();

const METRICS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

export async function renderQuran(onOpenSettings: () => void = jest.fn()) {
  await render(
    <SafeAreaProvider initialMetrics={METRICS}>
      <ThemeProvider appearance="light">
        <NavigationContainer ref={quranRef}>
          <QuranStack onOpenSettings={onOpenSettings} />
        </NavigationContainer>
      </ThemeProvider>
    </SafeAreaProvider>,
  );
}

/** The mocked native view's props (the last one when the stack holds two readers). */
export function mushafView() {
  const all = screen.getAllByTestId('mushaf-view', {
    includeHiddenElements: true,
  });
  return all[all.length - 1]!;
}

export async function firePageChange(event: PageChangeEvent) {
  await act(async () => {
    fireEvent(mushafView(), 'onPageChange', { nativeEvent: event });
  });
}

export async function fireReady(pageCount: number) {
  await act(async () => {
    fireEvent(mushafView(), 'onLayoutState', {
      nativeEvent: { state: 'ready', pageCount },
    });
  });
}
