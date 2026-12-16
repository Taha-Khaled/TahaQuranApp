import { readFileSync } from 'fs';
import { join } from 'path';
import { ADHAN_LINES } from '../../src/adhan/lines';
import { VOICES } from '../../src/adhan/voices';

// Constitution II: the adhan screen's lines are exactly the ones in docs/spec.md «شاشة الأذان».
describe('adhan screen lines', () => {
  const doc = readFileSync(join(__dirname, '../../docs/spec.md'), 'utf8');
  const row = (name: string) => {
    const line = doc.split(/\r?\n/).find(l => l.startsWith(`| ${name} |`));
    if (line === undefined) {
      throw new Error(`No row for ${name}`);
    }
    return line.split('|')[3]?.trim();
  };

  it.each([
    ['fajr', 'الفجر'],
    ['dhuhr', 'الظهر'],
    ['asr', 'العصر'],
    ['maghrib', 'المغرب'],
    ['isha', 'العشاء'],
  ] as const)('%s matches the spec character for character', (key, name) => {
    const { text, source } = ADHAN_LINES[key];
    expect(source === undefined ? text : `${text} ${source}`).toBe(row(name));
  });
});

describe('voices (data-model.md «VoiceId and recordings»)', () => {
  it('lists S24 in order with its lines', () => {
    expect(VOICES.map(v => [v.id, v.title, v.line, v.asset])).toEqual([
      ['adhan1', 'الأذان ١', '٣:٣٠ دقيقة', 'adhan_1.m4a'],
      ['adhan2', 'الأذان ٢', '٣:٠٠ دقايق', 'adhan_2.m4a'],
      ['adhan3', 'الأذان ٣', '٤:٢٠ دقيقة', 'adhan_3.m4a'],
      ['tone', 'تنبيه بسيط', 'صوت الإشعارات العادي في موبايلك', undefined],
      [
        'fajr',
        'أذان الفجر',
        '٣:١٢ دقيقة · فيه «الصلاة خير من النوم»',
        'adhan_fajr.m4a',
      ],
    ]);
  });

  it('keeps the real lengths of the recordings', () => {
    expect(VOICES.map(v => Math.round(v.durationMs / 1000))).toEqual([
      210, 179, 260, 0, 192,
    ]);
  });
});
