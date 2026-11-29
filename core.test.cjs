const {test}=require('node:test');
const a=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const C=require('./core.js');
const context={window:{}};vm.runInNewContext(fs.readFileSync(__dirname+'/example.js','utf8'),context);
const data=JSON.parse(JSON.stringify(context.window.SNIPPET_REVIEW_DATA));
test('synthetic dataset roundtrips JSON and CSV',()=>{const s=C.initial(data);a.deepEqual(C.fromJSON(data,C.toJSON(data,s)),s);a.deepEqual(C.fromCSV(data,C.toCSV(data,s)),s)});
test('bounds and verification',()=>{let s=C.initial(data);a.throws(()=>C.patch(data,s,'S1',{end:11}));s=C.patch(data,s,'S1',{listenerVerified:true,status:'Keep'});a.equal(C.buildEDL(data,s).cuts.length,1);s=C.patch(data,s,'S1',{start:1.1});a.equal(s.rows[0].listenerVerified,false);a.deepEqual(C.playbackBounds(data,s.rows[0],'handles',2),{start:0,end:5})});
test('reject missing import rows',()=>{const r=JSON.parse(C.toJSON(data,C.initial(data)));r.records.pop();a.throws(()=>C.fromJSON(data,JSON.stringify(r)))});

test('imports preserve Unicode, quotes, commas and multiline notes', () => {
  const state = C.patch(data, C.initial(data), 'S1', {
    text: 'Hello, "world" — مرحبا', notes: 'First line\nSecond line'
  });
  for (const restored of [C.fromJSON(data, C.toJSON(data, state)), C.fromCSV(data, C.toCSV(data, state))]) {
    a.equal(restored.rows[0].text, state.rows[0].text);
    a.equal(restored.rows[0].notes, state.rows[0].notes);
  }
});

test('imports reject changed evidence and duplicated records', () => {
  const original = C.toJSON(data, C.initial(data));
  const changed = JSON.parse(original);
  changed.records[0].original_asr_text = 'Different original';
  a.throws(() => C.fromJSON(data, JSON.stringify(changed)));
  const duplicate = JSON.parse(original);
  duplicate.records[1] = duplicate.records[0];
  a.throws(() => C.fromJSON(data, JSON.stringify(duplicate)));
});

test('overlaps and duplicate orders block EDL CSV export', () => {
  let state = C.initial(data);
  state = C.patch(data, state, 'S1', {status: 'Keep', listenerVerified: true});
  state = C.patch(data, state, 'S2', {start: 2, order: 1, status: 'Keep'});
  state = C.patch(data, state, 'S2', {listenerVerified: true});
  const edl = C.buildEDL(data, state);
  a.ok(edl.errors.some(error => error.includes('overlap')));
  a.ok(edl.errors.some(error => error.includes('Duplicate')));
  a.throws(() => C.edlCSV(edl));
});

test('playback modes clamp to source duration and reject invalid padding', () => {
  const row = C.initial(data).rows[0];
  a.deepEqual(C.playbackBounds(data, row, 'full'), {start: 0, end: 10});
  a.deepEqual(C.playbackBounds(data, row, 'in', 2), {start: 0, end: 3});
  a.deepEqual(C.playbackBounds(data, row, 'out', 2), {start: 1, end: 5});
  a.throws(() => C.playbackBounds(data, row, 'handles', -1));
});
test('deliberate CI failure', () => a.equal(1, 2));
