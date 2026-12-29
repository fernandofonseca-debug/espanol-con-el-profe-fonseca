const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.join(__dirname, "..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");
const {sections, items} = vm.runInNewContext(read("familia-5-data.js") + "\n({sections:SECTIONS, items:ITEMS})");

test("activity five has five parts with 5 to 9 sentences to build or write", () => {
  assert.equal(sections.length, 5);
  assert.equal(items.length, 50);
  const production = [0,1,2,3,4].map(part => items.slice(part * 10, part * 10 + 10)
    .filter(item => ["order","order_en","write","dictation"].includes(item.type)).length);
  assert.deepEqual(production, [5,6,7,8,9]);
  for (const item of items) {
    if (item.options) assert.ok(item.options.includes(item.answer), item.answer);
  }
  assert.doesNotMatch(JSON.stringify({sections, items}), /vosotr|vuestr|tenéis|Sección/i);
});

test("part five question seven accepts nosotros without removing existing answers", () => {
  const item = items[46];
  assert.equal(item.type, "write");
  assert.equal(item.answer, "Nuestra familia es grande y también tenemos dos gatos");
  assert.ok(item.accept.includes("Nuestra familia es grande y tenemos también dos gatos"));
  assert.ok(item.accept.includes("Nuestra familia es grande y nosotros también tenemos dos gatos"));
});

