# Status
Keep to one page. Replace old content; do not pile it up.

- Updated: 2026-11-29
- Goal now: about one hour. A first-time user loads a video plus SRT or VTT without editing code, then reviews it on an uncluttered screen.
- Interface goal: main screen shows segment list, video, text, timestamps, Keep/Remove, progress. Less-used controls under More, one Export menu, plain words, shortcuts that do not fire while typing.
- Done and verified: foundation files. The CI commands pass locally and on GitHub (PR #1, branch `project-foundation`, not merged). CI failed on a deliberately false test and passed after the revert.
- Not verified: required check on `main` (not set up). Real downloads, import through the page, opening `index.html` as a file, other browsers, screen readers, sound.
- Next step:
  1. Saved-work bug. When a saved review fails to load (same `datasetId`, changed original text), the next edit overwrites it (`app.js`, load block and `persist`). Reproduced in headless Chrome. Explain cause and fix first, then failing test, then fix. Old saved data must stay recoverable.
  2. Layout mockup. Wait for approval before changing the interface.
  3. SRT/VTT loading and simpler screen in small steps, each checked in a browser.
  4. Trial with 10 made-up segments; note pauses, confusion and repeated clicks.
- Usability problems seen (1440x780): no SRT/VTT loading; decision is 1429px down and video is off screen there; media button comes after export/import; crowded page; no review shortcuts; errors can be off screen and stay after the cause is gone; wrong-filename message does not name the expected file; no picture until Play; unclear that Keep also needs the listening box (keep that rule); technical words; exports in two places.
- Time short: drop visual polish first; never tests, saved-work safety or file validation.
- Blocked by / restrictions: ask before merging or changing repository settings. Chrome extension was not connected; headless Chrome with a temporary profile worked.
