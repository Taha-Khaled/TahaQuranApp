/* Mocks for native modules that do not exist in the Jest environment. */

jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);

jest.mock('react-native-bootsplash', () => ({
  hide: jest.fn().mockResolvedValue(undefined),
  isVisible: jest.fn().mockReturnValue(false),
  useHideAnimation: jest.fn().mockReturnValue({
    container: {},
    logo: { source: 0 },
    brand: { source: 0 },
  }),
}));

jest.mock('@zoontek/react-native-navigation-bar', () => ({
  NavigationBar: () => null,
}));

jest.mock('react-native-mmkv', () => {
  const store = new Map<string, string>();
  return {
    createMMKV: () => ({
      getString: (key: string) => store.get(key),
      set: (key: string, value: string) => {
        store.set(key, value);
      },
      remove: (key: string) => store.delete(key),
      clearAll: () => store.clear(),
    }),
  };
});

jest.mock('@react-native-firebase/app', () => ({
  getApps: jest.fn().mockReturnValue([]),
  getApp: jest.fn(),
}));

jest.mock('@react-native-firebase/crashlytics', () => ({
  getCrashlytics: jest.fn(),
  setCrashlyticsCollectionEnabled: jest.fn().mockResolvedValue(undefined),
  crash: jest.fn(),
}));

// First run (feature 2): the Kotlin location module. Tests set results per case with
// mockResolvedValueOnce / mockRejectedValueOnce; PermissionsAndroid is spied per test.
jest.mock('./src/location/NativeTahaLocation', () => ({
  __esModule: true,
  default: {
    isLocationEnabled: jest.fn().mockReturnValue(true),
    getCurrentPosition: jest.fn(),
    cancelCurrentPosition: jest.fn(),
  },
}));

// Feature 5: the native mushaf module (contracts/native-mushaf.md). Pagination is native only.
jest.mock('./src/mushaf/NativeTahaMushaf', () => ({
  __esModule: true,
  default: {
    warm: jest.fn(),
    debugTiming: jest.fn(async () =>
      [18, 26, 44].map(size => ({
        size,
        coldMs: 400,
        cachedMs: 5,
        pageCount: 1000,
        lookupUs: 0.2,
        textMs: 150,
      })),
    ),
  },
}));

// Feature 5: the native mushaf pager, a plain View carrying its props; tests fire onPageChange and
// onLayoutState on it (testID 'mushaf-view').
jest.mock('./src/mushaf/TahaMushafViewNativeComponent', () => {
  const ReactNative = jest.requireActual('react-native');
  const React = jest.requireActual('react');
  return {
    __esModule: true,
    default: (props: object) =>
      React.createElement(ReactNative.View, {
        testID: 'mushaf-view',
        ...props,
      }),
  };
});

// Feature 6: «نسخ» (specs/006-adhkar/contracts/navigation.md «Native module»).
jest.mock('./src/adhkar/NativeTahaClipboard', () => ({
  __esModule: true,
  default: { copy: jest.fn() },
}));

// Feature 3: the Kotlin Umm al-Qura calendar (contracts/native-calendar.md), played here by
// Node's full ICU, which has the same islamic-umalqura calendar.
jest.mock('./src/prayer/NativeTahaCalendar', () => {
  const format = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', {
    timeZone: 'UTC',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  });
  return {
    __esModule: true,
    default: {
      hijriDate: jest.fn((year: number, month: number, day: number) => {
        const parts = format.formatToParts(
          new Date(Date.UTC(year, month - 1, day, 12)),
        );
        const get = (type: string) =>
          Number(parts.find(p => p.type === type)?.value);
        return { year: get('year'), month: get('month'), day: get('day') };
      }),
    },
  };
});

// Feature 3: the Kotlin compass (contracts/native-compass.md). Tests push readings through
// `__emit` and set `hasCompass` per case.
type MockHeadingEvent = { heading: number; accuracy: string };
type MockHeadingListener = (mockEvent: MockHeadingEvent) => void;

jest.mock('./src/qibla/NativeTahaCompass', () => {
  const mockListeners = new Set<MockHeadingListener>();
  return {
    __esModule: true,
    default: {
      hasCompass: jest.fn().mockReturnValue(true),
      start: jest.fn(),
      stop: jest.fn(),
      onHeading: jest.fn((mockListener: MockHeadingListener) => {
        mockListeners.add(mockListener);
        return { remove: () => mockListeners.delete(mockListener) };
      }),
      __emit: (mockEvent: MockHeadingEvent) => {
        mockListeners.forEach(mockListener => mockListener(mockEvent));
      },
    },
  };
});

// Feature 4: the Kotlin adhan module (contracts/native-adhan.md). Tests change the setup state
// with `getSetupState.mockReturnValue(...)` and fire events through `__emit`.
type MockAdhanEvent = 'onAdhanEnded' | 'onPreviewEnded' | 'onOpenRequest';
type MockAdhanListener = (mockEvent: Record<string, string>) => void;

jest.mock('./src/adhan/NativeTahaAdhan', () => {
  const mockListeners: Record<MockAdhanEvent, Set<MockAdhanListener>> = {
    onAdhanEnded: new Set(),
    onPreviewEnded: new Set(),
    onOpenRequest: new Set(),
  };
  const mockEmitter = (name: MockAdhanEvent) =>
    jest.fn((mockListener: MockAdhanListener) => {
      mockListeners[name].add(mockListener);
      return { remove: () => mockListeners[name].delete(mockListener) };
    });
  return {
    __esModule: true,
    default: {
      setPlan: jest.fn(),
      ensureDailyRefresh: jest.fn(),
      getPlanInfo: jest
        .fn()
        .mockReturnValue({ count: 0, exact: true, nextAt: 0 }),
      getSetupState: jest.fn().mockReturnValue({
        notifications: true,
        exactAlarms: true,
        fullScreen: true,
        battery: true,
        autostartAvailable: false,
      }),
      openSetupStep: jest.fn(),
      playPreview: jest.fn(),
      stopPreview: jest.fn(),
      onPreviewEnded: mockEmitter('onPreviewEnded'),
      testAdhan: jest.fn(),
      getCurrentAdhan: jest.fn().mockReturnValue(null),
      stopAdhan: jest.fn(),
      muteAdhan: jest.fn(),
      onAdhanEnded: mockEmitter('onAdhanEnded'),
      takeOpenRequest: jest.fn().mockReturnValue(null),
      getLastAdhkarShown: jest.fn().mockReturnValue(0),
      onOpenRequest: mockEmitter('onOpenRequest'),
      __emit: (name: MockAdhanEvent, mockEvent: Record<string, string>) => {
        mockListeners[name].forEach(mockListener => mockListener(mockEvent));
      },
    },
  };
});
