# Configure your own review

Edit `example.js`, save, and reload the page. It assigns a plain object to `window.SNIPPET_REVIEW_DATA`; it is not a JSON import file. Keep valid JavaScript syntax. Use unique IDs and a new dataset ID whenever you replace the original evidence. Review exports are tied to that evidence and will not import into a different dataset.

## Worked example

Suppose `interview.mp4` is 65.2 seconds long and you want to check seconds 12.5 through 19.8. Replace the example with:

```js
window.SNIPPET_REVIEW_DATA = {
  datasetId: 'interview-demo-v1',
  sources: [{
    id: 'camera1',
    filename: 'interview.mp4',
    videoPath: 'interview.mp4',
    audioPath: 'interview.mp4',
    videoDuration: 65.2,
    wavDuration: 65.2
  }],
  references: [{id: 'R1', text: 'The intended introduction.', section: 'Opening'}],
  segments: [{
    id: 'S1', sourceId: 'camera1', start: 12.5, end: 19.8,
    asrText: 'Replace this with supplied transcript text.',
    defaultOrder: 1, suggestedReferenceIds: ['R1'],
    words: [], flags: [], matchConfidence: 'manual',
    matchNote: 'A manually chosen candidate; check against the recording.'
  }]
};
```

Choose `interview.mp4` in the local picker. Press Play exact range. The player should seek to 12.5 seconds and pause near 19.8. Correct the transcript, apply any new boundaries, choose Keep, listen and check verification, then export a full JSON backup.

## Field rules

| Field | Meaning |
| --- | --- |
| datasetId | Nonempty identifier used for local storage and import identity |
| sources | One or more source objects with distinct IDs and filenames |
| filename | Human-readable media filename |
| videoPath | Relative source identity included in exports |
| audioPath | Relative playback URL and basename used to match picked files; also accepts video |
| videoDuration | Source-picture duration in seconds; bounds cannot exceed it |
| wavDuration | Expected decoded playback duration; readiness comparison uses 0.1-second tolerance |
| references | Separate reference objects; may be an empty array |
| segments | Nonempty array of snippet objects |
| sourceId | Existing source ID for that snippet |
| start / end | Numeric elapsed seconds with `0 <= start < end <= videoDuration` |
| asrText | Supplied original wording, read-only in the UI; no recognition is run |
| defaultOrder | Positive integer controlling initial editorial order |
| suggestedReferenceIds | Array of existing reference IDs, or `[]` |
| words | `[]`, or objects with word, start, end and probability numbers for display |
| flags | `[]`, or objects with kind and text; kind `claim` enables advisory claim handling |
| matchConfidence / matchNote | Supplied display text; never automatically calculated |

Avoid semicolons in reference IDs because CSV associations use semicolons as separators. Do not reuse the same media basename for different sources. Supply actual durations from a player or media inspector; they are not inferred into the dataset. An optional command is `ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 interview.mp4`.

## No transcript available

Use `asrText: ''`, empty word estimates, and no references. You can play and mark the interval, then enter the words you heard in Corrected transcript. The current verification rule requires nonempty corrected text before checking the listening box. This means silent footage cannot be marked verified with an empty transcript; describe it explicitly if it belongs in a verified edit list.

## Backup formats

Full review JSON includes format, version, dataset ID, revision, export timestamp, references, and all records. CSV contains one record per segment, with original identity and editable fields. Imports require every segment. Keep the original dataset alongside exported reviews: a review export does not contain all the configuration needed to create a new dataset. Exported source paths are references, not embedded recordings.
