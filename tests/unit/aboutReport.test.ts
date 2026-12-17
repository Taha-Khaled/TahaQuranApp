import { Linking } from 'react-native';
import {
  openReport,
  reportBody,
  reportUrl,
  SUPPORT_EMAIL,
} from '../../src/about/report';

// Feature 7, T022 (research R11, FR-024).
describe('«بلّغ عن خطأ»', () => {
  afterEach(() => jest.restoreAllMocks());

  it('ends the body with the version, the phone and Android', () => {
    expect(
      reportBody({ Brand: 'samsung', Model: 'SM-A546E', Release: '14' }, '1.0'),
    ).toBe('\n\n—\nنسخة التطبيق: ١٫٠\nالموبايل: samsung SM-A546E\nأندرويد: 14');
  });

  it('writes a mailto with the subject and body', () => {
    const url = reportUrl('x y');
    expect(url.startsWith(`mailto:${SUPPORT_EMAIL}?subject=`)).toBe(true);
    const query = new URLSearchParams(url.split('?')[1]);
    expect(query.get('subject')).toBe('طه - بلاغ أو اقتراح');
    expect(query.get('body')).toBe('x y');
  });

  it('opens the email app, or returns false when there is none', async () => {
    const open = jest.spyOn(Linking, 'openURL').mockResolvedValueOnce(undefined);
    await expect(openReport()).resolves.toBe(true);
    expect(open.mock.calls[0]![0]).toMatch(/^mailto:/);
    open.mockRejectedValueOnce(new Error('no activity'));
    await expect(openReport()).resolves.toBe(false);
  });
});
