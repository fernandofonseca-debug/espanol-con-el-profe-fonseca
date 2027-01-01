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
    tag, children:[], attributes:{}, listeners:{},
    classList:{add(){}},
    append(...children) { this.children.push(...children); },
    replaceChildren(...children) { this.children = children; },
    setAttribute(name, value) { this.attributes[name] = value; },
    getAttribute(name) { return this.attributes[name]; },
    addEventListener(name, callback) { this.listeners[name] = callback; }
  };
}

function loadHelpers(Audio) {
  const app = fakeElement("main");
  const document = {
    getElementById: () => app,
    createElement: tag => fakeElement(tag),
    createTextNode: text => ({textContent:text})
  };
  return vm.runInNewContext(`${read("adjetivos.js")}\n({variants, vocabulary, annotate, normalize, alternatives, translationFor, clarifyGender, configureVocabularyAudio, show})`, {
    document, location:{search:"?actividad=0"}, window:{scrollTo(){}},
    URLSearchParams, ADJETIVOS_BORRADOR:activities, ADJETIVOS_VOCAB_AUDIO:{},
    Audio, console:{error(){}}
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
    assert.match(html, new RegExp(`data-href="adjetivos.html\\?actividad=${index}"`));
    if (index > 1) assert.match(html, new RegExp(`data-requires="adjetivos-${index - 1}"`));
  }
  for (const file of ["adjetivos.html", "adjetivos.css", "adjetivos.js", "adjetivos-audio.js", "adjetivos-borrador.js"]) {
    assert.ok(read(".github/workflows/pages.yml").includes(file), file);
  }
});

test("la escucha obligatoria está desactivada hasta configurar una parte", () => {
  const settings = vm.runInNewContext(`${read("adjetivos-audio.js")}\nADJETIVOS_VOCAB_AUDIO`);
  assert.equal(Object.keys(settings).length, 0);
  assert.match(read("adjetivos.html"), /adjetivos-audio\.js/);
});

test("solo permite empezar después de escuchar todas las grabaciones", async () => {
  const {Audio, instances} = audioStub();
  const helpers = loadHelpers(Audio);
  const entries = [{term:"grande"}, {term:"pequeño/a"}];
  const controls = entries.map(() => fakeElement("button"));
  const start = fakeElement("button");
  const status = fakeElement("p");
  helpers.configureVocabularyAudio(entries, controls, start, status, {
    grande:["grande.mp3"], "pequeño/a":["pequeño.mp3", "pequeña.mp3"]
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
  await Promise.resolve();
  assert.equal(start.disabled, true);
  instances[2].emit("ended");
  await second;
  assert.equal(start.disabled, false);
  assert.equal(start.textContent, "Empezar");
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
