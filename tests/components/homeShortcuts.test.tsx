import React from 'react';
import {
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react-native';
import { App } from '../../src/App';
import { sebhaFree } from '../../src/adhkar/data';
import { at, DAY, setUp } from './adhkarHarness';

// T035 (US6, FR-022): Home «السبحة» and «أذكار الصباح/المساء»; back returns to Home.
const tab = (label: string) => screen.getByRole('tab', { name: label });

describe('Home adhkar shortcuts', () => {
  afterEach(async () => {
    await cleanup();
    jest.useRealTimers();
  });

  it('«أذكار الصباح» from Fajr to Asr opens «الصباح»; back returns to Home', async () => {
    setUp(at(DAY, 10));
    await render(<App />);
    expect(screen.queryByText('أذكار المساء')).toBeNull();
    await fireEvent.press(await screen.findByText('أذكار الصباح'));
    expect(tab('الأذكار')).toBeSelected();
    expect(screen.getByRole('tab', { name: 'الصباح' })).toBeSelected();

    await fireEvent.press(tab('الرئيسية'));
    expect(await screen.findByText('السلام عليكم')).toBeOnTheScreen();
  });

  it('«أذكار المساء» after Asr opens «المساء»', async () => {
    setUp(at(DAY, 17));
    await render(<App />);
    await fireEvent.press(await screen.findByText('أذكار المساء'));
    expect(screen.getByRole('tab', { name: 'المساء' })).toBeSelected();
  });

  it('«السبحة» opens S10; its back returns to Home, and the tab then shows the list', async () => {
    setUp(at(DAY, 10));
    await render(<App />);
    await fireEvent.press(await screen.findByText('السبحة'));
    expect(tab('الأذكار')).toBeSelected();
    expect(
      screen.getByRole('radio', { name: sebhaFree[0]!.text }),
    ).toBeOnTheScreen();

    await fireEvent.press(screen.getByLabelText('رجوع'));
    expect(await screen.findByText('السلام عليكم')).toBeOnTheScreen();
    expect(tab('الرئيسية')).toBeSelected();

    await fireEvent.press(tab('الأذكار'));
    expect(
      await screen.findByText('اضغط على الذكر عشان تعدّ'),
    ).toBeOnTheScreen();
  });
});
