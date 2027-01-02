const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.join(__dirname, "..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");
const data = vm.runInNewContext(`${read("adjetivos-2-data.js")}\n({sections:SECTIONS, items:ITEMS})`);

test("Activity 2 has five parts of twelve exercises", () => {
  assert.equal(data.sections.length, 5);
  assert.equal(data.items.length, 60);
  assert.deepEqual(Array.from(data.sections, section => section.title), [
    "¿Cómo es?", "Joven y viejo", "El pelo", "Tengo un hermano alto", "Como mi padre"
  ]);
  for (const item of data.items) {
    if (item.options) assert.ok(item.options.includes(item.answer), item.answer);
  }
});

test("Activity 2 is gated by Activity 1 and uses separate Firebase progress", () => {
  const html = read("adjetivos-2.html");
  assert.match(html, /const ACTIVITY_ID = "adjetivos-2-v1"/);
  assert.match(html, /isApproved\("adjetivos-1"\)/);
  assert.match(html, /href="adjetivos-1\.html"/);
  assert.match(html, /Primero aprueba la Actividad 1/);
  assert.match(html, /adjetivos-2-data\.js\?v=1/);
  assert.doesNotMatch(html, /adjetivos-1-data/);
  assert.match(html, /style="display:none/);
  assert.match(read("adjetivos-1.html"), /href="adjetivos-2\.html"/);
  assert.match(read("index.html"), /data-activity-id="adjetivos-2" data-href="adjetivos-2\.html" data-requires="adjetivos-1"/);
  assert.match(read(".github/workflows/pages.yml"), /adjetivos-2\.html adjetivos-2-data\.js/);
});

test("Progress is stored with the Activity 2 ID and Activity 1 approval remains mapped", () => {
  const saved = new Map();
  const localStorage = {getItem:key => saved.get(key) ?? null, setItem:(key,value) => saved.set(key,value)};
  const progress = vm.runInNewContext(read("progreso-familia.js") + "\nprogresoFamilia", {localStorage, console, firebaseSession:undefined});
  const first = progress.section("adjetivos-1-v3");
  Object.assign(first.done, {s1:70,s2:70,s3:70,s4:70,s5:70});
  progress.saveSection("adjetivos-1-v3", first);
  assert.equal(progress.isApproved("adjetivos-1"), true);
  const second = progress.section("adjetivos-2-v1");
  assert.equal(Object.keys(second.done).length, 0);
  second.done.s1 = 85;
  progress.saveSection("adjetivos-2-v1", second);
  assert.equal(progress.section("adjetivos-1-v3").done.s1, 70);
  assert.equal(progress.section("adjetivos-2-v1").done.s1, 85);
});
