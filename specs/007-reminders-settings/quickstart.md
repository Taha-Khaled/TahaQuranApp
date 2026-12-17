# Quickstart: Adhkar reminders, Settings & About

## 0. Local checks

```sh
npm run typecheck && npm run lint && npm test
node scripts/build-about.js   # must leave src/about/data/about.json unchanged (git diff empty)
```

Kotlin (`AdhkarRemindersTest`) runs in CI with `:app:testDebugUnitTest`.

## Phone steps (test APK `taha-007-reminders-settings-<sha7>`; airplane mode on)

1. Fresh install, first run with notifications, exact alarms and battery allowed. S16 (bell on
   «الأذكار»): the defaults of spec US3 scenario 2 and the new footer.
2. Set the phone clock 2 min before Fajr + 30: «أذكار الصباح» «٢٣ ذكر» comes; tap → «الصباح».
3. Same for Asr + 30: «أذكار المساء» «٢١ ذكر»; tap → «المساء».
4. Morning «بعد الفجر بربع ساعة», Fajr before 6:00: it comes inside «لا تزعجني».
5. Clock to 9:58: at 10:00 a short reminder (first enabled dhikr, «حصن المسلم · N»); tap → «عامة» on
   that card, highlighted; counting works.
6. 15:00 and 20:00: the next two adhkar, never «الصلاة على النبي ﷺ».
7. «كل ساعة»: reminders each hour, none from 23:00 to 5:00; at 6:00 one comes. Quiet hours off: one
   at 23:00.
8. Turn every type off: the line «اختار نوع واحد على الأقل عشان يوصلك تذكير»; no short reminders;
   morning/evening still come.
9. «تذكير بالأذكار» off: S16 faded, nothing comes; Settings «تكرار الأذكار» «مقفول». On again: values
   kept.
10. «أوقات معينة»: check 4 hours → Settings «٤ أوقات»; a 6th cannot be checked; with none checked
    «احفظ» is disabled.
11. Restart the phone: reminders still come. Change the time zone: they follow the new times.
12. Leave the app closed 3 days (clock forward one day at a time): reminders every day.
13. Turn the app's notifications off in the phone: S16 shows the banner; its button opens the
    phone's notification settings. The adhan alarms are unchanged (S31 on «المواقيت»).
14. A reminder and an adhan at the same minute: the adhan plays normally.
15. Settings: five groups, no «القارئ», «مساحة التلاوات», «إشعار حديث اليوم»; «عن التطبيق والمصادر»
    «الإصدار ١٫٠».
16. About: icon, «الإصدار ١٫٠ · مجاني», three rows, «المصادر» «٨ مصادر» opens/closes in place with
    the 8 entries; policy and licenses screens open offline and scroll to the end.
17. «بلّغ عن خطأ»: the email app opens with the address, subject and the version/model lines. With
    no email app: the message with the address.
18. Dark mode on S16, S11, S29/S36, policy, licenses matches the dark PNGs.
19. TalkBack: Arabic labels on every switch, chip, row and sheet item.
20. Largest system font size: these screens do not change.

Before release: re-run `./gradlew :app:dependencies --configuration releaseRuntimeClasspath` and
compare with `data/android-licenses.json` (research R9).
