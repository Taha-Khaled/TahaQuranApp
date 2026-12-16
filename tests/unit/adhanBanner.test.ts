import { adhanBanner, missingSteps } from '../../src/adhan/banner';
import type { SetupState } from '../../src/adhan/NativeTahaAdhan';

const all: SetupState = {
  notifications: true,
  exactAlarms: true,
  fullScreen: true,
  battery: true,
  autostartAvailable: true,
};

// FR-028, FR-030; data-model.md «SetupState», «Banner».
describe('adhan banners', () => {
  it('counts the four readable steps, never autostart', () => {
    expect(missingSteps(all)).toBe(0);
    expect(missingSteps({ ...all, autostartAvailable: false })).toBe(0);
    expect(missingSteps({ ...all, fullScreen: false, battery: false })).toBe(2);
    expect(
      missingSteps({
        ...all,
        notifications: false,
        exactAlarms: false,
        fullScreen: false,
        battery: false,
      }),
    ).toBe(4);
  });

  it('shows nothing when setup is complete', () => {
    expect(adhanBanner(all, 'home')).toBeNull();
    expect(adhanBanner(all, 'prayer')).toBeNull();
  });

  it('puts notifications off first, on both screens', () => {
    const state = {
      ...all,
      notifications: false,
      exactAlarms: false,
      battery: false,
    };
    expect(adhanBanner(state, 'home')).toBe('notificationsOff');
    expect(adhanBanner(state, 'prayer')).toBe('notificationsOff');
  });

  it('puts exact alarms before the setup banner', () => {
    const state = { ...all, exactAlarms: false, battery: false };
    expect(adhanBanner(state, 'home')).toBe('exactAlarmsOff');
    expect(adhanBanner(state, 'prayer')).toBe('exactAlarmsOff');
  });

  it('shows the setup banner on Home only', () => {
    const state = { ...all, fullScreen: false };
    expect(adhanBanner(state, 'home')).toBe('setupIncomplete');
    expect(adhanBanner(state, 'prayer')).toBeNull();
  });
});
