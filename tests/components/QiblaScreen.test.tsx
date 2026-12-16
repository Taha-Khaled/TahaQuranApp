import React from 'react';
import { AppState, StyleSheet } from 'react-native';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { saveLocation } from '../../src/location/store';
import NativeTahaCompass from '../../src/qibla/NativeTahaCompass';
import {
  ALIGNED_TEXT,
  NO_COMPASS_LINE,
  QIBLA_HINT,
  QiblaScreen,
} from '../../src/screens/QiblaScreen';
import { ThemeProvider } from '../../src/theme/ThemeProvider';
import { colors } from '../../src/theme/colors';

const compass = NativeTahaCompass as unknown as {
  hasCompass: jest.Mock;
  start: jest.Mock;
  stop: jest.Mock;
  __emit: (event: { heading: number; accuracy: string }) => void;
};

async function renderQibla(active = true, onBack = jest.fn()) {
  const view = await render(
    <ThemeProvider appearance="light">
      <QiblaScreen active={active} onBack={onBack} />
    </ThemeProvider>,
  );
  return { onBack, view };
}

async function emit(heading: number, accuracy = 'high') {
  await act(async () => {
    compass.__emit({ heading, accuracy });
  });
}

/** Many identical readings, so the smoothed heading settles on the reading. */
async function settle(heading: number, accuracy = 'high') {
  for (let i = 0; i < 40; i++) {
    await emit(heading, accuracy);
  }
}

describe('QiblaScreen (S05, US3)', () => {
  beforeEach(() => {
    compass.hasCompass.mockReturnValue(true);
    compass.start.mockClear();
    compass.stop.mockClear();
    saveLocation({
      latitude: 30.0626,
      longitude: 31.2497,
      placeName: 'القاهرة',
      countryCode: 'EG',
      countryName: 'مصر',
      source: 'picker',
    });
  });

  it('shows the title, place, angle from north and the direction in words', async () => {
    await renderQibla();
    expect(screen.getByText('اتجاه القبلة')).toBeTruthy();
    expect(screen.getByText('القاهرة')).toBeTruthy();
    expect(screen.getByText('١٣٦°')).toBeTruthy();
    expect(screen.getByText('من الشمال ناحية الجنوب الشرقي')).toBeTruthy();
    expect(screen.getByText(QIBLA_HINT)).toBeTruthy();
  });

  it('announces the dial to screen readers (FR-015)', async () => {
    await renderQibla();
    expect(screen.getByLabelText('بوصلة القبلة، الاتجاه ١٣٦ درجة')).toBeTruthy();
  });

  it('shows «إنت في اتجاه القبلة» within 5° only', async () => {
    await renderQibla();
    expect(screen.queryByText(ALIGNED_TEXT)).toBeNull();
    await settle(133);
    expect(screen.getByText(ALIGNED_TEXT)).toBeTruthy();
    await settle(150);
    expect(screen.queryByText(ALIGNED_TEXT)).toBeNull();
    await settle(139);
    expect(screen.getByText(ALIGNED_TEXT)).toBeTruthy();
  });

  it('highlights the figure-8 hint when the compass needs calibration', async () => {
    await renderQibla();
    const hint = () => StyleSheet.flatten(screen.getByTestId('qibla-hint').props.style);
    expect(hint().borderColor).toBe(colors.light.border);
    await emit(40, 'unreliable');
    expect(hint().borderColor).toBe(colors.light.primary);
    await emit(40, 'low');
    expect(hint().borderColor).toBe(colors.light.primary);
    await emit(40, 'high');
    expect(hint().borderColor).toBe(colors.light.border);
  });

  it('without a compass: angle and words still show, with the no-compass line', async () => {
    compass.hasCompass.mockReturnValue(false);
    await renderQibla();
    expect(screen.getByText('١٣٦°')).toBeTruthy();
    expect(screen.getByText('من الشمال ناحية الجنوب الشرقي')).toBeTruthy();
    expect(screen.getByText(NO_COMPASS_LINE)).toBeTruthy();
    expect(compass.start).not.toHaveBeenCalled();
  });

  it('runs the sensors only while active and in the foreground (FR-013)', async () => {
    const { view } = await renderQibla(false);
    expect(compass.start).not.toHaveBeenCalled();

    await view.rerender(
      <ThemeProvider appearance="light">
        <QiblaScreen active onBack={() => {}} />
      </ThemeProvider>,
    );
    expect(compass.start).toHaveBeenCalledWith(30.0626, 31.2497);

    const listener = (AppState.addEventListener as jest.Mock).mock.calls.at(-1)?.[1] as
      | ((state: string) => void)
      | undefined;
    expect(listener).toBeDefined();
    await act(async () => listener?.('background'));
    expect(compass.stop).toHaveBeenCalled();
    compass.start.mockClear();
    await act(async () => listener?.('active'));
    expect(compass.start).toHaveBeenCalledTimes(1);

    compass.stop.mockClear();
    await view.rerender(
      <ThemeProvider appearance="light">
        <QiblaScreen active={false} onBack={() => {}} />
      </ThemeProvider>,
    );
    expect(compass.stop).toHaveBeenCalled();
  });

  it('goes back with the arrow', async () => {
    const { onBack } = await renderQibla();
    await fireEvent.press(screen.getByLabelText('رجوع'));
    expect(onBack).toHaveBeenCalledTimes(1);
  });
});
