import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { testCrash } from '../../src/crash/crashReporting';
import { SettingsScreen } from '../../src/screens/SettingsScreen';
import { ThemeProvider } from '../../src/theme/ThemeProvider';

jest.mock('../../src/crash/crashReporting', () => ({ testCrash: jest.fn() }));
jest.mock('../../src/config/buildFlags', () => ({
  TEST_CRASH_ENABLED: true,
  CRASH_REPORTING_CONFIGURED: true,
  APP_VERSION: '1.0',
}));

// Test builds: one tap on the «الإعدادات» title sends the test crash (feature 1, research R10).
it('one tap on the Settings title sends the test crash', async () => {
  await render(
    <ThemeProvider appearance="light">
      <SettingsScreen onBack={() => {}} />
    </ThemeProvider>,
  );
  await fireEvent.press(screen.getByTestId('screen-header-title'));
  expect(testCrash).toHaveBeenCalledTimes(1);
});
