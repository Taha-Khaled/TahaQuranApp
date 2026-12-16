# Quickstart: Prayer Times and Qibla

Validation on a phone with the CI APK (`taha-003-prayer-times-<sha7>`), after `npm run typecheck`,
`npm run lint` and `npm test` pass.

## Setup

Install the APK over an install that finished first run (or do first run). Reference times: the
Egyptian General Authority of Survey for Egypt, Umm al-Qura for Makkah; reference qibla: Cairo
136°, Alexandria 135°, Makkah n/a, London 119°.

## Steps

1. Home: «السلام عليكم», the dates line (Gregorian · Hijri), the place, and the card «الصلاة
   الجاية» with the right prayer, time left in words and its time; the five prayers below. No
   hadith card, no mini player, no «كمّل القراءة», no battery warning; only the «القبلة» shortcut.
2. Wait a minute on Home: the time left drops by one minute.
3. Tap the card → «المواقيت» (S04): six rows, «الجاية» on the next one, countdown ticking each
   second. Compare times with the reference (±1 min).
4. Next-day arrow → tomorrow, no «الجاية», no countdown; previous-day arrow back to today.
5. On a Friday (or set the phone's date to a Friday): «الجمعة» instead of «الظهر» on S04 and Home.
6. Leave S04 open across a prayer time: within a second «الجاية» moves on and the countdown
   restarts.
7. «اتجاه القبلة» → S05 with the tab bar, «المواقيت» active. Angle and words match the reference.
   Turn the phone: the dial turns smoothly; point at the qibla: «إنت في اتجاه القبلة». Back → S04.
8. Home «القبلة» → S05; back → Home.
9. Near a magnet or after covering the sensor: the figure-8 hint is highlighted.
10. Settings: «المواقيت» section with «الموقع», «طريقة الحساب», «مذهب العصر» and their values.
11. «مذهب العصر» → «الحنفي»: preview time moves later; back → nothing changed; again «الحنفي» →
    «تم» → S04 shows the later Asr and the footer «العصر: الحنفي».
12. «طريقة الحساب» → «أم القرى» → «تم»: Fajr/Isha change; footer shows «أم القرى». With the
    day arrows go to a day in Ramadan (e.g. 15 Feb 2027): Isha is 2 hours after Maghrib; on a day
    outside Ramadan it is 1 hour 30 minutes (FR-024).
13. Restart the app: method and madhab kept.
14. S04 «تغيير المدينة» → السعودية → «كمّل بالسعودية» → مكة المكرمة → «احفظ»: back on S04 with
    مكة المكرمة; times shown in the phone's clock.
15. Settings «الموقع» → back from step 1: Settings, nothing changed. Again → «استخدم موقعي
    الحالي» → Settings with «GPS · <place>».
16. With a GPS location: travel (or mock location) > 1 km and reopen: the place/times update; with
    the permission revoked, nothing is asked and nothing changes.
17. Airplane mode: steps 1–14 work the same.
18. Change the phone's time zone while the app is open, return to it: times redraw in the new
    clock.
19. Dark mode: S04, S05, S26, S27 and Home card match the dark designs.
