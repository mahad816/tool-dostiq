# Extraction and public-content audit

## What was reused

The source project contained an earlier reference-only alignment page and a later timed transcript review page. The earlier page played decoded WAV audio, supported manual IN/OUT marks, and exported CSV without persistence. The later page supplied the reusable core, browser controller, HTML, and stylesheet adapted here.

The original data object, transcripts, audio manifest, speech-model output, recordings, and editorial reports were excluded. Rendering, audio-mixing, and dashboard code were unrelated and excluded. The standalone tool imports no original Git history.

## Adaptations

Application identifiers were renamed, every dataset record was replaced with synthetic content, fixed dataset counts were generalized, and the player and local picker now accept video. The inherited `audioPath` and `wavDuration` names remain documented compatibility fields. Editing playback bounds stops the current preview. Video sizing uses external CSS to comply with the page's restrictive content security policy.

The original preprocessing decoded full-length mono 48 kHz PCM WAV derivatives with FFmpeg; transcription happened externally. Neither step is required for this version: users supply browser-compatible media and a hand-authored dataset. No preprocessing scripts or speech-model dependencies are redistributed.

## Public content

Only application source, synthetic data, tests, and documentation are tracked. No recordings, private transcripts, internal reports, credentials, environment files, bundled dependencies, or third-party assets are included. The original application code and newly authored files are distributed under MIT. Browser and optional development tools remain separately installed software.

Tracked file contents and file sizes were inspected before publication. Secret-marker and private-path scans found no credentials or personal filesystem paths. The repository URL and account name in the README are intentional public links supplied by the owner. A filename-based ignore file is an extra guard, not a replacement for reviewing future commits.

## Verification

The original seven relevant core tests passed before extraction. The standalone suite uses only synthetic fixtures and contains seven tests. See TESTING.md for current browser coverage and manual checks. Original source files, Git history, and remote configuration were not modified.
