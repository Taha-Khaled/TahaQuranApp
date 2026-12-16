import { AppState, type AppStateStatus } from 'react-native';
import TahaAdhan from '../../src/adhan/NativeTahaAdhan';
import {
  REPLAN_DEBOUNCE_MS,
  replanNow,
  startAdhanSync,
} from '../../src/adhan/sync';
import { refreshSetupState } from '../../src/adhan/useSetupState';
import { saveLocation } from '../../src/location/store';
import { updateSettings } from '../../src/settings/store';

const setPlan = TahaAdhan.setPlan as jest.Mock;
const ensureDailyRefresh = TahaAdhan.ensureDailyRefresh as jest.Mock;

let appStateListener: ((state: AppStateStatus) => void) | null = null;
const removeAppState = jest.fn();
jest
  .spyOn(AppState, 'addEventListener')
  .mockImplementation((_type, listener) => {
    appStateListener = listener as (state: AppStateStatus) => void;
    return { remove: removeAppState };
  });

const cairo = {
  latitude: 30.0626,
  longitude: 31.2497,
  placeName: 'القاهرة',
  countryCode: 'EG',
  countryName: 'مصر',
  source: 'picker',
} as const;

function lastPlan(): unknown[] {
  const call = setPlan.mock.calls.at(-1);
  return JSON.parse(call?.[0] as string) as unknown[];
}

beforeEach(() => {
  jest.useFakeTimers();
  setPlan.mockClear();
  ensureDailyRefresh.mockClear();
  removeAppState.mockClear();
});

afterEach(() => {
  jest.useRealTimers();
});

describe('replanNow', () => {
  it('sends an empty plan while there is no saved city', () => {
    replanNow();
    expect(setPlan).toHaveBeenCalledWith('[]');
  });
});

describe('startAdhanSync', () => {
  let stop: () => void = () => undefined;

  afterEach(() => stop());

  it('plans once at start and makes sure the daily job exists', () => {
    stop = startAdhanSync();
    expect(setPlan).toHaveBeenCalledTimes(1);
    expect(ensureDailyRefresh).toHaveBeenCalledTimes(1);
  });

  it('re-plans 300 ms after the city changes', () => {
    stop = startAdhanSync();
    setPlan.mockClear();
    saveLocation(cairo);
    expect(setPlan).not.toHaveBeenCalled();
    jest.advanceTimersByTime(REPLAN_DEBOUNCE_MS);
    expect(setPlan).toHaveBeenCalledTimes(1);
    expect(lastPlan().length).toBeGreaterThan(30);
  });

  it('groups quick setting changes into one re-plan', () => {
    saveLocation(cairo);
    stop = startAdhanSync();
    setPlan.mockClear();
    updateSettings({ adhanVoice: 'adhan2' });
    jest.advanceTimersByTime(100);
    updateSettings({ adhanGradual: false });
    jest.advanceTimersByTime(100);
    updateSettings({ preAdhan: { mode: 'all', minutes: 15 } });
    jest.advanceTimersByTime(REPLAN_DEBOUNCE_MS);
    expect(setPlan).toHaveBeenCalledTimes(1);
  });

  it('does not re-plan when only the appearance changes', () => {
    saveLocation(cairo);
    stop = startAdhanSync();
    setPlan.mockClear();
    updateSettings({ appearance: 'dark' });
    jest.advanceTimersByTime(REPLAN_DEBOUNCE_MS * 2);
    expect(setPlan).not.toHaveBeenCalled();
  });

  it('re-plans when the app comes back to the front', () => {
    stop = startAdhanSync();
    setPlan.mockClear();
    appStateListener?.('background');
    expect(setPlan).not.toHaveBeenCalled();
    appStateListener?.('active');
    expect(setPlan).toHaveBeenCalledTimes(1);
  });

  it('re-plans when exact alarms are allowed again', () => {
    const getSetupState = TahaAdhan.getSetupState as jest.Mock;
    const all = {
      notifications: true,
      exactAlarms: true,
      fullScreen: true,
      battery: true,
      autostartAvailable: false,
    };
    getSetupState.mockReturnValue({ ...all, exactAlarms: false });
    refreshSetupState();
    stop = startAdhanSync();
    setPlan.mockClear();
    getSetupState.mockReturnValue(all);
    refreshSetupState();
    expect(setPlan).toHaveBeenCalledTimes(1);
  });

  it('stops listening when stopped', () => {
    stop = startAdhanSync();
    stop();
    stop = () => undefined;
    setPlan.mockClear();
    updateSettings({ asrMadhab: 'hanafi' });
    jest.advanceTimersByTime(REPLAN_DEBOUNCE_MS);
    expect(setPlan).not.toHaveBeenCalled();
    expect(removeAppState).toHaveBeenCalled();
  });
});
