# Video Snippet Reviewer

A local browser tool for checking video or audio segments: their timestamps, their wording, and a Keep/Remove decision. See `README.md`.

- Owner type: own (personal project). Contract limits: none known.
- Data: local media and transcripts, possibly private. May go to AI or tracing services: no. Tests and demos use made-up media and text only.
- Must never happen:
  - original transcript text or times change
  - saved reviews or backups are lost or silently stop loading
  - media or transcripts leave the user's machine
  - the Content Security Policy in `index.html` or the edit-list safety rules get weaker
  - a feature is removed without asking the owner
- Not in scope: automatic transcription, video rendering, accounts, hosting, AI features.

## Stack
Plain HTML, CSS and JavaScript. No dependencies and no build step (see `CONTRIBUTING.md`). Change this only after showing a real need. Node.js is used only for tests.

## Structure
See "Project structure" in `README.md`. Rules go in `core.js` (testable in Node); screen, media and browser storage code goes in `app.js`. Dataset fields: `docs/DATASET.md`. Progress: `docs/STATUS.md`.

## Commands
- Test: `node --test core.test.cjs`
- Syntax check: `node --check app.js`, `node --check core.js`, `node --check example.js`
- Serve on this machine only: `python3 -m http.server 8765 --bind 127.0.0.1 --directory .`

## Review rules
See `CODING_STANDARDS.md` and `CONTRIBUTING.md`. Browser checklist: `TESTING.md`.
