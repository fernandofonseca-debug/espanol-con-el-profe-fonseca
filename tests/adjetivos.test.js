const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const activities = require("../adjetivos-borrador.js");

const root = path.join(__dirname, "..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");

function fakeElement(tag) {
  return {
    tag, children:[], attributes:{}, listeners:{}, style:{},
    classList:{add(){}, remove(){}},
    append(...children) { this.children.push(...children); },
    replaceChildren(...children) { this.children = children; },
    setAttribute(name, value) { this.attributes[name] = value; },
    getAttribute(name) { return this.attributes[name]; },
    addEventListener(name, callback) { this.listeners[name] = callback; },
    removeEventListener(name) { delete this.listeners[name]; },
    querySelectorAll(selector) {
      const tags = selector.split(",").map(value => value.trim());
      return this.children.flatMap(child => [
        ...(tags.includes(child.tag) ? [child] : []),
        ...(child.querySelectorAll ? child.querySelectorAll(selector) : [])
      ]);
    }
  };
}

function loadHelpers(Audio, {search = "?actividad=0", recordings = {}, AudioContext} = {}) {
  const app = fakeElement("main");
  const document = {
    getElementById: () => app,
    createElement: tag => fakeElement(tag),
    createElementNS: (_, tag) => fakeElement(tag),
    createTextNode: text => ({textContent:text})
  };
  const progresoFamilia = {section:() => ({name:"Estudiante", done:{}, dates:{}}), isApproved:() => false};
  return vm.runInNewContext(`${read("adjetivos.js")}\n({root, renderIntro, renderSummary, startPart, variants, vocabulary, vocabularyCards, annotate, normalize, alternatives, translationFor, clarifyGender, configureVocabularyAudio, show})`, {
    document, location:{search}, window:{scrollTo(){}, AudioContext}, progresoFamilia,
    URLSearchParams, ADJETIVOS_BORRADOR:activities, ADJETIVOS_GRABACIONES:recordings,
    Audio, console:{error(){}, warn(){}}
  });
}

function audioStub() {
  const instances = [];
  class Audio {
    constructor(src) { this.src = src; this.listeners = {}; instances.push(this); }
    addEventListener(name, callback) { this.listeners[name] = callback; }
    removeEventListener(name) { delete this.listeners[name]; }
    play() { return Promise.resolve(); }
    pause() { this.paused = true; }
    emit(name) { this.listeners[name](); }
  }
  return {Audio, instances};
}

test("el inicio publica cinco actividades con requisitos secuenciales", () => {
  const html = read("index.html");
  for (let index = 1; index <= 5; index++) {
    assert.match(html, new RegExp(`data-activity-id="adjetivos-${index}"`));
    if (index <= 4) assert.match(html, new RegExp(`data-href="adjetivos-${index}\\.html"`));
    else assert.match(html, new RegExp(`data-href="adjetivos.html\\?actividad=${index}"`));
    if (index > 1) assert.match(html, new RegExp(`data-requires="adjetivos-${index - 1}"`));
  }
  for (const file of ["adjetivos.html", "adjetivos.css", "adjetivos.js", "adjetivos-audio.js", "adjetivos-borrador.js", "adjetivos-1.html", "adjetivos-1-data.js", "adjetivos-4.html", "adjetivos-4-data.js"]) {
    assert.ok(read(".github/workflows/pages.yml").includes(file), file);
  }
});

test("la actividad 1 nueva incluye las cinco partes y el contraste entre y y pero", () => {
  const {sections, items} = vm.runInNewContext(`${read("adjetivos-1-data.js")}\n({sections:SECTIONS, items:ITEMS})`);
  assert.equal(sections.length, 5);
  assert.equal(items.length, 60);
  assert.equal(sections[4].title, "Y y pero");
  assert.deepEqual(Array.from(sections[4].intro.words, word => word[0]), ["y", "pero"]);
  assert.equal(items[55].answer, "pero");
  assert.equal(items[56].answer, "pero");
  assert.equal(items[59].answer, "Mi gato no es grande, pero es gordo");
  for (const item of items) {
    if (item.options) assert.ok(item.options.includes(item.answer));
  }
});

