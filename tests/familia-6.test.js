const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.join(__dirname, "..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");
const {sections, items} = vm.runInNewContext(read("familia-6-data.js") + "\n({sections:SECTIONS, items:ITEMS})");
const normalize = text => text.toLowerCase().replace(/[¿?¡!.,\u201c\u201d"→]/g, " ").replace(/\s+/g, " ").trim();

function sourceItems(activity) {
  const source = activity === 1
    ? read("familia-1.html").match(/const SECTION_SIZE = 10;[\s\S]*?(?=const LESSONS =)/)[0]
    : read(`familia-${activity}-data.js`);
  return vm.runInNewContext(source + "\nITEMS");
}

function sourceRecordings(activity) {
  const html = read(`familia-${activity}.html`);
  const timestamps = vm.runInNewContext("(" + html.match(/const AUDIO_TS = (\{.*?\});/)[1] + ")");
  const extra = html.match(/Object.assign\(AUDIO_TS, (\{[\s\S]*?\n\})\);/);
  if (extra) Object.assign(timestamps, vm.runInNewContext("(" + extra[1] + ")"));
  const files = vm.runInNewContext("(" + html.match(/const AUDIO_FILE = (\{[\s\S]*?\n\});/)[1] + ")");
  const recordings = {};
  for (const [text, stamp] of Object.entries(timestamps)) {
    recordings[normalize(text)] = `ElevenLabs_2026-12-${stamp}_FF_ivc_s50_sim75_v4.mp3`;
  }
  for (const [text, file] of Object.entries(files)) recordings[normalize(text)] = file;
  return recordings;
}

test("the review contains fifty writing exercises ordered by sentence length", () => {
  assert.equal(sections.length, 5);
  assert.equal(items.length, 50);
  assert.deepEqual([...new Set(items.map(item => item.type))].sort(), ["dictation", "order", "write"]);
  const sentences = items.map(item => item.audio || item.answer);
  assert.equal(new Set(sentences.map(normalize)).size, 50);
  const lengths = sentences.map(sentence => sentence.trim().split(/\s+/).length);
  assert.ok(lengths.every((length, index) => !index || length >= lengths[index - 1]));
  for (let part = 0; part < 5; part++) assert.equal(items.slice(part * 10, (part + 1) * 10).length, 10);
});

test("every review sentence and recording comes from its original activity", () => {
  const sources = Array.from({length: 5}, (_, index) => sourceItems(index + 1));
  const recordings = Array.from({length: 5}, (_, index) => sourceRecordings(index + 1));
  for (const item of items) {
    const original = sources[item.sourceActivity - 1][item.sourceItem - 1];
    const sentence = item.audio || item.answer;
    assert.equal(sentence, original.answer || original.audio);
    assert.equal(item.recording, recordings[item.sourceActivity - 1][normalize(sentence)]);
    assert.ok(fs.existsSync(path.join(root, "audio", item.recording)), item.recording);
    if (item.type !== "dictation") {
      const english = original.en || original.q.replace(/^Escribe en español: /, "");
      assert.equal(item.type === "order" ? item.en : item.q, item.type === "order" ? english : `Escribe en español: ${english}`);
    }
  }
  for (let activity = 1; activity <= 5; activity++) {
    assert.equal(items.filter(item => item.sourceActivity === activity).length, 10);
  }
});

test("activity six is gated by activity five, uses recordings, and is included in deployment", () => {
  const html = read("familia-6.html");
  assert.match(html, /isApproved\("familia-5"\)/);
  assert.match(html, /section\("familia-6"\)/);
  assert.match(html, /encodeURIComponent\(item\.recording\)/);
  assert.doesNotMatch(html, /speechSynthesis|SpeechSynthesisUtterance/);
  assert.match(html, /const MAX_LIVES = 4/);
  assert.match(html, /const PASS_MARK = 70/);
  assert.match(read("familia-5.html"), /id="nextBlockHome" href="familia-6\.html"/);
  assert.match(read("familia-5.html"), /id="nextBlockSummary" href="familia-6\.html"/);
  assert.match(read(".github/workflows/pages.yml"), /familia-6\.html familia-6-data\.js/);
});

test("the sixth activity is counted while previous scores remain intact", () => {
  const saved = new Map();
  const localStorage = {getItem: key => saved.get(key) ?? null, setItem: (key, value) => saved.set(key, value)};
  const progress = vm.runInNewContext(read("progreso-familia.js") + "\nprogresoFamilia", {localStorage, console});
  const fifth = progress.section("familia-5");
  fifth.done = {s1:70, s2:70, s3:70, s4:70, s5:70};
  progress.saveSection("familia-5", fifth);
  const sixth = progress.section("familia-6");
  sixth.done = {s1:70, s2:70, s3:70, s4:70, s5:70};
  progress.saveSection("familia-6", sixth);
  assert.equal(progress.isApproved("familia-5"), true);
  assert.equal(progress.isApproved("familia-6"), true);
  assert.equal(progress.approvedCount(), 2);
  assert.equal(progress.section("familia-5").done.s5, 70);
});
