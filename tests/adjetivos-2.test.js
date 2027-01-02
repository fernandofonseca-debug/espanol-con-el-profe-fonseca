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

test("Part 1 marks ¿Cómo es as a dotted hint with its translation", () => {
  const howIs = data.sections[0].intro.words.find(([word]) => word === "¿Cómo es?");
  assert.equal(howIs[1], "What is ... like?");
  assert.match(read("adjetivos-2.html"), /word === "¿Cómo es\?" \? \[\["¿Cómo es",meaning\]\]/);
  assert.match(read("adjetivos-2.html"), /\.vocab-hint\{[^}]*border-bottom:2px dotted/);
});

test("Part 1 groups vocabulary pairs and has audio for its examples", () => {
  const intro = data.sections[0].intro;
  assert.deepEqual(Array.from(intro.words, ([word]) => word), [
    "guapo", "guapa", "bonito", "bonita", "feo", "fea", "¿Cómo es?"
  ]);
  const recordings = vm.runInNewContext(`${read("adjetivos-audio.js")}\nADJETIVOS_GRABACIONES`);
  const key = text => String(text).normalize("NFC").toLocaleLowerCase("es").replace(/[¿?¡!.,“”"→]/g, " ").replace(/\s+/g, " ").trim();
  const mapped = new Map(Object.entries(recordings).map(([text, file]) => [key(text), file]));
  for (const example of intro.examples) {
    const file = mapped.get(key(example));
    assert.ok(file, example);
    assert.ok(fs.existsSync(path.join(root, file)), file);
  }
});

test("the sixth question uses the existing sister recording", () => {
  const question = data.items[5];
  assert.equal(question.q, "¿Qué significa “¿Cómo es tu hermana?”?");
  const recordings = vm.runInNewContext(`${read("adjetivos-audio.js")}\nADJETIVOS_GRABACIONES`);
  assert.equal(recordings["¿Cómo es tu hermana?"], "audio/¿Cómo es tu hermana?.mp3");
  assert.ok(fs.existsSync(path.join(root, recordings["¿Cómo es tu hermana?"])));
});

test("Part 2 has recordings for all spoken options and word tiles", () => {
  const recordings = vm.runInNewContext(`${read("adjetivos-audio.js")}\nADJETIVOS_GRABACIONES`);
  const key = text => String(text).normalize("NFC").toLocaleLowerCase("es").replace(/[¿?¡!.,“”"→]/g, " ").replace(/\s+/g, " ").trim();
  const mapped = new Map(Object.entries(recordings).map(([text, file]) => [key(text), file]));
  const items = data.items.slice(12, 24);
  const texts = items.flatMap(item => {
    if (item.type === "listen") return item.english ? [] : item.options;
    if (item.type === "fill") return item.options;
    if (item.type === "match") return item.pairs.flatMap(pair => item.spanishRight ? pair : [pair[0]]);
    if (item.type === "chat") return [item.says, ...item.options];
    if (item.type === "order") return [...item.answer.split(" "), ...(item.extra || [])];
    return [];
  });
  for (const text of texts) {
    const file = mapped.get(key(text));
    assert.ok(file, text);
    assert.ok(fs.existsSync(path.join(root, file)), text);
  }
});

test("Activity 2 has audio for vocabulary and spoken exercise answers in all five parts", () => {
  const recordings = vm.runInNewContext(`${read("adjetivos-audio.js")}\nADJETIVOS_GRABACIONES`);
  const key = text => String(text).normalize("NFC").toLocaleLowerCase("es").replace(/[¿?¡!.,“”"→]/g, " ").replace(/\s+/g, " ").trim();
  const mapped = new Map(Object.entries(recordings).map(([text, file]) => [key(text), file]));
  for (let index = 0; index < data.sections.length; index++) {
    const items = data.items.slice(index * 12, (index + 1) * 12);
    const required = data.sections[index].intro.words.map(([word]) => word).concat(items.flatMap(item => {
      if (item.type === "listen" || item.type === "dictation") return [item.audio];
      if (item.type === "order_en") return [item.es];
      if (["chat", "order", "fill", "write"].includes(item.type)) return [item.answer];
      return [];
    }));
    for (const text of required) {
      const file = mapped.get(key(text));
      assert.ok(file, `part ${index + 1}: ${text}`);
      assert.ok(fs.existsSync(path.join(root, file)), file);
    }
  }
  assert.match(read("adjetivos-2.html"), /adjetivos-audio\.js\?v=14/);
});

test("Activity 2 is gated by Activity 1 and uses separate Firebase progress", () => {
  const html = read("adjetivos-2.html");
  assert.match(html, /const ACTIVITY_ID = "adjetivos-2-v1"/);
  assert.match(html, /isApproved\("adjetivos-1"\)/);
  assert.match(html, /href="adjetivos-1\.html"/);
  assert.match(html, /Primero aprueba la Actividad 1/);
  assert.match(html, /adjetivos-2-data\.js\?v=3/);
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
