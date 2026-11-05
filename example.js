window.SNIPPET_REVIEW_DATA = {
  "datasetId": "synthetic-v1",
  "sources": [
    {
      "id": "demo",
      "filename": "sample.webm",
      "videoPath": "sample.webm",
      "audioPath": "sample.webm",
      "videoDuration": 10,
      "wavDuration": 10
    }
  ],
  "references": [
    {
      "id": "R1",
      "text": "A synthetic demonstration.",
      "section": "Demo"
    }
  ],
  "segments": [
    {
      "id": "S1",
      "sourceId": "demo",
      "start": 1,
      "end": 3,
      "asrText": "Synthetic example 1; no spoken dialogue is supplied.",
      "suggestedReferenceIds": [
        "R1"
      ],
      "defaultOrder": 1,
      "words": [],
      "flags": [],
      "matchConfidence": "manual",
      "matchNote": "Example association only."
    },
    {
      "id": "S2",
      "sourceId": "demo",
      "start": 5,
      "end": 8,
      "asrText": "Synthetic example 2; no spoken dialogue is supplied.",
      "suggestedReferenceIds": [
        "R1"
      ],
      "defaultOrder": 2,
      "words": [],
      "flags": [],
      "matchConfidence": "manual",
      "matchNote": "Example association only."
    }
  ]
};
