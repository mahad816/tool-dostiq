# Extraction audit

The source contained an earlier reference-only alignment page and a later timed transcript review page. The earlier page used decoded WAV audio, manual IN/OUT marks, and CSV export without persistence. The later page supplied the reusable core, browser controller, HTML, and stylesheet adapted here. Its original data, transcript documents, audio manifest, model results, recordings, and editorial reports were excluded.

The original workflow decoded full-length mono 48 kHz PCM WAV derivatives with FFmpeg; transcription was performed externally. Neither operation is needed when supplying browser-compatible media and a hand-authored dataset. Project rendering, audio mixing, and dashboard scripts are unrelated and excluded.

Adaptations rename identifiers, replace all dataset content with synthetic data, generalize counts, and use a video element and media file picker. The inherited audio path and duration field names remain for compatibility. Original relevant core tests passed (7/7). Standalone core checks are separate. No browser playback has been automatically verified.

Only original application source and newly authored documentation/fixtures are included; no third-party code or assets were copied. MIT applies to this standalone distribution. No private project history is imported.

## Verification and publication status

The three synthetic core tests pass, as do JavaScript syntax checks. A real Chrome launch was attempted but denied by the execution environment before a page opened. A bundled FFmpeg binary lacks the test-pattern filter, so it cannot validate the README command here; that command requires a normal FFmpeg distribution with lavfi testsrc2, sine, VP9 and Opus enabled. Browser video loading, seeks, looping, downloads, and reload recovery remain unverified.

GitHub CLI reports invalid authentication and its API request cannot connect to GitHub in this environment. Public publication has not occurred. The filesystem also denies creation of the intended permanent sibling directory. The repository is therefore staged outside the source project in temporary storage. No original files or Git configuration were changed.
