import { general } from '../../src/adhkar/data';
import { nextItems } from '../../src/reminders/rotation';
import { DEFAULT_ADHKAR_REMINDERS } from '../../src/reminders/settings';

const defaults = DEFAULT_ADHKAR_REMINDERS.types;
const ids = (items: { id: number }[]) => items.map(i => i.id);

describe('nextItems', () => {
  it('starts at the first enabled item when nothing was shown', () => {
    expect(ids(nextItems(null, defaults, 3))).toEqual([1, 2, 3]);
  });

  it('goes on after the last shown one', () => {
    expect(ids(nextItems(5, defaults, 2))).toEqual([6, 7]);
  });

  it('never gives «الصلاة على النبي ﷺ» by default', () => {
    const items = nextItems(null, defaults, 60);
    expect(items.some(i => i.type === 'salawat')).toBe(false);
  });

  it('shows the 28 default adhkar once before repeating (SC-002)', () => {
    const items = nextItems(null, defaults, 28);
    expect(new Set(ids(items)).size).toBe(28);
    expect(nextItems(null, defaults, 29)[28]!.id).toBe(items[0]!.id);
  });

  it('wraps after the last item', () => {
    expect(ids(nextItems(31, defaults, 1))).toEqual([1]);
  });

  it('turning a type on or off keeps the position', () => {
    const onlyGeneral = {
      general: true,
      tasbih: false,
      istighfar: false,
      salawat: false,
    };
    // After item 5 (tasbih), the next general one is the first general item after 5.
    const firstGeneral = general.find(g => g.type === 'general' && g.id > 5)!;
    expect(ids(nextItems(5, onlyGeneral, 1))).toEqual([firstGeneral.id]);
  });

  it('every type off: nothing', () => {
    expect(
      nextItems(
        null,
        { general: false, tasbih: false, istighfar: false, salawat: false },
        3,
      ),
    ).toEqual([]);
  });

  it('an unknown last id starts from the beginning', () => {
    expect(ids(nextItems(99, defaults, 1))).toEqual([1]);
  });
});
