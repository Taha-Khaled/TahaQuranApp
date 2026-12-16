import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

/**
 * The current time, ticking on whole steps of `stepMs` (1 s on «المواقيت», 15 s on Home), and
 * re-read when the app returns to the foreground, so a date, clock or time-zone change shows at
 * once (research R2). Nothing runs while the screen is unmounted.
 */
export function useNow(stepMs: number): Date {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const schedule = () => {
      // Wake just after the next step boundary, so a 1 s countdown never skips a second.
      const delay = stepMs - (Date.now() % stepMs) + 5;
      timer = setTimeout(() => {
        setNow(new Date());
        schedule();
      }, delay);
    };
    schedule();
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') {
        clearTimeout(timer);
        setNow(new Date());
        schedule();
      }
    });
    return () => {
      clearTimeout(timer);
      subscription.remove();
    };
  }, [stepMs]);

  return now;
}
