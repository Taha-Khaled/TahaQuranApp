import React from 'react';
import { Linking } from 'react-native';
import {
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react-native';
import { App } from '../../src/App';
import { sources } from '../../src/about/data';
import { at, DAY, setUp } from './adhkarHarness';

// Feature 7, T025 (US5, FR-019–FR-024).
const button = (name: string | RegExp) => screen.getByRole('button', { name });

async function openAbout() {
  await render(<App />);
  await fireEvent.press(await screen.findByLabelText('الإعدادات'));
  await fireEvent.press(button(/^عن التطبيق والمصادر، الإصدار ١٫٠$/));
  expect(
    await screen.findByRole('header', { name: 'عن التطبيق' }),
  ).toBeOnTheScreen();
}

describe('S29 / S36 «عن التطبيق»', () => {
  beforeEach(() => setUp(at(DAY, 10)));
  afterEach(async () => {
    await cleanup();
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('shows the app, the three rows and the closed sources card', async () => {
    await openAbout();
    expect(screen.getByText('طه - قرآن وأذان')).toBeOnTheScreen();
    expect(screen.getByText('الإصدار ١٫٠ · مجاني')).toBeOnTheScreen();
    expect(button('سياسة الخصوصية')).toBeOnTheScreen();
    expect(button('نص الرخص كاملة')).toBeOnTheScreen();
    expect(
      button(
        'بلّغ عن خطأ أو تواصل معانا، غلطة في نص أو ميعاد صلاة، أو أي اقتراح',
      ),
    ).toBeOnTheScreen();
    const card = button('المصادر، مصادر المحتوى ورخصها · ٨ مصادر');
    expect(card).not.toBeExpanded();
    expect(screen.queryByText('Tanzil')).toBeNull();
  });

  it('opens and closes the sources in place', async () => {
    await openAbout();
    const card = () => button(/^المصادر، /);
    await fireEvent.press(card());
    expect(card()).toBeExpanded();
    for (const s of sources) {
      expect(screen.getByText(s.use)).toBeOnTheScreen();
    }
    expect(screen.getByText('تسجيل خاص بتطبيق طه')).toBeOnTheScreen();
    expect(screen.getByText('رخصة CC BY 3.0')).toBeOnTheScreen();
    await fireEvent.press(card());
    expect(screen.queryByText('تسجيل خاص بتطبيق طه')).toBeNull();
  });

  it('the policy screen shows the date and the report sentence; back returns', async () => {
    await openAbout();
    await fireEvent.press(button('سياسة الخصوصية'));
    expect(
      await screen.findByText('آخر تحديث: 17 ديسمبر 2026'),
    ).toBeOnTheScreen();
    expect(
      screen.getByText(/عند استخدام «بلّغ عن خطأ» داخل التطبيق/),
    ).toBeOnTheScreen();
    await fireEvent.press(button('رجوع'));
    expect(await screen.findByText('طه - قرآن وأذان')).toBeOnTheScreen();
  });

  it('the licenses screen lists the license texts', async () => {
    await openAbout();
    await fireEvent.press(button('نص الرخص كاملة'));
    expect(
      await screen.findByRole('header', { name: 'GeoNames' }),
    ).toBeOnTheScreen();
    expect(
      screen.getByTestId('licenses-list').props.data.length,
    ).toBeGreaterThan(70);
  });

  it('«بلّغ عن خطأ» opens the email app, or shows the address', async () => {
    const open = jest
      .spyOn(Linking, 'openURL')
      .mockResolvedValueOnce(undefined);
    await openAbout();
    await fireEvent.press(button(/^بلّغ عن خطأ/));
    expect(open.mock.calls[0]![0]).toMatch(
      /^mailto:taha\.app\.support@gmail\.com\?/,
    );
    expect(screen.queryByText('taha.app.support@gmail.com')).toBeNull();

    open.mockRejectedValueOnce(new Error('no email app'));
    await fireEvent.press(button(/^بلّغ عن خطأ/));
    expect(
      await screen.findByText('taha.app.support@gmail.com'),
    ).toBeOnTheScreen();
    expect(
      screen.getByText(/مفيش تطبيق إيميل على الموبايل، ابعتلنا على/),
    ).toBeOnTheScreen();
    await fireEvent.press(button('قفل'));
    expect(screen.queryByText('taha.app.support@gmail.com')).toBeNull();
  });
});
