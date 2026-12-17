# Contract: TahaAdhan additions (feature 7)

Everything in `specs/004-adhan/contracts/native-adhan.md` stays. Additions:

## `setPlan(planJson)`

Accepts entries of kind `'adhkar'` (data-model.md). They are stored and scheduled like reminders:
exact when allowed, inexact otherwise; never as alarm clocks. Cancelling and replacing works on the
whole list as today.

## Fire path for `kind == "adhkar"`

1. Late by more than 30 min → dropped (nothing shown, nothing recorded).
2. If it has `reminderId`, store `adhkarLast = { id, at }`.
3. Post on channel `adhkar` («تذكير بالأذكار», default importance, default sound): title, body
   as given, `when = at`, auto-cancel, small icon `ic_stat_taha`, tap → MainActivity with
   `EXTRA_OPEN = open`. Notification id = hash of the entry id. Notifications off → nothing, no
   crash.

The adhan's decision, service and channels are not called.

## `getLastAdhkarShown(): number`

Synchronous: the id (1–31) of the last short reminder shown, `0` when none (the time is kept
natively but JS does not need it).

## Open requests

`takeOpenRequest()` / `onOpenRequest` may now carry `'adhkar:morning'`, `'adhkar:evening'` or
`'adhkar:general:<id>'` besides `'prayer'`.
