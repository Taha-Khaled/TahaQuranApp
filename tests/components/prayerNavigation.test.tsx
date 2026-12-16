import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { App } from '../../src/App';
import { saveLocation } from '../../src/location/store';

/** contracts/navigation.md: Home card, «القبلة», S04 «اتجاه القبلة», back, and the tab bar. */
describe('prayer navigation', () => {
  beforeEach(() => {
    saveLocation({
      latitude: 30.0626,
      longitude: 31.2497,
      placeName: 'القاهرة',
      countryCode: 'EG',
      countryName: 'مصر',
      source: 'picker',
    });
  });

  const tab = (label: string) => screen.getByRole('tab', { name: label });

  it('Home card opens «المواقيت» with the tab active', async () => {
    await render(<App />);
    await fireEvent.press(await screen.findByTestId('prayer-card'));
    expect(await screen.findByText('مواقيت الصلاة')).toBeOnTheScreen();
    expect(tab('المواقيت')).toBeSelected();
  });

  it('Home «القبلة» opens the qibla with the tab bar; back returns to Home', async () => {
    await render(<App />);
    await fireEvent.press(await screen.findByText('القبلة'));
    expect(await screen.findByText('اتجاه القبلة')).toBeOnTheScreen();
    expect(tab('المواقيت')).toBeSelected();

    await fireEvent.press(screen.getByLabelText('رجوع'));
    expect(await screen.findByText('السلام عليكم')).toBeOnTheScreen();
    expect(tab('الرئيسية')).toBeSelected();

    // The «المواقيت» tab then shows S04, not the qibla screen again.
    await fireEvent.press(tab('المواقيت'));
    expect(await screen.findByText('مواقيت الصلاة')).toBeOnTheScreen();
    expect(screen.queryByText('١٣٦°')).toBeNull();
  });

  it('S04 «اتجاه القبلة» opens the qibla; back returns to S04', async () => {
    await render(<App />);
    await fireEvent.press(await screen.findByRole('tab', { name: 'المواقيت' }));
    await fireEvent.press(await screen.findByText('اتجاه القبلة'));
    expect(await screen.findByText('١٣٦°')).toBeOnTheScreen();
    expect(tab('المواقيت')).toBeSelected();

    await fireEvent.press(screen.getByLabelText('رجوع'));
    expect(await screen.findByText('مواقيت الصلاة')).toBeOnTheScreen();
    expect(screen.queryByText('١٣٦°')).toBeNull();
  });
});
