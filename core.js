/* Offline review data rules, shared by the page and Node's built-in tests. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.SnippetReview = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const FORMAT = 'snippet-asr-review';
  const clone = value => JSON.parse(JSON.stringify(value));
  const fail = text => { throw new Error(text); };
  const fields = ['segment_id', 'dataset_id', 'source_video', 'original_start', 'original_end',
    'original_asr_text', 'start', 'end', 'text', 'status', 'notes', 'reference_ids',
    'listener_verified', 'flags_acknowledged', 'order', 'updated_at'];

  function initial(data) {
    return { revision: 0, rows: data.segments.map(s => ({ id: s.id, start: s.start, end: s.end,
      text: s.asrText, status: 'Review', notes: '', referenceIds: [...s.suggestedReferenceIds],
      listenerVerified: false, flagsAcknowledged: false, order: s.defaultOrder, updatedAt: '' })) };
  }
  function segment(data, id) { return data.segments.find(s => s.id === id) || fail('Unknown segment: ' + id); }
  function source(data, id) { return data.sources.find(s => s.id === id) || fail('Unknown source: ' + id); }
  function validateRow(data, row) {
    const original = segment(data, row.id), src = source(data, original.sourceId);
    if (!Number.isFinite(row.start) || !Number.isFinite(row.end) || row.start < 0 || row.end <= row.start || row.end > src.videoDuration)
      fail(row.id + ': require 0 ≤ IN < OUT ≤ original video duration ' + src.videoDuration + 's.');
    if (!['Keep', 'Remove', 'Review'].includes(row.status)) fail(row.id + ': invalid status.');
    if (typeof row.text !== 'string' || typeof row.notes !== 'string' || typeof row.updatedAt !== 'string') fail(row.id + ': invalid text fields.');
    if (row.listenerVerified && !row.text.trim()) fail(row.id + ': verified wording cannot be empty.');
    if (typeof row.listenerVerified !== 'boolean' || typeof row.flagsAcknowledged !== 'boolean') fail(row.id + ': verification must be explicitly true/false.');
    if (!Number.isSafeInteger(row.order) || row.order < 1) fail(row.id + ': order must be a positive integer.');
    if (!Array.isArray(row.referenceIds) || new Set(row.referenceIds).size !== row.referenceIds.length ||
      row.referenceIds.some(id => !data.references.some(r => r.id === id))) fail(row.id + ': unknown/duplicate reference ID.');
    return row;
  }
  function validateState(data, state) {
    if (!state || !Array.isArray(state.rows) || state.rows.length !== data.segments.length) fail('Import must contain all ASR segments; nothing can be silently dropped.');
    const ids = state.rows.map(row => row.id);
    if (new Set(ids).size !== ids.length) fail('Duplicate segment IDs.');
    for (const row of state.rows) validateRow(data, row);
    for (const original of data.segments) if (!ids.includes(original.id)) fail('Missing segment ' + original.id);
    if (!Number.isSafeInteger(state.revision) || state.revision < 0) fail('Invalid review revision.');
    return state;
  }
  function patch(data, state, id, changes) {
    const next = clone(state), row = next.rows.find(r => r.id === id);
    if (!row) fail('Unknown segment ' + id);
    const allowed = ['start', 'end', 'text', 'status', 'notes', 'referenceIds', 'listenerVerified', 'flagsAcknowledged', 'order'];
    if (Object.keys(changes).some(k => !allowed.includes(k))) fail('Source identities/original ASR cannot be changed.');
    const speechChanged = ['start', 'end', 'text'].some(k => k in changes && changes[k] !== row[k]);
    Object.assign(row, changes);
    if (speechChanged) { row.listenerVerified = false; row.flagsAcknowledged = false; }
    if (JSON.stringify(state.rows.find(r => r.id === id)) === JSON.stringify(row)) return state;
    row.updatedAt = new Date().toISOString();
    validateRow(data, row);
    next.revision++;
    return next;
  }
  function records(data, state) {
    validateState(data, state);
    return data.segments.map(s => {
      const r = state.rows.find(r => r.id === s.id);
      return { segment_id: s.id, dataset_id: data.datasetId, source_video: source(data, s.sourceId).videoPath,
        original_start: s.start, original_end: s.end, original_asr_text: s.asrText,
        start: r.start, end: r.end, text: r.text, status: r.status, notes: r.notes,
        reference_ids: r.referenceIds.join(';'), listener_verified: r.listenerVerified,
        flags_acknowledged: r.flagsAcknowledged, order: r.order, updated_at: r.updatedAt };
    });
  }
  function toJSON(data, state) {
    return JSON.stringify({ format: FORMAT, version: 1, datasetId: data.datasetId, revision: state.revision,
      exportedAt: new Date().toISOString(), references: clone(data.references), records: records(data, state) }, null, 2);
  }
  function csv(rows, columns) {
    const q = value => '"' + String(value ?? '').replace(/"/g, '""') + '"';
    return '\uFEFF' + [columns.map(q).join(','), ...rows.map(row => columns.map(k => q(row[k])).join(','))].join('\r\n');
  }
  function toCSV(data, state) { return csv(records(data, state), fields); }
  function parseCSV(text) {
    text = text.replace(/^\uFEFF/, '');
    const rows = []; let row = [], field = '', quoted = false, closed = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (quoted) {
        if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
        else if (c === '"') { quoted = false; closed = true; }
        else field += c;
      } else if (c === '"' && !field && !closed) quoted = true;
      else if (c === ',') { row.push(field); field = ''; closed = false; }
      else if (c === '\n' || c === '\r') {
        if (c === '\r' && text[i + 1] === '\n') i++;
        row.push(field); if (row.some(v => v !== '')) rows.push(row); row = []; field = ''; closed = false;
      } else { if (closed || c === '"') fail('Malformed CSV quoting.'); field += c; }
    }
    if (quoted) fail('Unclosed CSV quote.');
    if (field || closed || row.length) { row.push(field); rows.push(row); }
    if (!rows.length) fail('Empty CSV.');
    const header = rows.shift();
    if (new Set(header).size !== header.length || fields.some(f => !header.includes(f))) fail('Not a full review CSV. EDL-only files cannot restore all records.');
    return rows.map(values => {
      if (values.length !== header.length) fail('CSV column count mismatch.');
      return Object.fromEntries(header.map((key, i) => [key, values[i]]));
    });
  }
  function decodeRecords(data, raw, revision) {
    if (!Array.isArray(raw) || raw.length !== data.segments.length) fail('A review must include all segments.');
    function bool(value) { if (value === true || value === 'true') return true; if (value === false || value === 'false') return false; fail('Invalid boolean in imported review.'); }
    function number(value) { if (value === '' || value === null || value === undefined || typeof value === 'boolean') fail('Missing numeric value.'); return Number(value); }
    const rows = raw.map(r => {
      const s = segment(data, r.segment_id);
      if (r.dataset_id !== data.datasetId || r.source_video !== source(data, s.sourceId).videoPath ||
        number(r.original_start) !== s.start || number(r.original_end) !== s.end || r.original_asr_text !== s.asrText)
        fail(s.id + ': original evidence/dataset identity differs. Only corrected fields can be edited.');
      if (typeof r.reference_ids !== 'string') fail('Invalid reference associations.');
      return { id: s.id, start: number(r.start), end: number(r.end), text: r.text, status: r.status, notes: r.notes,
        referenceIds: r.reference_ids ? r.reference_ids.split(';') : [], listenerVerified: bool(r.listener_verified),
        flagsAcknowledged: bool(r.flags_acknowledged), order: number(r.order), updatedAt: r.updated_at };
    });
    return validateState(data, { revision, rows });
  }
  function fromJSON(data, text) {
    const raw = JSON.parse(text);
    if (raw.format !== FORMAT || raw.version !== 1 || raw.datasetId !== data.datasetId) fail('Wrong review format/version/dataset.');
    if (JSON.stringify(raw.references) !== JSON.stringify(data.references)) fail('Presenter references must remain unchanged and separate.');
    return decodeRecords(data, raw.records, raw.revision);
  }
  function fromCSV(data, text) { return decodeRecords(data, parseCSV(text), 0); }
  function playbackBounds(data, row, mode, pad = 0.35) {
    validateRow(data, row);
    if (!Number.isFinite(pad) || pad < 0 || pad > 2) fail('Playback handles must be 0–2 seconds.');
    const duration = source(data, segment(data, row.id).sourceId).videoDuration;
    let start = row.start, end = row.end;
    if (mode === 'handles') { start -= pad; end += pad; }
    else if (mode === 'in') { start -= pad; end = row.start + Math.max(pad, 0.1); }
    else if (mode === 'out') { start = row.end - Math.max(pad, 0.1); end += pad; }
    else if (mode === 'full') { start = 0; end = duration; }
    else if (mode !== 'exact') fail('Unknown playback mode.');
    return { start: Math.max(0, start), end: Math.min(duration, end) };
  }
  function buildEDL(data, state) {
    validateState(data, state);
    const pending = [], removals = [], kept = [], errors = [], warnings = [];
    for (const row of state.rows) {
      const s = segment(data, row.id), claim = s.flags.some(f => f.kind === 'claim');
      if (!row.listenerVerified || row.status === 'Review') { pending.push(row.id); continue; }
      if (row.status === 'Remove') { removals.push(row.id); continue; }
      if (claim && !row.flagsAcknowledged) warnings.push(row.id + ': a kept segment has a claim flag; consider its accuracy. Acknowledgement and notes are optional.');
      kept.push(row);
    }
    kept.sort((a, b) => a.order - b.order);
    for (let i = 0; i < kept.length; i++) {
      if (i && kept[i - 1].order === kept[i].order) errors.push('Duplicate kept order: ' + kept[i].order);
      const a = segment(data, kept[i].id);
      for (let j = 0; j < i; j++) if (segment(data, kept[j].id).sourceId === a.sourceId &&
        Math.max(kept[i].start, kept[j].start) < Math.min(kept[i].end, kept[j].end) - 0.000001)
        errors.push('Kept source ranges overlap: ' + kept[j].id + ' / ' + kept[i].id);
    }
    let time = 0;
    const cuts = kept.map((row, i) => {
      const start = time; time += row.end - row.start;
      return { assembly_order: i + 1, segment_id: row.id, source_video: source(data, segment(data, row.id).sourceId).videoPath,
        source_in_seconds: row.start, source_out_seconds: row.end, spoken_text_listener_reviewed: row.text,
        output_in_seconds: +start.toFixed(6), output_out_seconds: +time.toFixed(6),
        notes: row.notes, reference_ids: row.referenceIds.join(';'), listener_verified: true };
    });
    for (const reference of data.references) {
      const suggested = data.segments.filter(s => s.suggestedReferenceIds.includes(reference.id));
      const included = suggested.filter(s => kept.some(row => row.id === s.id));
      if (suggested.length > 1 && included.length && included.length < suggested.length)
        warnings.push(reference.id + ': only part of its original ASR grouping is kept; confirm a complete thought or adjust associations/bounds.');
    }
    return { format: 'snippet-provisional-acut-edl', datasetId: data.datasetId, reviewRevision: state.revision,
      provisional: true, speechRate: 1, durationSeconds: +time.toFixed(6), cuts, reviewedRemovalIds: removals,
      pendingIds: pending, errors, warnings, note: 'Reviewed Keep segments only. No video rendered. Full review exports retain all original segments.' };
  }
  const edlFields = ['assembly_order', 'segment_id', 'source_video', 'source_in_seconds', 'source_out_seconds',
    'spoken_text_listener_reviewed', 'output_in_seconds', 'output_out_seconds', 'notes', 'reference_ids', 'listener_verified'];
  function edlCSV(edl) { if (edl.errors.length) fail(edl.errors.join('\n')); return csv(edl.cuts, edlFields); }
  return { initial, patch, validateRow, validateState, segment, source, records, toJSON, toCSV,
    fromJSON, fromCSV, parseCSV, buildEDL, edlCSV, playbackBounds, clone };
});
