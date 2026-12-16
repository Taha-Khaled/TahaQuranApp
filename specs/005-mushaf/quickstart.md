# Quickstart: Mushaf & bookmarks

Validation on a phone with the CI APK (`taha-005-mushaf-<sha7>`), after `npm run typecheck`,
`npm run lint`, `npm test` and `./gradlew :app:testDebugUnitTest` pass. Use the owner's phone (a
mid-range phone is the performance reference, SC-002/SC-004).

## 0. Pagination timing check (before the merge; hidden screen: long press 3 s on «القرآن الكريم»)

A temporary debug screen lays out the whole mushaf at sizes 18, 26 and 44 and shows the time of
each, the page totals, and the time to find the page of ayah 6236.

- Pass: ≤ 700 ms at 26 and ≤ 1 s at 44 (cold, first run), ≤ 50 ms from cache, lookup ≤ 1 ms.
- If slower: stop and report; the fallbacks are in research R5.

## Reader (US1)

1. Airplane mode on. «القرآن» → «سورة الكهف»: the page with the title box, the basmala and ayah ١
   opens in under a second.
2. Swipe from left to right: next page (it comes from the left). Swipe back: previous page. Ten fast
   swipes: no blank or half-drawn page.
3. Al-Fatiha: no separate basmala line; ayah ١ is the basmala. At-Tawbah: no basmala.
4. A page where one surah ends and the next starts: the header shows the first surah; the next
   title box and basmala sit in the page; a title is never alone at the bottom of a page.
5. Header: «الجزء N · صفحة P من T · اضغط على الاسم للتنقل»; P at the bottom of the page. Tap the
   surah name → index; back → same page.
6. A sajda ayah (e.g. Al-A'raf 206) shows «۩»; quarter marks «۞» show where the text has them.
7. Dark mode: warm light text on the dark background; title box in the dark colors.

## Font size (US2)

8. On a page in the middle of Al-Baqarah note the first ayah. «أ+» ×3, «أ−» ×1: the noted ayah is
   on the visible page each time; T changes; the value shows ٢٨…٣٢.
   At ٤٤, go to a page where Al-Baqarah ٢٨٢ continues (not where it starts), add a bookmark, open
   it from «العلامات»: the page where ٢٨٢ starts opens. Same after «أ−» on that page.
9. At ٤٤ «أ+» is disabled; at ١٨ «أ−» is disabled.
10. Close the app from recents, reopen: the size is kept.
11. Make the phone's own font size the largest: the mushaf does not change.

## Continue reading (US3)

12. Fresh install: Home and the index show no «كمّل القراءة». Open «سورة يس», swipe twice, close
    the app, reopen: Home shows «سورة يس · آية N», the index «سورة يس · آية N · الجزء ٢٢»; both open
    the same page.

## Index (US4)

13. «السور»: 114 rows, «مكية/مدنية · N آية», no page column; header «١١٤ سورة · ٣٠ جزء».
14. «الأجزاء»: 30 rows with first surah and ayah; «الحزب ١» … «الحزب ٦٠» open the right ayah
    (check «الحزب ٢» = Al-Baqarah 75, «الجزء ٣٠» = An-Naba 1).

## Bookmarks (US5)

15. Add bookmarks on three pages; the button fills. Open «العلامات»: newest first, «آية N · الجزء N
    · النهارده».
16. Change the size so two bookmarks share a page: the button is filled; one tap removes both.
17. «×» removes a row at once. With none left: «لسه مفيش علامات» and the hint line.
18. Close and reopen: bookmarks are kept.

## Always

19. TalkBack: every button and row has an Arabic label; a page reads «صفحة P من T، سورة …، من آية
    N»; swiping with TalkBack turns pages.
20. No «قراءة | استماع», no speaker button, no mini player anywhere.
