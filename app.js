(function () {
  'use strict';
  const C = window.SnippetReview, data = window.SNIPPET_REVIEW_DATA;
  const $ = id => document.getElementById(id);
  const storageKey = 'snippet-timed-review-v1-' + data.datasetId;
  let state = C.initial(data), lastExportedRevision = -1, storageOK = true, draftDirty = false;
  let selected = [...data.segments].sort((a, b) => a.defaultOrder - b.defaultOrder)[0].id;
  const audioOverrides = new Map(), audioResults = new Map();
  const player = $('player');
  let loadedSourceId = null, generation = 0, playback = null, stopTimer = null;
  const current = () => state.rows.find(r => r.id === selected);
  const original = () => C.segment(data, selected);
  const el = (tag, text, parent, className) => {
    const node = document.createElement(tag); if (text !== undefined) node.textContent = text;
    if (className) node.className = className; if (parent) parent.append(node); return node;
  };
  function tell(text, error = false) { $('message').textContent = text; $('message').classList.toggle('invalid', error); }
  function persist() {
    try { localStorage.setItem(storageKey, JSON.stringify({ review: C.toJSON(data, state), lastExportedRevision })); }
    catch (_) { storageOK = false; }
  }
  try {
    const stored = localStorage.getItem(storageKey);
    if (stored) { const entry = JSON.parse(stored); state = C.fromJSON(data, entry.review); lastExportedRevision = Number.isSafeInteger(entry.lastExportedRevision) ? entry.lastExportedRevision : -1; }
  } catch (error) { storageOK = false; tell('Local recovery unavailable or invalid: ' + error.message + '. Import an exported review if needed.', true); }
  function backupBanner() {
    const dirty = draftDirty || state.revision > 0 && state.revision > lastExportedRevision;
    $('backup-warning').classList.toggle('exported', !dirty);
    $('backup-warning').textContent = draftDirty ? 'Unapplied boundary/order fields — apply or cancel before changing segment or exporting.' :
      state.revision === 0 && lastExportedRevision < 0 ? 'No edits yet: all segments start as Review. ' + (storageOK ? 'Changes autosave in this browser; export a full review for portable backup.' : 'Browser storage is unavailable; export changes before closing.') :
      dirty ? 'Current review has not been exported. ' + (storageOK ? 'Autosaved in this browser only; export JSON/CSV for a portable backup.' : 'Browser storage unavailable — export now to avoid losing edits.') :
        'Current revision was included in the last full-review export request. Confirm the file reached Downloads. ' + (storageOK ? 'Local browser copy also saved.' : 'Local browser storage is unavailable.');
  }
  function change(changes) {
    try {
      const next = C.patch(data, state, selected, changes);
      if (next !== state && ['start', 'end'].some(key => key in changes)) stop();
      state = next; persist(); refreshSecondary();
      $('verified').checked = current().listenerVerified; $('claim-check').checked = current().flagsAcknowledged;
      return true;
    } catch (error) { tell(error.message, true); return false; }
  }
  function requireApplied() { if (draftDirty) { tell('Apply or cancel boundary/order fields first.', true); return false; } return true; }
  function clearTimer() { if (stopTimer !== null) clearTimeout(stopTimer); stopTimer = null; }
  function stop() { generation++; clearTimer(); playback = null; player.pause(); }
  function select(id) {
    if (!requireApplied()) return;
    stop(); selected = id; renderEditor(); refreshSecondary();
  }
  function srcURL(src) { return audioOverrides.get(src.id) || src.audioPath; }
  function loadSource(src, ticket) {
    if (loadedSourceId === src.id && player.readyState >= 1) return Promise.resolve();
    loadedSourceId = null;
    return new Promise((resolve, reject) => {
      const cleanup = () => { clearTimeout(timer); player.removeEventListener('loadedmetadata', ready); player.removeEventListener('error', error); };
      const ready = () => { cleanup(); if (ticket !== generation) return resolve(); loadedSourceId = src.id; resolve(); };
      const error = () => { cleanup(); reject(new Error('Cannot load ' + src.filename + '. Use the local media picker or open the media in VLC.')); };
      const timer = setTimeout(() => { cleanup(); reject(new Error('Media load timed out for ' + src.filename)); }, 12000);
      player.addEventListener('loadedmetadata', ready); player.addEventListener('error', error);
      player.src = srcURL(src); player.load();
    });
  }
  function armStop() {
    clearTimer();
    if (!playback || player.paused) return;
    const remaining = playback.end - player.currentTime;
    if (remaining <= 0.005) {
      if ($('loop').checked) { player.currentTime = playback.start; player.play().then(armStop).catch(error => tell(error.message, true)); }
      else player.pause();
      return;
    }
    stopTimer = setTimeout(armStop, Math.max(5, Math.min(40, remaining * 1000)));
  }
  async function play(mode) {
    if (!requireApplied()) return;
    try {
      const bounds = C.playbackBounds(data, current(), mode, Number($('padding').value));
      stop(); const ticket = generation, src = C.source(data, original().sourceId);
      await loadSource(src, ticket); if (ticket !== generation) return;
      playback = { ...bounds, sourceId: src.id };
      player.currentTime = bounds.start;
      $('playing-label').textContent = src.filename + ' · ' + bounds.start.toFixed(3) + '–' + bounds.end.toFixed(3) + 's · ' + mode;
      await player.play(); if (ticket !== generation) { player.pause(); return; } armStop();
    } catch (error) { tell(error.message, true); }
  }
  player.addEventListener('playing', armStop); player.addEventListener('seeked', armStop); player.addEventListener('ratechange', armStop);
  player.addEventListener('pause', clearTimer); player.addEventListener('ended', clearTimer);
  player.addEventListener('timeupdate', () => { $('clock').textContent = player.currentTime.toFixed(3) + 's'; if (playback && player.currentTime >= playback.end) armStop(); });
  function renderList() {
    const search = $('search').value.toLocaleLowerCase(), sourceFilter = $('source-filter').value, statusFilter = $('status-filter').value;
    const list = [...data.segments].sort((a, b) => currentRow(a.id).order - currentRow(b.id).order || a.defaultOrder - b.defaultOrder);
    $('segments').replaceChildren(); let shown = 0;
    for (const s of list) {
      const row = currentRow(s.id), src = C.source(data, s.sourceId);
      if (sourceFilter !== 'all' && sourceFilter !== s.sourceId || statusFilter !== 'all' && statusFilter !== row.status ||
        search && ![s.id, src.filename, s.asrText, row.text, row.notes].join(' ').toLocaleLowerCase().includes(search)) continue;
      shown++;
      const b = el('button', undefined, $('segments'), 'segment-button' + (s.id === selected ? ' selected' : ''));
      b.type = 'button'; b.setAttribute('aria-current', s.id === selected ? 'true' : 'false'); b.onclick = () => select(s.id);
      el('strong', s.id + ' ', b); el('span', row.status, b, 'badge ' + row.status);
      el('small', src.filename, b); const speech = el('span', row.text, b, 'excerpt'); speech.dir = 'auto';
      el('small', row.start.toFixed(2) + '–' + row.end.toFixed(2) + 's · ' + (row.listenerVerified ? 'listener checked' : 'not listener verified') + (s.flags.length ? ' · flagged' : ''), b);
    }
    $('visible-count').textContent = shown + ' of ' + data.segments.length + ' segments visible' + (shown < data.segments.length ? ' · ' + (data.segments.length - shown) + ' filtered, not removed' : '');
  }
  function currentRow(id) { return state.rows.find(r => r.id === id); }
  function renderReferences() {
    $('references').replaceChildren(); let withoutSuggestion = 0;
    for (const ref of data.references) {
      const related = data.segments.filter(s => currentRow(s.id).referenceIds.includes(ref.id));
      if (!related.length) withoutSuggestion++;
      const box = el('div', undefined, $('references'), 'reference-item'); el('strong', ref.id, box); el('p', ref.text, box);
      el('small', ref.section + ' · ' + (related.length ? 'Suggested associations:' : 'No current candidate — check for a missing or unrecognized sentence.'), box);
      const links = el('div', undefined, box, 'reference-links');
      for (const s of related) { const b = el('button', s.id, links); b.onclick = () => select(s.id); }
    }
    $('reference-coverage').textContent = (data.references.length - withoutSuggestion) + '/' + data.references.length + ' have suggested associations; ' + withoutSuggestion + ' unmatched. None automatically verified.';
  }
  function renderEDL() {
    const edl = C.buildEDL(data, state), counts = { Keep: 0, Remove: 0, Review: 0 };
    state.rows.forEach(r => counts[r.status]++);
    $('counts').textContent = counts.Keep + ' Keep · ' + counts.Remove + ' Remove · ' + counts.Review + ' Review';
    $('edl-summary').textContent = edl.cuts.length + ' eligible reviewed cuts · ' + edl.durationSeconds.toFixed(2) + 's · ' + edl.pendingIds.length + ' pending. No A-cut rendered.';
    $('edl-warnings').replaceChildren();
    for (const warning of [...edl.errors, ...edl.warnings]) el('li', warning, $('edl-warnings'));
    $('export-edl-json').disabled = !!edl.errors.length; $('export-edl-csv').disabled = !!edl.errors.length;
    $('review-state').textContent = current().status + (current().listenerVerified ? ' · listener checked' : ' · unverified');
    $('review-state').className = 'badge ' + current().status;
  }
  function refreshSecondary() { renderList(); renderEDL(); renderReferences(); backupBanner(); }
  function renderEditor() {
    const s = original(), row = current(), src = C.source(data, s.sourceId);
    $('segment-label').textContent = s.id + ' / segment'; $('source-name').textContent = src.filename;
    $('source-info').textContent = src.videoPath + ' · original picture ' + src.videoDuration.toFixed(6) + 's';
    $('original-range').textContent = 'Original interval ' + s.start.toFixed(2) + '–' + s.end.toFixed(2) + 's · source and original text are immutable';
    $('asr-text').textContent = s.asrText; $('word-times').replaceChildren();
    for (const w of s.words) el('span', w.word + ' [' + w.start.toFixed(2) + '–' + w.end.toFixed(2) + '; p=' + w.probability.toFixed(2) + ']', $('word-times'));
    $('flags').replaceChildren();
    for (const flag of s.flags) { const box = el('div', undefined, $('flags'), 'flag ' + flag.kind); el('strong', flag.kind, box); el('span', flag.text, box); }
    $('text').value = row.text; $('notes').value = row.notes; $('status').value = row.status;
    $('verified').checked = row.listenerVerified; $('claim-check').checked = row.flagsAcknowledged;
    $('claim-check-label').hidden = !s.flags.some(f => f.kind === 'claim');
    $('start').value = row.start; $('end').value = row.end; $('order').value = row.order;
    $('start').max = $('end').max = String(src.videoDuration); $('bounds-message').textContent = '';
    $('match-confidence').textContent = s.matchConfidence + ' · suggested only'; $('match-note').textContent = s.matchNote;
    $('associations').replaceChildren();
    const sorted = [...data.references].sort((a, b) => Number(row.referenceIds.includes(b.id)) - Number(row.referenceIds.includes(a.id)) || a.id.localeCompare(b.id));
    for (const ref of sorted) {
      const label = el('label', undefined, $('associations')), check = el('input', undefined, label);
      check.type = 'checkbox'; check.checked = row.referenceIds.includes(ref.id); el('span', ref.id + ' · ' + ref.text, label);
      check.onchange = () => {
        const ids = new Set(current().referenceIds); if (check.checked) ids.add(ref.id); else ids.delete(ref.id);
        change({ referenceIds: [...ids].sort() });
      };
    }
  }
  function boundsDraft() { draftDirty = true; $('bounds-message').textContent = 'Not applied yet'; backupBanner(); }
  function applyBounds() {
    if ([$('start'), $('end'), $('order')].some(x => x.value.trim() === '')) { tell('IN, OUT and order cannot be blank.', true); return; }
    if (change({ start: Number($('start').value), end: Number($('end').value), order: Number($('order').value) })) {
      draftDirty = false; $('bounds-message').textContent = 'Applied'; backupBanner();
    }
  }
  function useTime(field) {
    if (loadedSourceId !== original().sourceId || player.readyState < 1) { tell('Play this source before marking its elapsed time.', true); return; }
    $(field).value = player.currentTime.toFixed(3); boundsDraft(); applyBounds();
  }
  function download(text, name, type) {
    const url = URL.createObjectURL(new Blob([text], { type })); const link = document.createElement('a');
    link.href = url; link.download = name; document.body.append(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
  function fullExport(kind) {
    if (!requireApplied()) return;
    try {
      const text = kind === 'json' ? C.toJSON(data, state) : C.toCSV(data, state);
      download(text, 'snippet-full-review-r' + state.revision + '.' + kind, kind === 'json' ? 'application/json;charset=utf-8' : 'text/csv;charset=utf-8');
      lastExportedRevision = state.revision; persist(); backupBanner(); tell('Full review export requested: all segments. Confirm the downloaded file before closing.');
    } catch (error) { tell(error.message, true); }
  }
  function edlExport(kind) {
    if (!requireApplied()) return;
    try {
      const edl = C.buildEDL(data, state); if (edl.errors.length) throw new Error(edl.errors.join('\n'));
      download(kind === 'json' ? JSON.stringify(edl, null, 2) : C.edlCSV(edl), 'snippet-provisional-edl-r' + state.revision + '.' + kind, kind === 'json' ? 'application/json' : 'text/csv;charset=utf-8');
      tell('Provisional EDL export: ' + edl.cuts.length + ' reviewed Keep entries. ' + edl.pendingIds.length + ' pending. This does not export/back up the full review.');
    } catch (error) { tell(error.message, true); }
  }
  async function importReview(file) {
    if (!file || !requireApplied()) return;
    try {
      const text = await file.text(), next = /\.csv$/i.test(file.name) ? C.fromCSV(data, text) : C.fromJSON(data, text);
      if (state.revision > 0 && state.revision > lastExportedRevision && !confirm('Replace current local review? Export any wanted changes first.')) return;
      stop(); next.revision = Math.max(state.revision + 1, next.revision); state = next; lastExportedRevision = -1;
      persist(); renderEditor(); refreshSecondary(); tell('Imported all segments. Existing listener flags preserved from your file; no new verification inferred. Export this revision for backup.');
    } catch (error) { tell('Import rejected; current review retained: ' + error.message, true); }
    finally { $('import').value = ''; }
  }
  function showAudioResults() {
    $('audio-results').replaceChildren();
    for (const src of data.sources) {
      const result = audioResults.get(src.id);
      el('li', src.filename + ' — ' + (result ? result.message : 'not yet checked'), $('audio-results'), result ? result.ok ? 'ok' : 'error' : '');
    }
  }
  function checkOneAudio(src) {
    return new Promise(resolve => {
      const audio = document.createElement("video"); audio.preload = 'auto'; let finished = false;
      const done = result => {
        if (finished) return; finished = true; clearTimeout(timer); audio.pause(); audio.removeAttribute('src'); audio.load();
        audioResults.set(src.id, result); showAudioResults(); resolve(result);
      };
      const timer = setTimeout(() => done({ ok: false, message: 'load timeout — try local media picker' }), 12000);
      audio.addEventListener('loadeddata', () => done(Number.isFinite(audio.duration) && Math.abs(audio.duration - src.wavDuration) < 0.1 ?
        { ok: true, message: 'loaded/decoded · ' + audio.duration.toFixed(3) + 's' } : { ok: false, message: 'unexpected decoded duration' }));
      audio.addEventListener('error', () => done({ ok: false, message: 'load error — choose local media or use VLC' }));
      audio.src = srcURL(src); audio.load();
    });
  }
  async function checkAudio() {
    $('check-audio').disabled = true;
    try { const results = await Promise.all(data.sources.map(checkOneAudio)); tell(results.filter(r => r.ok).length + '/' + data.sources.length + ' media files loaded for browser playback. This is not a listening verification.'); return results; }
    finally { $('check-audio').disabled = false; }
  }
  for (const src of data.sources) $('source-filter').append(new Option(src.filename, src.id));
  for (const id of ['source-filter', 'status-filter']) $(id).onchange = renderList;
  $('search').oninput = renderList;
  document.querySelectorAll('[data-play]').forEach(button => button.onclick = () => play(button.dataset.play));
  for (const id of ['start', 'end', 'order']) $(id).oninput = boundsDraft;
  $('apply-bounds').onclick = applyBounds;
  $('cancel-bounds').onclick = () => { draftDirty = false; renderEditor(); backupBanner(); };
  $('mark-in').onclick = () => useTime('start'); $('mark-out').onclick = () => useTime('end');
  $('text').oninput = () => change({ text: $('text').value }); $('notes').oninput = () => change({ notes: $('notes').value });
  $('status').onchange = () => change({ status: $('status').value }); $('verified').onchange = () => { if (!change({ listenerVerified: $('verified').checked })) $('verified').checked = current().listenerVerified; };
  $('claim-check').onchange = () => change({ flagsAcknowledged: $('claim-check').checked });
  $('export-json').onclick = () => fullExport('json'); $('export-csv').onclick = () => fullExport('csv');
  $('export-edl-json').onclick = () => edlExport('json'); $('export-edl-csv').onclick = () => edlExport('csv');
  $('import').onchange = () => importReview($('import').files[0]);
  $('pause').onclick = () => player.pause();
  $('step-back').onclick = () => { player.pause(); if (player.readyState >= 1) player.currentTime = Math.max(0, player.currentTime - 0.1); };
  $('step-forward').onclick = () => { player.pause(); if (player.readyState >= 1 && loadedSourceId) player.currentTime = Math.min(C.source(data, loadedSourceId).videoDuration, player.currentTime + 0.1); };
  $('check-audio').onclick = checkAudio;
  $('wav-files').onchange = () => {
    stop(); player.removeAttribute('src'); player.load(); loadedSourceId = null; const matched = new Set();
    for (const file of $('wav-files').files) {
      const src = data.sources.find(src => src.audioPath.split('/').pop() === file.name); if (!src) continue;
      if (audioOverrides.has(src.id)) URL.revokeObjectURL(audioOverrides.get(src.id));
      audioOverrides.set(src.id, URL.createObjectURL(file)); audioResults.delete(src.id); matched.add(src.id);
    }
    showAudioResults(); tell(matched.size + '/' + data.sources.length + ' unique supplied media filenames matched. These local files are not uploaded.');
  };
  window.addEventListener('beforeunload', event => { if (draftDirty || state.revision > 0 && state.revision > lastExportedRevision) { event.preventDefault(); event.returnValue = ''; } });
  renderEditor(); refreshSecondary(); showAudioResults();
  // Explicit offline QA mode for a local browser; it never checks listener boxes.
  if (new URLSearchParams(location.search).get('qa') === '1') {
    checkAudio().then(results => {
      const outcome = { audioLoaded: results.filter(r => r.ok).length, sources: data.sources.length, segments: data.segments.length,
        references: data.references.length, allBoundsValid: state.rows.every(row => { C.validateRow(data, row); return true; }),
        listenerVerifiedInitially: state.rows.filter(row => row.listenerVerified).length };
      $('qa-results').hidden = false; $('qa-results').textContent = JSON.stringify(outcome, null, 2);
      document.documentElement.dataset.qaDone = 'true';
    });
  }
})();
