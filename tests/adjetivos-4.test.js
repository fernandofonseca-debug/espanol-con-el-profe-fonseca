const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.join(__dirname, "..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");

test("Activity 4 has five 12-exercise parts with the requested opening items", () => {
  const data = vm.runInNewContext(`${read("adjetivos-4-data.js")}\n({sections:SECTIONS, items:ITEMS})`);
  assert.equal(data.sections.length, 5);
  assert.equal(data.items.length, 60);
  assert.deepEqual(Array.from(data.sections, section => section.title), [
    "Inteligente y tonto",
    "Trabajador y perezoso",
    "Amable y generoso",
    "Paciente y responsable",
    "Creativo y deportista"
  ]);
  for (const [index, section] of data.sections.entries()) {
    assert.ok(section.intro, `part ${index + 1} introduction`);
    assert.equal(data.items.slice(index * 12, (index + 1) * 12).length, 12);
  }
  const first = data.items[0];
  assert.equal(first.type, "choice");
  assert.match(first.q, /¿Cómo se dice/);
  assert.ok(first.options.some(option => option.startsWith("🧠")));
  const readItem = data.items.slice(36, 48)[0];
  assert.equal(readItem.type, "read");
  assert.match(readItem.text, /Sofía/);
  assert.equal(readItem.q, "¿Cómo es Sofía?");
  assert.equal(readItem.answer, "Es responsable y paciente.");
});

test("Activity 4 has its own progress and unlocks only after Activity 3 approval", () => {
  const html = read("adjetivos-4.html");
  assert.match(html, /const ACTIVITY_ID = "adjetivos-4-v1"/);
  assert.match(html, /isApproved\("adjetivos-3"\)/);
  assert.match(html, /Primero aprueba la Actividad 3/);
  assert.match(html, /href="adjetivos-3\.html"/);
  assert.match(html, /adjetivos-4-data\.js\?v=1/);
  assert.match(html, /id="nextBlockHome"[^>]*display:none[^>]*>➡️ Ir a la actividad 5/);
  assert.match(html, /id="nextBlockSummary"[^>]*display:none[^>]*>➡️ Ir a la actividad 5/);
  assert.match(html, /\$\("#nextBlockHome"\)\.style\.display = "none"/);
  assert.match(html, /\$\("#nextBlockSummary"\)\.style\.display = "none"/);
  assert.match(html, /else if\(it\.type === "read"\) renderRead\(it, t\)/);
  assert.match(html, /<strong>\$\{it\.replyWho \|\| "Tú"\}<\/strong>/);
  assert.match(read("index.html"), /data-activity-id="adjetivos-4" data-href="adjetivos-4\.html" data-requires="adjetivos-3"[^>]*data-locked-label="Bloqueada · Aprueba la Actividad 3"/);
  assert.match(read(".github/workflows/pages.yml"), /adjetivos-3\.html adjetivos-3-data\.js adjetivos-4\.html adjetivos-4-data\.js/);
});

test("Progress aliases Activities 3 and 4 to their versioned Firebase sections", () => {
  const saved = new Map();
  const localStorage = {getItem:key => saved.get(key) ?? null, setItem:(key,value) => saved.set(key,value)};
  const progress = vm.runInNewContext(read("progreso-familia.js") + "\nprogresoFamilia", {localStorage, console, firebaseSession:undefined});
  assert.equal(progress.isApproved("adjetivos-3"), false);
  const third = progress.section("adjetivos-3-v1");
  Object.assign(third.done, {s1:70,s2:70,s3:70,s4:70,s5:70});
  progress.saveSection("adjetivos-3-v1", third);
  assert.equal(progress.isApproved("adjetivos-3"), true);
  const fourth = progress.section("adjetivos-4-v1");
  assert.deepEqual(Object.keys(fourth.done), []);
  fourth.done.s1 = 85;
  progress.saveSection("adjetivos-4-v1", fourth);
  assert.equal(progress.section("adjetivos-3-v1").done.s1, 70);
  assert.equal(progress.section("adjetivos-4-v1").done.s1, 85);
});

test("Activity 1 Part 3 has working audio mappings for the two supplied recordings", () => {
  const recordings = vm.runInNewContext(`${read("adjetivos-audio.js")}\nADJETIVOS_GRABACIONES`);
  assert.equal(recordings["Mi abuela es delgada"], "Mi abuela es delgada.mp3");
  assert.equal(recordings["¿Tu perro es gordo?"], "Tu perro es gordo.mp3");
  assert.ok(fs.existsSync(path.join(root, recordings["Mi abuela es delgada"])));
  assert.ok(fs.existsSync(path.join(root, recordings["¿Tu perro es gordo?"])));
  assert.match(read("adjetivos-1-data.js"), /es:"Mi abuela es delgada\."/);
  assert.match(read("adjetivos-1-data.js"), /says:"¿Tu perro es gordo\?"/);
});

test("Activity 3 navigation to Activity 4 appears only when all five parts pass", () => {
  const html = read("adjetivos-3.html");
  assert.match(html, /id="nextBlockHome" href="adjetivos-4\.html"/);
  assert.match(html, /id="nextBlockSummary" href="adjetivos-4\.html"/);
  assert.match(html, /\$\("#nextBlockHome"\)\.style\.display = LESSONS\.every\(l => \(data\.done\[l\.id\] \|\| 0\) >= PASS_MARK\) \? "" : "none"/);
  assert.match(html, /\$\("#nextBlockSummary"\)\.style\.display = complete && allPass \? "" : "none"/);
});
