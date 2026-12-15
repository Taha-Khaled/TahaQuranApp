/* The Firebase packages are mocked in jest.setup.ts; this test reaches them with jest.requireMock
   so no module outside src/crash/ imports them. */

type FirebaseMocks = {
  app: { getApps: jest.Mock };
  crashlytics: {
    getCrashlytics: jest.Mock;
    setCrashlyticsCollectionEnabled: jest.Mock;
    crash: jest.Mock;
  };
};

function load(configured: boolean, apps: unknown[]) {
  let mod!: typeof import('../../src/crash/crashReporting');
  let mocks!: FirebaseMocks;
  jest.isolateModules(() => {
    jest.doMock('../../src/config/buildFlags', () => ({
      TEST_CRASH_ENABLED: true,
      CRASH_REPORTING_CONFIGURED: configured,
    }));
    mocks = {
      app: jest.requireMock('@react-native-firebase/app'),
      crashlytics: jest.requireMock('@react-native-firebase/crashlytics'),
    };
    mocks.app.getApps.mockReturnValue(apps);
    mocks.crashlytics.getCrashlytics.mockClear();
    mocks.crashlytics.setCrashlyticsCollectionEnabled.mockClear();
    mocks.crashlytics.crash.mockClear();
    mod = require('../../src/crash/crashReporting');
  });
  return { mod, mocks };
}

function expectNoFirebaseCalls(mocks: FirebaseMocks) {
  expect(mocks.crashlytics.getCrashlytics).not.toHaveBeenCalled();
  expect(mocks.crashlytics.setCrashlyticsCollectionEnabled).not.toHaveBeenCalled();
  expect(mocks.crashlytics.crash).not.toHaveBeenCalled();
}

describe('crashReporting guard', () => {
  it('does nothing when the build has no Firebase config', () => {
    const { mod, mocks } = load(false, [{ name: '[DEFAULT]' }]);
    expect(mod.isCrashReportingReady()).toBe(false);
    mod.enableCrashReporting();
    mod.testCrash();
    expectNoFirebaseCalls(mocks);
    expect(mocks.app.getApps).not.toHaveBeenCalled();
  });

  it('does nothing when no Firebase app is initialized', () => {
    const { mod, mocks } = load(true, []);
    expect(mod.isCrashReportingReady()).toBe(false);
    mod.enableCrashReporting();
    mod.testCrash();
    expectNoFirebaseCalls(mocks);
  });

  it('turns collection on once when configured and initialized', () => {
    const { mod, mocks } = load(true, [{ name: '[DEFAULT]' }]);
    expect(mod.isCrashReportingReady()).toBe(true);
    mod.enableCrashReporting();
    mod.enableCrashReporting();
    expect(mocks.crashlytics.setCrashlyticsCollectionEnabled).toHaveBeenCalledTimes(1);
    expect(mocks.crashlytics.setCrashlyticsCollectionEnabled).toHaveBeenCalledWith(
      mocks.crashlytics.getCrashlytics.mock.results[0]?.value,
      true,
    );
    expect(mocks.crashlytics.crash).not.toHaveBeenCalled();
  });
});
