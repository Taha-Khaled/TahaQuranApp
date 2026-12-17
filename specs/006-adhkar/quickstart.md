# Quickstart: Adhkar, Hisn al-Muslim & sebha

Validation on a phone with the CI APK (`taha-006-adhkar-<sha7>`), after `npm run typecheck`,
`npm run lint`, `npm test` pass. Airplane mode on for all steps.

## 0. Groups review (before any screen)

`node scripts/build-adhkar.js` writes `src/adhkar/data/adhkar.json` and `data/hisn-groups-report.md`.
The owner reads the report: 16 groups in the S34 order, counts following the placement, every chapter 1–132
once, the six chips, list sizes 23 / 21 / 8 / 13 / 31, and every sebha phrase (`data/sebha.json`) beside the full text of dhikr 69 or 106, each an exact substring. Screens start only after the owner's OK.

## Adhkar tab (US1, US2)

1. At 10:00 open «الأذكار»: «الصباح» selected, «٠ من ٢٣», no bell, no «مشاركة» on cards.
2. Tap the text of Ayat al-Kursi (75): «تم» at once with a vibration; progress «١ من ٢٣». Tap a
   3-count dhikr three times: «١ / ٣» … «تم». Reset it: back to «٠ / ٣».
3. Complete all 23: «تقبّل الله»; «راجع أذكار الصباح» shows the list all done; «افتح السبحة» opens
   the sebha.
4. Close the app, reopen: counters kept. Set the clock past tomorrow's Fajr: all zero.
5. After Asr: the tab opens on «المساء» with 21 adhkar (no 93, 94, 95).
6. After Dhuhr, «بعد الصلاة»: 8 cards, 72 «بعد الفجر والمغرب» and 73 «بعد الفجر» faded with «مش
   محسوب دلوقتي», «٠ من ٦». After Maghrib «٠ من ٧»; after Fajr «٠ من ٨». A new prayer time zeroes it.
7. 69: «٣٣ × ٣ وبعدها مرة» and «عدّ في السبحة» → S37 with four steps; finish: the card shows «تم».
8. «النوم»: 13 adhkar; 106 shows «٣٣ و٣٣ و٣٤» and «عدّ في السبحة».
9. «عامة»: 31 cards, each «حصن المسلم · N»; «سُبْحَانَ اللَّهِ وَبِحَمْدِهِ» counts to ١٠٠.

## Sebha (US3)

10. Tap the circle 40 times: one longer vibration at ٣٣, then ٧ «من ٣٣», «المجموع النهارده ٤٠».
11. Switch to «الْحَمْدُ لِلَّهِ», tap 5: total ٤٥; switch back: ٧ is kept. «تصفير»: 0, total ٤٥.
12. 20 fast taps: the number goes up by exactly 20.

## Hisn al-Muslim (US4, US5)

13. «حصن المسلم»: «١٣٢ باب · ٢٦٧ ذكر», no «المفضلة», six chips, 16 groups closed.
14. Open «الأولاد والمرض»: 47–53 with «ذكر واحد», «ذكران», «٣ أذكار». Open 49: 147 «مرة واحدة»,
    148 «٠ / ٧»; «الفضل والتخريج» under each; «الباب الجاي · ٥٠ · فضل عيادة المريض». Chapter 132 has
    no «الباب الجاي».
15. Heart on 148: S34 shows «المفضلة» with it; tap the row: chapter 49 scrolls to 148 and highlights
    it. Add 4 more: «كل المفضلة · ٥ أذكار» shows the rest. Remove all: the section disappears.
16. «نسخ» on 148, paste in another app: the text then «حصن المسلم · ١٤٨». «اتنسخ» shows on Android
    12 and below; on 13+ the system's own confirmation.

## Home and always (US6)

17. Home at 10:00: «أذكار الصباح» opens «الصباح»; after Asr «أذكار المساء»; «السبحة» opens S10; back
    returns to Home.
18. Dark mode on every adhkar screen matches the dark PNGs.
19. TalkBack: every card, counter, tab and button has an Arabic label; counting works.
20. Largest system font size: adhkar text does not change.
