import React from 'react';
import { act, cleanup, render, screen } from '@testing-library/react-native';
import { FlatList } from 'react-native';
import { App } from '../../src/App';
import TahaAdhan from '../../src/adhan/NativeTahaAdhan';
import { at, DAY, setUp } from './adhkarHarness';

// Feature 7, T013 (FR-008, SC-004): a reminder opens its tab, or «عامة» at its dhikr.
const mockAdhan = TahaAdhan as unknown as {
  __emit: (name: string, event: Record<string, string>) => void;
};
const takeOpenRequest = TahaAdhan.takeOpenRequest as jest.Mock;
const tab = (label: string) => screen.getByRole('tab', { name: label });

async function emit(target: string) {
  await act(async () => {
    mockAdhan.__emit('onOpenRequest', { target });
  });
}

describe('Opening the app from an adhkar reminder', () => {
  let scrollToIndex: jest.SpyInstance;
  beforeEach(() => {
    scrollToIndex = jest
      .spyOn(FlatList.prototype, 'scrollToIndex')
      .mockImplementation(() => {});
  });
  afterEach(async () => {
    await cleanup();
    jest.useRealTimers();
    scrollToIndex.mockRestore();
  });

  it('cold start: «أذكار المساء» opens «المساء» even in the morning', async () => {
    setUp(at(DAY, 10));
    takeOpenRequest.mockReturnValueOnce('adhkar:evening');
    await render(<App />);
    expect(await screen.findByRole('tab', { name: 'المساء' })).toBeSelected();
    expect(tab('الأذكار')).toBeSelected();
  });

  it('while running: «أذكار الصباح» opens «الصباح» even after Asr', async () => {
    setUp(at(DAY, 17));
    await render(<App />);
    expect(await screen.findByText('السلام عليكم')).toBeOnTheScreen();
    await emit('adhkar:morning');
    expect(screen.getByRole('tab', { name: 'الصباح' })).toBeSelected();
    expect(tab('الأذكار')).toBeSelected();
  });

  it('a short reminder opens «عامة» at its dhikr', async () => {
    setUp(at(DAY, 10));
    await render(<App />);
    expect(await screen.findByText('السلام عليكم')).toBeOnTheScreen();
    await emit('adhkar:general:20');
    expect(screen.getByRole('tab', { name: 'عامة' })).toBeSelected();
    await act(async () => {
      jest.advanceTimersByTime(0);
    });
    expect(scrollToIndex).toHaveBeenCalledWith({ index: 19, animated: true });
  });

  it('cold start: a short reminder opens «عامة» at its dhikr', async () => {
    setUp(at(DAY, 22));
    takeOpenRequest.mockReturnValueOnce('adhkar:general:31');
    await render(<App />);
    expect(await screen.findByRole('tab', { name: 'عامة' })).toBeSelected();
    await act(async () => {
      jest.advanceTimersByTime(0);
    });
    expect(scrollToIndex).toHaveBeenCalledWith({ index: 30, animated: true });
  });
});
