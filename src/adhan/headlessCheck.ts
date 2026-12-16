import { Alert } from 'react-native';
import { createMMKV } from 'react-native-mmkv';
import NativeTahaAdhan from './NativeTahaAdhan';

/**
 * Temporary on-phone check that the background re-plan can run JS with the app closed (tasks
 * T007, research R6 risk). There is no adb on the build machine, so the result is shown to the
 * owner in an alert on the next app start. Removed in T020.
 */
const storage = createMMKV({ id: 'taha-headless-check' });
const KEY = 'result';
const runtimeStartedAt = Date.now();
let uiMounted = false;

export function setUiMounted(mounted: boolean) {
  uiMounted = mounted;
}

/** The headless task body: remembers when it ran and whether the app's screen was open. */
export async function recordHeadlessRun(): Promise<void> {
  const ranAt = Date.now();
  storage.set(
    KEY,
    JSON.stringify({
      ranAt,
      uiOpen: uiMounted,
      coldStart: !uiMounted && ranAt - runtimeStartedAt < 15_000,
    }),
  );
}

function clock(ms: number): string {
  const d = new Date(ms);
  return `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;
}

/** On app start: show the last result once, then schedule the next check in 2 minutes. */
export function runHeadlessCheck(): void {
  const raw = storage.getString(KEY);
  if (raw !== undefined) {
    storage.remove(KEY);
    try {
      const r = JSON.parse(raw) as { ranAt: number; uiOpen: boolean; coldStart: boolean };
      setTimeout(() => {
        Alert.alert(
          'اختبار الخلفية',
          `الكود اشتغل الساعة ${clock(r.ranAt)}.\nالشاشة كانت مفتوحة: ${r.uiOpen ? 'أيوه' : 'لأ'}\nالتطبيق اتفتح مخصوص للاختبار: ${r.coldStart ? 'أيوه' : 'لأ'}`,
        );
      }, 1500);
    } catch {
      // Ignore a broken record.
    }
  }
  NativeTahaAdhan.scheduleReplanSoon(120);
}
