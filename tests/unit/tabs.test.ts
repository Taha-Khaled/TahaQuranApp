import { tabs } from '../../src/navigation/tabs';

describe('tab config (data-model.md Tabs, contracts/navigation.md)', () => {
  it('has the four release-1 tabs in order from the right', () => {
    expect(tabs.map(t => t.route)).toEqual(['Home', 'Quran', 'Prayer', 'Adhkar']);
    expect(tabs.map(t => t.label)).toEqual(['الرئيسية', 'القرآن', 'المواقيت', 'الأذكار']);
    expect(tabs.map(t => t.icon)).toEqual(['home', 'book', 'clock', 'beads']);
  });

  it('has no Hadith tab before release 3', () => {
    expect(tabs.some(t => (t.route as string) === 'Hadith')).toBe(false);
    expect(tabs.some(t => t.label === 'الأحاديث')).toBe(false);
  });
});
