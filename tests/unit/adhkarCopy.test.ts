import { Platform, ToastAndroid } from 'react-native';
import TahaClipboard from '../../src/adhkar/NativeTahaClipboard';
import { copyDhikr, copyText } from '../../src/adhkar/copy';
import { dhikr } from '../../src/adhkar/data';
import {
  LONG_MS,
  longHaptic,
  TAP_MS,
  tapHaptic,
} from '../../src/adhkar/haptics';
import { Vibration } from 'react-native';

// T015 (FR-021, research R6, R7).
const setVersion = (v: number) =>
  Object.defineProperty(Platform, 'Version', { value: v, configurable: true });

describe('copy', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(ToastAndroid, 'show').mockImplementation(() => {});
    Object.defineProperty(Platform, 'OS', {
      value: 'android',
      configurable: true,
    });
  });

  test('the text exactly, then «حصن المسلم · N»', () => {
    const d = dhikr(148);
    expect(copyText(148, d.text)).toBe(`${d.text}\nحصن المسلم · ١٤٨`);
  });

  test('copies and shows «اتنسخ» below Android 13', () => {
    setVersion(32);
    copyDhikr(148, 'نص');
    expect(TahaClipboard.copy).toHaveBeenCalledWith('نص\nحصن المسلم · ١٤٨');
    expect(ToastAndroid.show).toHaveBeenCalledWith('اتنسخ', ToastAndroid.SHORT);
  });

  test('no toast from Android 13 (the system shows its own)', () => {
    setVersion(33);
    copyDhikr(1, 'نص');
    expect(TahaClipboard.copy).toHaveBeenCalledTimes(1);
    expect(ToastAndroid.show).not.toHaveBeenCalled();
  });
});

describe('haptics', () => {
  test('15 ms tap, 60 ms long', () => {
    const spy = jest.spyOn(Vibration, 'vibrate').mockImplementation(() => {});
    tapHaptic();
    longHaptic();
    expect(spy.mock.calls).toEqual([[TAP_MS], [LONG_MS]]);
    expect([TAP_MS, LONG_MS]).toEqual([15, 60]);
  });
});