test("el ejercicio del padre incluye madre en lugar de papá y reproduce ambas palabras", () => {
  const {items} = vm.runInNewContext(`${read("adjetivos-1-data.js")}\n({items:ITEMS})`);
  const item = items.find(item => item.type === "order" && item.en === "My father is tall and thin.");
  assert.ok(item);
  assert.equal(item.answer, "Mi padre es alto y delgado");
  assert.ok(item.extra.includes("madre"));
  assert.ok(!item.extra.includes("papá"));
  const recordings = vm.runInNewContext(`${read("adjetivos-audio.js")}\nADJETIVOS_GRABACIONES`);
  for (const word of ["padre", "madre"]) {
    assert.ok(recordings[word], word);
    assert.ok(fs.existsSync(path.join(root, recordings[word])), word);
  }
  assert.match(read("adjetivos-1.html"), /adjetivos-1-data\.js\?v=4/);
});

test("la actividad 1 usa grabaciones reales para las introducciones y audios obligatorios", () => {
  const {sections, items} = vm.runInNewContext(`${read("adjetivos-1-data.js")}\n({sections:SECTIONS, items:ITEMS})`);
  const recordings = vm.runInNewContext(`${read("adjetivos-audio.js")}\nADJETIVOS_GRABACIONES`);
  const key = text => String(text).normalize("NFC").toLocaleLowerCase("es").replace(/[¿?¡!.,“”"→]/g, " ").replace(/\s+/g, " ").trim();
  const mapped = new Map(Object.entries(recordings).map(([text, path]) => [key(text), path]));
  const required = sections.flatMap(section => section.intro.words.map(word => word[0]))
    .concat(items.filter(item => item.type === "listen" || item.type === "dictation").map(item => item.audio));
  for (const text of required) {
    assert.ok(mapped.has(key(text)), text);
    assert.ok(fs.existsSync(path.join(root, mapped.get(key(text)))), text);
  }
  const html = read("adjetivos-1.html");
  assert.doesNotMatch(html, /speechSynthesis|SpeechSynthesisUtterance/);
  assert.match(html, /audio\.playbackRate = 1/);
  assert.match(read("adjetivos.html"), /location\.replace\("adjetivos-1\.html"/);
});

test("las grabaciones nuevas de adjetivos se vinculan a sus frases y respuestas", () => {
  const recordings = vm.runInNewContext(`${read("adjetivos-audio.js")}\nADJETIVOS_GRABACIONES`);
  const key = text => String(text).normalize("NFC").toLocaleLowerCase("es").replace(/[¿?¡!.,“”"→]/g, " ").replace(/\s+/g, " ").trim();
  const mapped = new Map(Object.entries(recordings).map(([text, filename]) => [key(text), filename]));
  for (const text of [
    "Mi tío es bajo.", "Mi abuela es alta.", "Mi gata es pequeña.", "Mi gato no es gordo.",
    "Mi perro no es muy grande.", "Mi hermana es alta y delgada.", "Mi gato no es grande, pero es gordo.",
    "¿Tu hermana es alta?", "¿Tu familia es grande?", "¿Tu abuelo es alto?", "¿Tu padre es alto?",
    "No, no es alta. Es baja.", "No, mi familia es pequeña.", "No, mi familia es pequeño.",
    "No, no es muy alto. Es un poco bajo.", "Sí, es alto y delgado.",
    "alto y delgado", "muy alto", "un poco bajo", "papá",
    "¿Tu tío es alto? No, no es alto.", "¿Tu gata es pequeña? No, no es pequeña. Es grande.",
    "¿El gato es delgado? No, no es delgado. Es gordo."
  ]) {
    const filename = mapped.get(key(text));
    assert.ok(filename, text);
    assert.ok(fs.existsSync(path.join(root, filename)), filename);
  }
  assert.match(read("adjetivos-1.html"), /adjetivos-audio\.js\?v=14/);
  assert.match(read("adjetivos.html"), /adjetivos-audio\.js\?v=14/);
});

test("la frase de la familia pequeña reproduce el audio añadido para la parte dos", () => {
  const recordings = vm.runInNewContext(`${read("adjetivos-audio.js")}\nADJETIVOS_GRABACIONES`);
  assert.equal(recordings["Tu familia no es grande"], "audio/Tu_familia_no_es_grande.mp3");
  assert.ok(fs.existsSync(path.join(root, recordings["Tu familia no es grande"])));
});

test("la Parte 2 de la Actividad 2 tiene grabaciones para vocabulario y frases", () => {
  const data = vm.runInNewContext(`${read("adjetivos-2-data.js")}\n({sections:SECTIONS,items:ITEMS})`);
  const recordings = vm.runInNewContext(`${read("adjetivos-audio.js")}\nADJETIVOS_GRABACIONES`);
  const key = text => String(text).normalize("NFC").toLocaleLowerCase("es").replace(/[¿?¡!.,“”"→]/g, " ").replace(/\s+/g, " ").trim();
  const mapped = new Map(Object.entries(recordings).map(([text, filename]) => [key(text), filename]));
  const part = data.items.slice(12, 24);
  const required = data.sections[1].intro.words.map(word => word[0])
    .concat(part.filter(item => item.type === "listen" || item.type === "dictation").map(item => item.audio))
    .concat(["Mis abuelos son viejos","Son viejos, pero muy guapos","Es viejo, pero muy guapo","Son viejas, pero muy guapos","Mis primos no son viejos"]);
  for (const text of required) {
    assert.ok(mapped.has(key(text)), text);
    assert.ok(fs.existsSync(path.join(root, mapped.get(key(text)))), text);
  }
  assert.match(read("adjetivos-2.html"), /adjetivos-audio\.js\?v=14/);
});

test("las fichas hermana y primo de la actividad 1 usan grabaciones existentes", () => {
  const {items} = vm.runInNewContext(`${read("adjetivos-1-data.js")}\n({items:ITEMS})`);
  const recordings = vm.runInNewContext(`${read("adjetivos-audio.js")}\nADJETIVOS_GRABACIONES`);
  for (const [en, word, filename] of [
    ["My sister is not fat.", "hermana", "audio/ElevenLabs_2026-12-21T23_49_31_FF_ivc_s50_sim75_v4.mp3"],
    ["My cousin is a little short.", "primo", "audio/ElevenLabs_2026-12-21T23_53_27_FF_ivc_s50_sim75_v4.mp3"]
  ]) {
    const item = items.find(item => item.type === "order" && item.en === en);
    assert.ok(item);
    assert.ok(item.answer.split(" ").includes(word));
    assert.equal(recordings[word], filename);
    assert.ok(fs.existsSync(path.join(root, filename)));
  }
});

test("las fichas mi, tía y no de la actividad 1 tienen grabaciones", () => {
  const {items} = vm.runInNewContext(`${read("adjetivos-1-data.js")}\n({items:ITEMS})`);
  const item = items.find(item => item.type === "order" && item.en === "My aunt is not tall.");
  assert.ok(item);
  const recordings = vm.runInNewContext(`${read("adjetivos-audio.js")}\nADJETIVOS_GRABACIONES`);
  for (const word of ["mi", "tía", "no"]) {
    assert.ok(item.answer.toLocaleLowerCase("es").split(" ").includes(word), word);
    assert.ok(recordings[word], word);
    assert.ok(fs.existsSync(path.join(root, recordings[word])), word);
  }
});

test("la grabación de es está configurada y disponible", () => {
  const recordings = vm.runInNewContext(`${read("adjetivos-audio.js")}\nADJETIVOS_GRABACIONES`);
  assert.equal(recordings.es, "audio/es.mp3");
  assert.ok(fs.existsSync(path.join(root, recordings.es)));
});

test("las cinco grabaciones adjuntas se usan en las frases y el vocabulario de la primera parte", () => {
  const recordings = vm.runInNewContext(`${read("adjetivos-audio.js")}\nADJETIVOS_GRABACIONES`);
  const expected = {
    "Mi hermano no es bajo": "audio/mi_hermano_no_es_bajo.mp3",
    "Mi tío": "audio/mi_t_o.mp3",
    "Mi abuela es alta": "audio/mi_abuela_es_alta.mp3",
    "Mi tío es bajo": "audio/mi_t_o_es_bajo.mp3",
    "¿Tu tío es alto? No, no es alto": "audio/Tu_t_o_es_alto_No_no_es_alto-1.mp3"
  };
  for (const [phrase, filename] of Object.entries(expected)) {
    assert.equal(recordings[phrase], filename);
    assert.ok(fs.existsSync(path.join(root, filename)), filename);
  }
});

test("las grabaciones configuradas existen y cubren el vocabulario de cada parte", () => {
  const settings = vm.runInNewContext(`${read("adjetivos-audio.js")}\nADJETIVOS_GRABACIONES`);
  const helpers = loadHelpers();
  for (const activity of activities) for (const part of activity.parts) {
    for (const entry of helpers.vocabularyCards(part)) assert.ok(settings[entry.term], entry.term);
    for (const [sentence] of part.sentences) {
      if (sentence !== "Mis amigas son altas y delgadas") assert.ok(settings[sentence], sentence);
    }
  }
  for (const filename of Object.values(settings)) assert.ok(fs.existsSync(path.join(root, filename)), filename);
  assert.match(read(".github/workflows/pages.yml"), /cp \.\/\*\.mp3 dist\//);
  assert.match(read("adjetivos.html"), /adjetivos-audio\.js/);
});

test("solo permite empezar después de escuchar todas las grabaciones", async () => {
  const {Audio, instances} = audioStub();
  const helpers = loadHelpers(Audio);
  const entries = [{term:"grande"}, {term:"pequeño"}, {term:"pequeña"}];
  const controls = entries.map(() => fakeElement("button"));
  const start = fakeElement("button");
  const status = fakeElement("p");
  helpers.configureVocabularyAudio(entries, controls, start, status, {
    grande:["grande.mp3"], pequeño:["pequeño.mp3"], pequeña:["pequeña.mp3"]
  });
  assert.equal(start.disabled, true);
  const first = controls[0].listeners.click();
  assert.equal(instances[0].playbackRate, 1);
  assert.equal(start.disabled, true);
  instances[0].emit("ended");
  await first;
  assert.equal(start.disabled, true);
  const second = controls[1].listeners.click();
  instances[1].emit("ended");
  await second;
  assert.equal(start.disabled, true);
  const third = controls[2].listeners.click();
  instances[2].emit("ended");
  await third;
  assert.equal(start.disabled, false);
  assert.equal(start.textContent, "Empezar");
});

test("las formas masculinas y femeninas aparecen en tarjetas separadas", () => {
  const helpers = loadHelpers();
  const cards = helpers.vocabularyCards(activities[0].parts[0]);
  assert.deepEqual(Array.from(cards, card => card.term), [
    "grande", "pequeño", "pequeña", "alto", "alta", "bajo", "baja"
  ]);
  assert.equal(cards[1].meaning, "small");
  assert.equal(cards[2].meaning, "small");
  const colors = helpers.vocabularyCards(activities[1].parts[3]);
  assert.deepEqual(Array.from(colors.slice(-2), card => card.term), ["café", "marrón"]);
});

test("las tarjetas muestran traducción y permiten empezar mientras faltan audios", () => {
  const helpers = loadHelpers(undefined, {search:"?actividad=1"});
  helpers.renderIntro(0);
  const intro = helpers.root.children[1];
  const cards = intro.children[2].children;
  assert.equal(cards.length, 7);
  assert.equal(cards[1].children[1].children[0].textContent, "pequeño");
  assert.equal(cards[1].children[1].children[1].textContent, "small");
  assert.ok(cards.every(card => card.disabled));
  assert.notEqual(helpers.root.children[2].children[0].disabled, true);
});

test("las tarjetas activan la escucha obligatoria con las grabaciones existentes", async () => {
  const {Audio, instances} = audioStub();
  const recordings = Object.fromEntries(["grande", "pequeño", "pequeña", "alto", "alta", "bajo", "baja"].map(term => [term, `${term}.mp3`]));
  const helpers = loadHelpers(Audio, {search:"?actividad=1", recordings});
  helpers.renderIntro(0);
  const cards = helpers.root.children[1].children[2].children;
  const start = helpers.root.children[2].children[0];
  assert.equal(start.disabled, true);
  for (const card of cards) {
    const pending = card.listeners.click();
    instances.at(-1).emit("ended");
    await pending;
  }
  assert.equal(start.disabled, false);
  assert.equal(instances[1].src, encodeURIComponent("pequeño.mp3"));
});

test("los ejercicios de escucha usan grabaciones sin revelar la frase", () => {
  const {Audio, instances} = audioStub();
  const recordings = {"Nuestra familia es grande":"familia.mp3", "Mi perro es pequeño":"perro.mp3"};
  const helpers = loadHelpers(Audio, {search:"?actividad=1", recordings});
  helpers.startPart(0);
  const choices = helpers.root.children[3].children[0].children;
  choices.find(choice => choice.textContent === "Our family is big").listeners.click();
  helpers.root.children[4].children[1].children[0].listeners.click();
  assert.equal(instances[0].src, "familia.mp3");
  helpers.root.children[4].children[1].children[0].listeners.click();
  assert.equal(instances[0].paused, true);
  assert.equal(helpers.root.children[1].textContent, "¿Qué escuchas?");
  const prompt = helpers.root.children[2];
  assert.equal(prompt.textContent, "");
  prompt.children[0].listeners.click();
  assert.equal(instances[1].src, "perro.mp3");
});

test("comprobar reproduce el sonido correspondiente al acierto o error", () => {
  const notes = [];
  let contexts = 0;
  class AudioContext {
    constructor() { contexts++; this.currentTime = 0; this.destination = {}; }
    createOscillator() {
      const oscillator = {frequency:{}, connect(){}, start(){ notes.push([this.type, this.frequency.value]); }, stop(){}};
      return oscillator;
    }
    createGain() { return {gain:{setValueAtTime(){}, exponentialRampToValueAtTime(){}}, connect(){}}; }
  }
  const helpers = loadHelpers(undefined, {search:"?actividad=1", AudioContext});
  for (const [answer, expected] of [
    ["Our family is big", [["sine", 523.25], ["sine", 659.25], ["sine", 783.99]]],
    ["My dog is small", [["triangle", 233.08], ["triangle", 185]]]
  ]) {
    helpers.startPart(0);
    const choices = helpers.root.children[3].children[0].children;
    choices.find(choice => choice.textContent === answer).listeners.click();
    helpers.root.children[4].children[1].children[0].listeners.click();
    assert.deepEqual(notes.splice(0), expected);
    assert.equal(helpers.root.children[4].children[0].children[0].textContent, answer === "Our family is big" ? "¡Correcto!" : "Respuesta correcta:");
  }
  assert.equal(contexts, 1);
});

test("se puede continuar si el navegador no admite el sonido", () => {
  const helpers = loadHelpers(undefined, {search:"?actividad=1"});
  helpers.startPart(0);
  const choices = helpers.root.children[3].children[0].children;
  choices.find(choice => choice.textContent === "Our family is big").listeners.click();
  const check = helpers.root.children[4].children[1].children[0];
  check.listeners.click();
  assert.equal(helpers.root.children[4].children[0].children[0].textContent, "¡Correcto!");
  assert.equal(check.textContent, "Continuar");
});

test("los corazones coinciden con La familia y muestran vidas perdidas y progreso", () => {
  const helpers = loadHelpers(undefined, {search:"?actividad=1"});
  helpers.renderIntro(0);
  let hearts = helpers.root.children[0].children[2];
  const familyHeart = read("familia-2.html").match(/const HEART = '.*?<path fill="currentColor" d="([^"]+)"/)[1];
  assert.equal(hearts.attributes["aria-label"], "Vidas: 4");
  assert.equal(hearts.children.length, 4);
  assert.equal(hearts.children[0].children[0].attributes.d, familyHeart);
  assert.ok(hearts.children.every(heart => heart.attributes.class === "heart-active"));
  helpers.startPart(0);
  let bar = helpers.root.children[0];
  assert.equal(bar.children[1].attributes["aria-valuenow"], "0");
  assert.equal(bar.children[2].textContent, "1/10");
  helpers.root.children[3].children[0].children.find(choice => choice.textContent === "My dog is small").listeners.click();
  const check = helpers.root.children[4].children[1].children[0];
  check.listeners.click();
  hearts = bar.children[3];
  assert.equal(hearts.attributes["aria-label"], "Vidas: 3");
  assert.deepEqual(hearts.children.map(heart => heart.attributes.class), ["heart-active", "heart-active", "heart-active", "heart-lost"]);
  check.listeners.click();
  bar = helpers.root.children[0];
  assert.equal(bar.children[1].attributes["aria-valuenow"], "1");
  assert.equal(bar.children[1].children[0].style.width, "10%");
  assert.equal(bar.children[2].textContent, "2/10");
});

test("el resumen conserva estudiante, partes y resultado en filas", () => {
  const helpers = loadHelpers(undefined, {search:"?actividad=1"});
  helpers.renderSummary();
  const screen = helpers.root.children[0];
  const rows = screen.children[2].children;
  assert.equal(rows[0].children[0].textContent, "Estudiante");
  assert.equal(rows[0].children[1].textContent, "Estudiante");
  assert.equal(rows[1].children[0].textContent, "Parte 1");
  assert.equal(rows[1].children[1].textContent, "Pendiente");
  assert.equal(rows[6].children[0].textContent, "Promedio");
  assert.equal(rows[7].children[0].textContent, "Resultado");
  assert.equal(rows[8].children[0].textContent, "Fecha");
});

test("los archivos ausentes o que fallan no desbloquean la parte", async () => {
  const {Audio, instances} = audioStub();
  const helpers = loadHelpers(Audio);
  const entries = [{term:"alto"}, {term:"bajo"}];
  const controls = entries.map(() => fakeElement("button"));
  const start = fakeElement("button");
  const status = fakeElement("p");
  helpers.configureVocabularyAudio(entries, controls, start, status, {alto:["alto.mp3"]});
  await controls[1].listeners.click();
  assert.match(status.textContent, /Falta la grabación/);
  const playback = controls[0].listeners.click();
  instances[0].emit("error");
  await playback;
  assert.match(status.textContent, /No se pudo reproducir/);
  assert.equal(start.disabled, true);
});

test("un fallo al iniciar el audio permite volver a intentarlo", async () => {
  const {Audio, instances} = audioStub();
  let first = true;
  Audio.prototype.play = function() {
    if (first) { first = false; return Promise.reject(new Error("Reproducción rechazada")); }
    return Promise.resolve();
  };
  const helpers = loadHelpers(Audio);
  const control = fakeElement("button");
  const start = fakeElement("button");
  const status = fakeElement("p");
  helpers.configureVocabularyAudio([{term:"alto"}], [control], start, status, {alto:["alto.mp3"]});
  await control.listeners.click();
  assert.match(status.textContent, /No se pudo reproducir/);
  assert.equal(start.disabled, true);
  const retry = control.listeners.click();
  instances[1].emit("ended");
  await retry;
  assert.equal(start.disabled, false);
});

test("salir de la introducción cancela el audio y no marca la palabra como escuchada", async () => {
  const {Audio, instances} = audioStub();
  const helpers = loadHelpers(Audio);
  const control = fakeElement("button");
  const start = fakeElement("button");
  helpers.configureVocabularyAudio([{term:"alto"}], [control], start, fakeElement("p"), {alto:["alto.mp3"]});
  const playback = control.listeners.click();
  helpers.show(fakeElement("p"));
  await playback;
  assert.equal(instances[0].paused, true);
  assert.equal(start.disabled, true);
});

test("las pistas cubren formas y se pueden abrir con un toque", () => {
  const helpers = loadHelpers();
  for (const [term, expected] of [
    ["pequeño/a", ["pequeño", "pequeña", "pequeños", "pequeñas"]],
    ["trabajador/a", ["trabajador", "trabajadora", "trabajadores", "trabajadoras"]],
    ["muchos/as", ["muchos", "muchas"]],
    ["joven", ["joven", "jóvenes"]],
    ["café/marrón", ["café", "cafés", "marrón", "marrones"]]
  ]) assert.deepEqual(Array.from(helpers.variants(term)), expected);
  const annotated = helpers.annotate("Mis amigas son altas.", activities[0].parts[0]);
  const hint = annotated.children.find(child => child.className === "vocab-hint");
  assert.ok(hint);
  assert.equal(hint.children[1].textContent, "tall");
  assert.equal(hint.attributes["aria-expanded"], "false");
  hint.listeners.click();
  assert.equal(hint.attributes["aria-expanded"], "true");
});

test("las respuestas aceptan puntuación, acentos y colores equivalentes", () => {
  const helpers = loadHelpers();
  assert.equal(helpers.normalize("¿Mi mamá es alta?"), helpers.normalize("mi mama es alta"));
  assert.ok(helpers.alternatives("Mi perro tiene el pelo marrón").includes("Mi perro tiene el pelo café"));
  assert.ok(helpers.alternatives("Mi perro tiene los ojos cafés").includes("Mi perro tiene los ojos marrones"));
});

test("las traducciones aclaran el género cuando el inglés no lo indica", () => {
  const helpers = loadHelpers();
  assert.match(helpers.clarifyGender("My friend is nice", "Mi amiga es simpática"), /female friend/);
  assert.match(helpers.clarifyGender("My cousins are tall", "Mis primos son altos"), /male or mixed cousins/);
  assert.equal(helpers.clarifyGender("My mother is nice", "Mi madre es simpática"), "My mother is nice");
});

test("todos los ejercicios de audio tienen una alternativa escrita", () => {
  const helpers = loadHelpers();
  for (const activity of activities) for (const part of activity.parts) for (const item of part.items) {
    if (item.type === "listen") assert.ok(item.audio && item.options.includes(item.answer));
    if (item.type === "dictation") assert.ok(helpers.translationFor(item, part));
  }
  assert.doesNotMatch(read("adjetivos.js"), /speechSynthesis|SpeechSynthesisUtterance/);
});
