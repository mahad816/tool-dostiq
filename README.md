# Video Snippet Reviewer

Review source media one timestamped segment at a time, compare supplied transcript text with what you hear, and save editorial decisions. Created to make repeated boundary and wording checks easier without opening an editing timeline. Useful for interview editors, researchers, and anyone checking transcription drafts.

## Start on macOS, Windows, or Linux

Download this repository and open `index.html` in a modern browser. No install, build, Python, FFmpeg, account, or network connection is required. Choose local media files whose filenames match `example.js`, then select a segment and press **Play exact range**. Files are object URLs inside your browser and are not uploaded.

If your browser restricts file URLs, optionally install Python 3 and run `python3 -m http.server 8000 --bind 127.0.0.1` in this directory (Windows: `py -m http.server 8000 --bind 127.0.0.1`). Open http://127.0.0.1:8000 and stop the server with Ctrl+C. The terminal prints HTTP requests. This serves files in the directory, so use only the standalone directory.

## Synthetic example

No recording is bundled. To generate an optional ten-second test pattern with tone, install a standard FFmpeg distribution with lavfi, testsrc2, sine, VP9, and Opus support separately and run:

```sh
ffmpeg -f lavfi -i testsrc2=size=640x360:rate=30 -f lavfi -i sine=frequency=440:sample_rate=48000 -t 10 -c:v libvpx-vp9 -c:a libopus sample.webm
```

Expected output: `sample.webm`, ten seconds of moving test imagery and a tone. This contains no speech; the example transcript explicitly labels itself synthetic. Choose that file in the page. S1 plays seconds 1–3 and S2 plays seconds 5–8. Try handles, looping, and IN/OUT previews. Mark S1 Keep, check the listening box after reviewing it, and export full JSON. Reload and import the export to restore decisions. EDL JSON contains only eligible checked Keep rows.

## Your own media

1. Back up `example.js` and edit its data object in a text editor. It is executable JavaScript; use only trusted data files.
2. Give each dataset a new `datasetId` to isolate browser autosave. Keep sources, segments, and references arrays. At least one segment is required.
3. Each source needs a unique `id`, `filename`, `videoPath`, `audioPath`, `videoDuration`, and `wavDuration`. For direct video playback, set both paths to the same relative filename and both durations to the actual duration in seconds. The inherited audio field names also work for videos.
4. Each segment needs unique `id`, `sourceId`, numeric `start` and `end`, `asrText`, `defaultOrder` (positive integer), `suggestedReferenceIds`, `words`, `flags`, `matchConfidence`, and `matchNote`. Copy the example shape. Use empty arrays for missing words, flags, or associations. References have `id`, `text`, and `section`. Optional word estimates have `word`, `start`, `end`, and `probability`; flags have `kind` and `text`.
5. Reload the page, choose matching media filenames, and review. Duplicate filenames across sources are unsupported. There is no manifest upload UI or automatic transcription.
6. Select snippets from the left list; filter by source/status or search IDs, wording, and notes. Correct wording and notes, set Keep/Remove/Review, and apply boundary/order edits before navigating. Mark IN/OUT from the loaded player if useful.
7. Export full JSON or CSV frequently. EDL exports are selection lists, not backups or rendered movies.

## Actual behavior and architecture

`index.html` supplies controls, `style.css` the responsive layout, `example.js` the synthetic dataset, `app.js` browser state and media handling, and `core.js` validation, imports, exports, and selection rules. `core.test.cjs` exercises the portable core. No third-party runtime libraries, fonts, assets, or preprocessing scripts are required.

Playback waits for media metadata, seeks to elapsed source seconds, and uses a short timer plus media events to stop near OUT. Exact, padded, IN-edge, OUT-edge, and full-source modes are supported; padding is clamped to source duration. Loop and 0.1-second stepping are available. These controls are not frame-accurate editing.

Original transcript text and times remain read-only. Corrected text, boundaries, decisions, notes, reference associations, order, and explicit listening verification are separate state. Editing wording or boundaries clears verification. Reference text is separate editorial context, never proof of spoken wording. Word estimates and flags display only when supplied; the tool computes neither.

Browser localStorage saves edits under the dataset ID. Full JSON/CSV exports preserve every row and original evidence. Imports reject changed dataset identity, missing/duplicate rows, invalid times, or changed evidence. CSV imports begin a new local revision. Provisional EDL exports include only verified Keep rows, order them, and calculate cumulative output seconds. Overlapping kept ranges and duplicate kept orders block EDL export; claim flags are advisory. Nothing renders or modifies source files.

## Limitations and troubleshooting

- Codec support depends on the browser. A MOV container may contain unsupported video. Convert a copy to browser-compatible media externally if necessary; preserve timing and verify the result.
- If loading fails, select local files again and check exact filename matching. Relative paths resolve against this folder; file selections do not survive reloads.
- If bounds fail, check `0 <= start < end <= videoDuration`. Durations in the dataset must be measured correctly. The readiness check compares decoded duration with `wavDuration` within 0.1 seconds.
- Autosave depends on browser/profile/origin and available storage. File URL storage varies by browser. Exports are the portable backup; verify downloads actually completed.
- If old state conflicts, use a new dataset ID and reload, or import a matching backup. Export wanted edits first.
- Apply or cancel pending boundary edits before changing snippets. Search filters hide rows without removing them.
- No transcription engine, subtitle importer, video renderer, collaboration server, or automatic speech verification is included. Transcript creation is external and optional; use empty text if unavailable.
- Spreadsheet applications may interpret formula-like transcript cells. Review untrusted CSV as plain text before opening in spreadsheet software.

## Development and verification

With Node.js installed, run `node --test core.test.cjs`. No npm install is needed. Browser playback, seeking, looping, downloads, local file permissions, and reload recovery still require manual browser review; automated core tests do not establish those behaviors. Follow the synthetic example as the manual checklist.

## Future improvements

Validated JSON manifest loading, subtitle import, automated browser tests, and clearer media-duration diagnostics are potential improvements, not existing features.

MIT licensed. See CONTRIBUTING.md and AUDIT.md.

## Publishing your copy

This source is prepared for a separate public repository. From its directory, authenticate and confirm the account, then publish:

```sh
gh auth login --hostname github.com
gh api user --jq .login
gh repo create video-snippet-reviewer --public --source=. --remote=origin --push
gh repo view --json url,visibility
```

Only do this after completing the synthetic browser checklist and reviewing `git ls-files`. No public repository was created by the extraction environment because GitHub connectivity/authentication were unavailable.
