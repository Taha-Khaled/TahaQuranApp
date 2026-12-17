import React from 'react';
import {
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react-native';
import { App } from '../../src/App';
import TahaAdhan from '../../src/adhan/NativeTahaAdhan';
import { refreshSetupState } from '../../src/adhan/useSetupState';
import { QUIET_FOOTER, NO_TYPE_LINE } from '../../src/reminders/copy';
import { DEFAULT_ADHKAR_REMINDERS } from '../../src/reminders/settings';
import { getSettings, updateSettings } from '../../src/settings/store';
import { at, DAY, setUp } from './adhkarHarness';

// Feature 7, T018 (US3, FR-011–FR-015): S16 and the bell.
const getSetupState = TahaAdhan.getSetupState as jest.Mock;
const reminders = () => getSettings().adhkarReminders;
const sw = (name: string) => screen.getByRole('switch', { name });
const button = (name: string | RegExp) => screen.getByRole('button', { name });
const radio = (name: string) => screen.getByRole('radio', { name });
const box = (name: string) => screen.getByRole('checkbox', { name });

async function openS16() {
  await render(<App />);
  await fireEvent.press(await screen.findByRole('tab', { name: 'الأذكار' }));
  await fireEvent.press(button('إعدادات الأذكار'));
  expect(
    await screen.findByRole('header', { name: 'إعدادات الأذكار' }),
  ).toBeOnTheScreen();
}

describe('S16 «إعدادات الأذكار»', () => {
  beforeEach(() => {
    setUp(at(DAY, 10));
    updateSettings({ adhkarReminders: DEFAULT_ADHKAR_REMINDERS });
  });
  afterEach(async () => {
    await cleanup();
    jest.useRealTimers();
    getSetupState.mockReturnValue({
      notifications: true,
      exactAlarms: true,
      fullScreen: true,
      battery: true,
      autostartAvailable: false,
    });
    refreshSetupState();
  });

  it('the bell opens it with the defaults; back returns to the tab', async () => {
    await openS16();
    expect(sw('تذكير بالأذكار')).toBeChecked();
    expect(radio('٣ مرات في اليوم')).toBeChecked();
    expect(radio('كل ساعة')).not.toBeChecked();
    expect(sw('أذكار عامة')).toBeChecked();
    expect(sw('تسبيح وتحميد')).toBeChecked();
    expect(sw('استغفار')).toBeChecked();
    expect(sw('الصلاة على النبي ﷺ')).not.toBeChecked();
    expect(button('أذكار الصباح، بعد الفجر بنص ساعة')).toBeOnTheScreen();
    expect(button('أذكار المساء، بعد العصر بنص ساعة')).toBeOnTheScreen();
    expect(sw('مفيش إشعارات أذكار بالليل')).toBeChecked();
    expect(button('من، ١١:٠٠ م')).toBeOnTheScreen();
    expect(button('لحد، ٦:٠٠ ص')).toBeOnTheScreen();
    expect(screen.getByText(QUIET_FOOTER)).toBeOnTheScreen();
    expect(screen.queryByText(NO_TYPE_LINE)).toBeNull();

    await fireEvent.press(button('رجوع'));
    expect(
      await screen.findByText('اضغط على الذكر عشان تعدّ'),
    ).toBeOnTheScreen();
  });

  it('saves every choice at once', async () => {
    await openS16();
    await fireEvent.press(radio('كل ساعة'));
    expect(reminders().frequency).toBe('hourly');
    await fireEvent.press(sw('الصلاة على النبي ﷺ'));
    expect(reminders().types.salawat).toBe(true);

    await fireEvent.press(button('أذكار الصباح، بعد الفجر بنص ساعة'));
    await fireEvent.press(radio('بعد الفجر بساعة'));
    await fireEvent.press(button('تم'));
    expect(reminders().morningDelay).toBe(60);
    expect(button('أذكار الصباح، بعد الفجر بساعة')).toBeOnTheScreen();

    await fireEvent.press(button('أذكار المساء، بعد العصر بنص ساعة'));
    await fireEvent.press(radio('مقفولة'));
    await fireEvent.press(button('تم'));
    expect(reminders().eveningDelay).toBeNull();

    await fireEvent.press(sw('مفيش إشعارات أذكار بالليل'));
    expect(reminders().quiet.enabled).toBe(false);

    await fireEvent.press(button('من، ١١:٠٠ م'));
    await fireEvent.press(radio('١٠:٠٠ م'));
    await fireEvent.press(button('تم'));
    expect(reminders().quiet.from).toBe(22);

    // «لحد» hides the hour chosen for «من».
    await fireEvent.press(button('لحد، ٦:٠٠ ص'));
    expect(screen.queryByRole('radio', { name: '١٠:٠٠ م' })).toBeNull();
    await fireEvent.press(radio('٧:٠٠ ص'));
    await fireEvent.press(button('تم'));
    expect(reminders().quiet).toEqual({ enabled: false, from: 22, to: 7 });
  });

  it('a list closed without «تم» changes nothing', async () => {
    await openS16();
    await fireEvent.press(button('أذكار الصباح، بعد الفجر بنص ساعة'));
    await fireEvent.press(radio('بعد الفجر بساعتين'));
    await fireEvent.press(button('قفل'));
    expect(reminders().morningDelay).toBe(30);
  });

  it('«أوقات معينة»: up to 5 hours, at least 1', async () => {
    await openS16();
    await fireEvent.press(radio('أوقات معينة'));
    for (const h of ['١٠:٠٠ ص', '٣:٠٠ م', '٨:٠٠ م']) {
      expect(box(h)).toBeChecked();
    }
    await fireEvent.press(box('٧:٠٠ ص'));
    await fireEvent.press(box('٩:٠٠ م'));
    expect(box('١١:٠٠ ص')).toBeDisabled();
    await fireEvent.press(box('١١:٠٠ ص'));
    expect(box('١١:٠٠ ص')).not.toBeChecked();

    for (const h of ['٧:٠٠ ص', '١٠:٠٠ ص', '٣:٠٠ م', '٨:٠٠ م', '٩:٠٠ م']) {
      await fireEvent.press(box(h));
    }
    expect(button('احفظ')).toBeDisabled();
    await fireEvent.press(box('٩:٠٠ ص'));
    await fireEvent.press(box('١:٠٠ م'));
    await fireEvent.press(button('احفظ'));
    expect(reminders().frequency).toBe('custom');
    expect(reminders().customHours).toEqual([9, 13]);
    expect(radio('أوقات معينة')).toBeChecked();
  });

  it('every type off: the line under the types', async () => {
    await openS16();
    for (const name of ['أذكار عامة', 'تسبيح وتحميد', 'استغفار']) {
      await fireEvent.press(sw(name));
    }
    expect(screen.getByText(NO_TYPE_LINE)).toBeOnTheScreen();
  });

  it('master off: the rest is faded and inactive, values kept', async () => {
    await openS16();
    await fireEvent.press(radio('كل ساعة'));
    await fireEvent.press(sw('تذكير بالأذكار'));
    expect(reminders().enabled).toBe(false);
    // Hidden from TalkBack too, so the query has to include hidden elements.
    const rest = screen.getByTestId('adhkar-settings-rest', {
      includeHiddenElements: true,
    });
    expect(rest.props.pointerEvents).toBe('none');
    expect(rest).toHaveStyle({ opacity: 0.4 });
    expect(reminders().frequency).toBe('hourly');

    await fireEvent.press(sw('تذكير بالأذكار'));
    expect(screen.getByTestId('adhkar-settings-rest').props.pointerEvents).toBe(
      'auto',
    );
    expect(radio('كل ساعة')).toBeChecked();
  });

  it('shows the notifications-off card at the top', async () => {
    getSetupState.mockReturnValue({
      notifications: false,
      exactAlarms: true,
      fullScreen: true,
      battery: true,
      autostartAvailable: false,
    });
    await openS16();
    await fireEvent.press(button(/^افتح الإعدادات، /));
    expect(TahaAdhan.openSetupStep).toHaveBeenCalledWith('notifications');
  });
});