test("activity five requires activity four, keeps its own scores and is published", () => {
  const html = read("familia-5.html");
  assert.match(html, /isApproved\("familia-4"\)/);
  assert.match(html, /section\("familia-5"\)/);
  assert.doesNotMatch(html, /section\("familia-4"|familia-4-data/);
  assert.match(read("familia-4.html"), /id="nextBlockHome" href="familia-5\.html"/);
  assert.match(read("familia-4.html"), /id="nextBlockSummary" href="familia-5\.html"/);
  assert.match(read(".github/workflows/pages.yml"), /familia-5\.html familia-5-data\.js/);
});

test("activity five part one maps all thirteen supplied friend recordings", () => {
  const html = read("familia-5.html");
  for (const file of [
    "¿Quién es Pedro.mp3",
    "Ana es mi mejor amiga.mp3",
    "el amigo.mp3",
    "Él es mi mejor amigo.mp3",
    "el mejor amigo.mp3",
    "Es mi mejor amiga.mp3",
    "Es mi mejor amigo.mp3",
    "la amiga.mp3",
    "la mejor amiga.mp3",
    "Luis es mi amigo.mp3",
    "Son mis amigos.mp3",
    "Yo también tengo una amiga.mp3",
    "Yo tengo un amigo.mp3"
  ]) {
    assert.ok(html.includes(`"${file}"`), file);
    assert.ok(fs.existsSync(path.join(root, "audio", file)), file);
  }
});

test("activity five maps amigo and amiga to the uploaded recordings", () => {
  const html = read("familia-5.html");
  assert.ok(html.includes('"amigo":"amigo.mp3"'));
  assert.ok(html.includes('"amiga":"amiga.mp3"'));
  assert.ok(fs.existsSync(path.join(root, "audio", "amigo.mp3")));
  assert.ok(fs.existsSync(path.join(root, "audio", "amiga.mp3")));
});

test("activity five maps mejor and amigos to the uploaded recordings", () => {
  const html = read("familia-5.html");
  assert.ok(html.includes('"mejor":"mejor.mp3"'));
  assert.ok(html.includes('"amigos":"amigos.mp3"'));
  assert.ok(fs.existsSync(path.join(root, "audio", "mejor.mp3")));
  assert.ok(fs.existsSync(path.join(root, "audio", "amigos.mp3")));
});

test("activity five maps all sixteen uploaded part two recordings", () => {
  const html = read("familia-5.html");
  for (const file of [
    "Ana es nuestra amiga.mp3",
    "Nuestra familia es grande.mp3",
    "Nuestra hija tiene una amiga.mp3",
    "Nuestras amigas también tienen mascotas.mp3",
    "Nuestros amigos tienen dos gatos.mp3",
    "Nuestros gatos son pequeños.mp3",
    "nuestra familia.mp3",
    "nuestra hija.mp3",
    "nuestra.mp3",
    "nuestras amigas.mp3",
    "nuestras.mp3",
    "nuestro hijo.mp3",
    "nuestro perro.mp3",
    "nuestro.mp3",
    "nuestros perros.mp3",
    "nuestros.mp3"
  ]) {
    assert.ok(fs.existsSync(path.join(root, "audio", file)), file);
  }
});

test("activity five includes the last uploaded part two recordings", () => {
  const html = read("familia-5.html");
  for (const file of [
    "Mi esposa y yo tenemos un perro. Nuestro perro se llama Max..mp3",
    "mi madre.mp3",
    "nuestros gatos.mp3",
    "nuestros hijos.mp3",
    "pequeño.mp3"
  ]) {
    assert.ok(fs.existsSync(path.join(root, "audio", file)), file);
  }
});

test("activity five maps all sixteen uploaded part three recordings", () => {
  const html = read("familia-5.html");
  for (const file of [
    "No tengo hermanos.mp3",
    "No tengo mascotas.mp3",
    "No tengo primos.mp3",
    "Sí, es mi hermana.mp3",
    "Sí, tengo un mejor amigo.mp3",
    "Sí, tienes un mejor amigo.mp3",
    "Yo no tengo novio.mp3",
    "Yo no tengo un perro.mp3",
    "no tengo.mp3",
    "¿Tienes hermanos.mp3",
    "¿Tienes mascotas.mp3",
    "¿Tienes un mejor amigo.mp3",
    "¿Tienes una mascota.mp3",
    "¿Tú tienes mascotas.mp3",
    "¿Tú tienes un mejor amigo.mp3",
    "¿Tú tienes una mejor amiga.mp3"
  ]) {
    assert.ok(fs.existsSync(path.join(root, "audio", file)), file);
  }
});

test("activity five maps all fourteen uploaded part four recordings", () => {
  for (const file of [
    "Él es mi mejor amigo y su perro es grande.mp3",
    "Mi mejor amiga tiene dos hermanas.mp3",
    "Mi mejor amigo tiene un perro y sus padres tienen un gato.mp3",
    "Mi mejor amigo tiene una familia grande.mp3",
    "Mi mejor amigo tiene una hermana.mp3",
    "Sí, sus gatos son pequeños.mp3",
    "Su familia es pequeña.mp3",
    "Su hermana se llama Ana.mp3",
    "Su madre es mi amiga.mp3",
    "Sus gatos son pequeños.mp3",
    "Sus hermanos son mis amigos.mp3",
    "su familia.mp3",
    "sus hermanos.mp3",
    "¿Tu mejor amiga tiene mascotas.mp3"
  ]) {
    assert.ok(fs.existsSync(path.join(root, "audio", file)), file);
  }
});

test("activity five maps all seventeen uploaded part five recordings", () => {
  for (const file of [
    "Mi familia solamente tiene una mascota.mp3",
    "Mi mejor amiga solamente tiene un perro.mp3",
    "Mi mejor amiga tiene dos hermanos y sus hermanos también son.mp3",
    "Mi mejor amiga tiene solamente un perro.mp3",
    "Mi mejor amigo solamente tiene un perro.mp3",
    "Mi mejor amigo tiene solamente un perro.mp3",
    "Mis abuelos solamente tienen un gato y su gato es grande.mp3",
    "Mis amigos también tienen perros.mp3",
    "No tengo mascotas.mp3",
    "Nuestra familia es grande y también tenemos dos gatos.mp3",
    "Nuestra hija solamente tiene una amiga.mp3",
    "Nuestros amigos también tienen dos hijos.mp3",
    "Sí, nuestra perro se llama Max.mp3",
    "Sí, nuestro perro se llama Max.mp3",
    "También mis amigos tienen perros.mp3",
    "¿Tus padres tienen un perro.mp3",
    "¿Tú y tu familia tienen mascotas.mp3"
  ]) {
    assert.ok(fs.existsSync(path.join(root, "audio", file)), file);
  }
});

test("activity five maps the remaining six uploaded part four recordings", () => {
  for (const file of [
    "Mi mejor amigo tiene una hermana. Su hermana se llama Ana..mp3",
    "Sí, mis hermanos son pequeños..mp3",
    "Sí, su gatos son pequeños..mp3",
    "Sí, sus gatos son pequeños..mp3",
    "pequeña.mp3",
    "¿Tu mejor amiga tiene mascotas?.mp3"
  ]) {
    assert.ok(fs.existsSync(path.join(root, "audio", file)), file);
  }
});

test("part five recordings resolve using the player's normalized keys", () => {
  const html = read("familia-5.html");
  const keyExpression = html.match(/const akey = (.*?); const clip/)[1];
  const audioObject = html.match(/const AUDIO_FILE = (\{[\s\S]*?\n\});/)[1];
  const {key, audio} = vm.runInNewContext(`({key: ${keyExpression}, audio: ${audioObject}})`);
  const recordings = [
    ["Mi mejor amiga tiene dos hermanos y sus hermanos también son mis amigos.", "familia5-p5-mejor-amiga-hermanos.mp3"],
    ["No, no tienes mascotas.", "familia5-p5-no-tienes-mascotas.mp3"],
    ["Sí, nuestra perro se llama Max.", "familia5-p5-nuestra-perro.mp3"],
    ["Sí, nuestro perro se llama Max.", "familia5-p5-nuestro-perro.mp3"],
    ["mascota", "familia5-p5-mascota.mp3"],
    ["¿Tus padres tienen un perro?", "familia5-p5-tus-padres.mp3"],
    ["¿Tú y tu familia tienen mascotas?", "familia5-p5-tu-familia.mp3"]
  ];
  for (const [phrase, file] of recordings) {
    assert.equal(audio[key(phrase)], file, phrase);
    assert.ok(fs.existsSync(path.join(root, "audio", file)), file);
  }
});

