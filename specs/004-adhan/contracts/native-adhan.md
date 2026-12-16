# Contract: `TahaAdhan` native module and Android parts

TurboModule spec `src/adhan/NativeTahaAdhan.ts` (codegen `TahaSpec`, as features 2–3), Kotlin in
`android/app/src/main/java/app/taha/quran/adhan/`.

```ts
type SetupState = {
  notifications: boolean; exactAlarms: boolean; fullScreen: boolean;
  battery: boolean; autostartAvailable: boolean;
};
type SetupStep = 'notifications' | 'exactAlarms' | 'fullScreen' | 'battery' | 'autostart';

interface Spec extends TurboModule {
  // Plan (R1, R7). planJson = JSON of PlanEntry[] (data-model.md).
  setPlan(planJson: string): void;            // cancel old ids, store, register (exact or inexact)
  ensureDailyRefresh(): void;                 // enqueue the 24 h unique work (KEEP)
  getPlanInfo(): { count: number; exact: boolean; nextAt: number };   // for tests on device

  // Setup (R8)
  getSetupState(): SetupState;
  openSetupStep(step: SetupStep): void;       // opens the phone's page for that step
                                              // (notifications: app notification settings)

  // Previews (R4)
  playPreview(voice: string): void;           // 'adhan1'|'adhan2'|'adhan3'|'fajr'|'tone'; stops any other
  stopPreview(): void;
  readonly onPreviewEnded: CodegenTypes.EventEmitter<{ voice: string }>;

  // Test and the playing adhan (R5, R12)
  testAdhan(entryJson: string): void;         // fire path now; ignores the bell
  getCurrentAdhan(): string | null;           // JSON { entry, startedAt, muted } or null
  stopAdhan(): void;                          // «إيقاف الأذان»
  muteAdhan(): void;                          // «كتم الصوت»
  readonly onAdhanEnded: CodegenTypes.EventEmitter<{ id: string }>;

  // Opening from a notification (contracts/navigation.md)
  takeOpenRequest(): string | null;           // 'prayer' or null; clears it
  readonly onOpenRequest: CodegenTypes.EventEmitter<{ target: string }>;
}
```

## Android parts

| Part | Role |
|---|---|
| `AdhanScheduler` | registers/cancels alarms from the stored plan; `setAlarmClock` (adhan) and `setExactAndAllowWhileIdle` (reminder) when exact is allowed, else `setAndAllowWhileIdle` (R2) |
| `AdhanAlarmReceiver` | alarm fired → `decideAdhan` → silent / tone / service; reminder → notification (R3) |
| `AdhanDecision.kt` | pure `decideAdhan(entry, now, phone)`, JUnit-tested |
| `AdhanService` | foreground service `mediaPlayback`: player, focus, gradual volume, notification, stop/mute/end (R4) |
| `AdhanActivity` | `ReactActivity` for `TahaAdhan`, over the lock screen (R5) |
| `AdhanSystemReceiver` | `BOOT_COMPLETED`, `TIME_SET`, `TIMEZONE_CHANGED`, `MY_PACKAGE_REPLACED`, `SCHEDULE_EXACT_ALARM_PERMISSION_STATE_CHANGED` → re-register stored plan, enqueue one-time re-plan (R6) |
| `AdhanRefreshWorker` | WorkManager worker running the headless JS task `TahaAdhanReplan` (R6) |
| `AdhanNotifications` | channels `adhan`, `pre_adhan`; builders for adhan, silent, reminder notifications |

## Rules

- Every method is safe to call repeatedly; nothing throws to JS (errors are logged to
  Crashlytics through the crash module only).
- `setPlan` with an empty list cancels everything.
- An entry whose `at` is more than 10 minutes in the past when its alarm fires is dropped
  (FR-004).
- Only one adhan plays; a new one (alarm or test) replaces the current one (FR-016).
- Request codes are derived from entry ids; the old plan's ids are cancelled before registering.
- No network, no location access, no data written outside the app's own storage.

## Headless task

```ts
AppRegistry.registerHeadlessTask('TahaAdhanReplan', () => async () => { await replanNow(); });
```

`replanNow()` (in `src/adhan/sync.ts`) reads settings and location, and calls `setPlan(buildPlan(...))`.
With no saved location it calls `setPlan('[]')`.
