# Testing

## Portable automated tests

Install a supported Node.js version, then run from this directory:

```sh
node --test core.test.cjs
node --check app.js
node --check core.js
node --check example.js
```

No package installation is necessary. The synthetic core suite covers JSON/CSV round trips, invalid boundaries, verification reset, incomplete/duplicate/changed-evidence import rejection, Unicode and multiline fields, eligible edit-list selection, overlapping cuts, duplicate ordering, playback modes, and padding validation. All seven tests passed during publication preparation.

## Browser verification

A local Chrome run used a newly generated canvas-recorded WebM, with no private recording. It exercised the real page through the local file picker. See the results below. This environment-specific browser harness is not a runtime dependency or part of the repository.

## Manual checklist for other browsers

1. Follow the README synthetic example, or configure a short video you own.
2. Open the page. Check that snippets, source labels, and separate reference text appear.
3. Choose matching media files and run Check media files. Verify duration matching.
4. Play exact and padded ranges; compare visible source time with configured IN/OUT.
5. Try IN, OUT, full-source, pause, loop, and stepping controls.
6. Change boundaries, apply them, and confirm an active preview stops. Test invalid/blank bounds and cancellation of drafts.
7. Correct text and notes. Set Keep, then check listening verification. Change wording and confirm verification clears.
8. Filter and search. Confirm hidden rows still appear in full exports.
9. Export JSON and CSV. Confirm files actually reach your downloads folder; restore both into the matching dataset.
10. Reload and confirm autosave recovery; choose media files again after reloading.
11. Verify only checked Keep rows enter the provisional EDL. Overlaps and duplicate kept orders should disable EDL export.
12. Test narrow windows and keyboard navigation. Ensure you can reach the file picker and controls.

OS download dialogs, perceived audio quality, alternate browser codecs, accessibility with assistive technology, and frame accuracy are not established by core tests. Playback boundaries are approximate browser timing, never frame-accurate rendered edits.

## Recorded Chrome results

All 13 checks passed in the publication-preparation run:

- Two synthetic snippets render.
- The local picker matches the generated media file.
- The video decodes.
- Exact playback pauses near the requested OUT boundary.
- Selecting another snippet loads its configured boundaries.
- A verified Keep decision enters the provisional edit list.
- Search filters the snippet list.
- Loop playback restarts the selected range.
- Autosave contains corrected wording.
- JSON and CSV export actions create download links.
- Both export payloads preserve the review records.
- A JSON backup imports successfully.
- Reloading restores saved corrections.

Download link generation and payload contents were automated; native OS download completion remains a manual check. The first run caught an inline-style CSP violation, corrected by moving the video size rule to style.css. The final run passed with the restrictive policy intact.
