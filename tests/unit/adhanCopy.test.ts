import {
  EXACT_ALARMS_OFF,
  NOTIFICATIONS_OFF,
  REMINDER_BODY,
  adhanBody,
  adhanTitle,
  minutesLabel,
  preAdhanFooter,
  preAdhanValue,
  reminderTitle,
  settingsBannerLine,
  setupBannerLine,
} from '../../src/adhan/copy';

// Owner-approved copy: spec FR-024a, FR-028, FR-030 and Clarifications.
describe('adhan copy', () => {
  it('names the prayer in the adhan notification', () => {
    expect(adhanTitle('العصر')).toBe('حان الآن موعد صلاة العصر');
    expect(adhanTitle('الجمعة')).toBe('حان الآن موعد صلاة الجمعة');
    expect(adhanBody('٢:٣٦ م', 'القاهرة')).toBe('٢:٣٦ م · القاهرة');
  });

  it.each([
    [0, 'مقفول'],
    [5, '٥ دقايق'],
    [10, '١٠ دقايق'],
    [15, '١٥ دقيقة'],
    [20, '٢٠ دقيقة'],
    [30, '٣٠ دقيقة'],
  ] as const)('labels %p minutes as S28 does', (minutes, label) => {
    expect(minutesLabel(minutes)).toBe(label);
  });

  it('writes the reminder', () => {
    expect(reminderTitle('العصر', 10)).toBe('العصر بعد ١٠ دقايق');
    expect(reminderTitle('الجمعة', 10)).toBe('الجمعة بعد ١٠ دقايق');
    expect(reminderTitle('الفجر', 30)).toBe('الفجر بعد ٣٠ دقيقة');
    expect(REMINDER_BODY).toBe('اتوضا وجهّز نفسك للصلاة');
  });

  it('gives the Settings value and the S04 footer part', () => {
    expect(preAdhanValue({ mode: 'all', minutes: 10 })).toBe('١٠ دقايق');
    expect(preAdhanValue({ mode: 'all', minutes: 0 })).toBe('مقفول');
    const each = {
      fajr: 30,
      dhuhr: 10,
      asr: 10,
      maghrib: 10,
      isha: 10,
    } as const;
    expect(preAdhanValue({ mode: 'each', minutes: each })).toBe('لكل صلاة');
    expect(preAdhanFooter({ mode: 'all', minutes: 10 })).toBe(
      'تنبيه قبل كل أذان بـ ١٠ دقايق',
    );
    expect(preAdhanFooter({ mode: 'all', minutes: 0 })).toBeNull();
    expect(preAdhanFooter({ mode: 'each', minutes: each })).toBe(
      'تنبيه قبل الأذان بمدة لكل صلاة',
    );
  });

  it.each([
    [
      1,
      'الأذان ممكن ميوصلش في وقته. كمّل خطوة واحدة في الإعدادات',
      'فيه خطوة واحدة ناقصة في إعدادات الموبايل',
    ],
    [
      2,
      'الأذان ممكن ميوصلش في وقته. كمّل خطوتين في الإعدادات',
      'فيه خطوتين ناقصين في إعدادات الموبايل',
    ],
    [
      3,
      'الأذان ممكن ميوصلش في وقته. كمّل ٣ خطوات في الإعدادات',
      'فيه ٣ خطوات ناقصة في إعدادات الموبايل',
    ],
    [
      4,
      'الأذان ممكن ميوصلش في وقته. كمّل ٤ خطوات في الإعدادات',
      'فيه ٤ خطوات ناقصة في إعدادات الموبايل',
    ],
  ])('counts %p missing steps in both banners', (missing, home, settings) => {
    expect(setupBannerLine(missing)).toBe(home);
    expect(settingsBannerLine(missing)).toBe(settings);
  });

  it('has the S31 and exact-alarm banners', () => {
    expect(NOTIFICATIONS_OFF).toEqual({
      title: 'الإشعارات مقفولة',
      line: 'الأذان والأذكار مش هيوصلوك لحد ما تفتح إشعارات طه من إعدادات الموبايل.',
    });
    expect(EXACT_ALARMS_OFF).toEqual({
      title: 'المنبهات الدقيقة مقفولة',
      line: 'الأذان ممكن يتأخر كام دقيقة لحد ما تسمح بيها من إعدادات الموبايل.',
    });
  });
});
