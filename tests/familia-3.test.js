const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.join(__dirname, "..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");
const {sections, items} = vm.runInNewContext(read("familia-3-data.js") + "\n({sections:SECTIONS, items:ITEMS})");

test("activity three has five progressive parts of ten answerable exercises", () => {
  assert.equal(sections.length, 5);
  assert.equal(items.length, 50);
  for (const item of items) {
    if (item.options) assert.ok(item.options.includes(item.answer));
    if (item.type === "match") {
      assert.equal(new Set(item.pairs.map(pair => pair[0])).size, item.pairs.length);
      assert.equal(new Set(item.pairs.map(pair => pair[1])).size, item.pairs.length);
    }
    if (item.type === "write") assert.ok(item.q && item.answer);
  }
  for (const term of ["novio", "novia", "cuñado", "cuñada", "suegro", "suegra", "tienes"]) {
    assert.ok(sections.some(section => JSON.stringify(section).includes(term)), term);
  }
  const integrated = JSON.stringify(items.slice(40));
  assert.match(integrated, /también/);
  assert.match(integrated, /solamente/);
  assert.ok(items.slice(40).filter(item => item.type === "write" || item.type === "dictation").length >= 4);
  assert.doesNotMatch(JSON.stringify({sections, items}), /en realidad/i);
});

test("third activity requires completion of the second and keeps its scores separate", () => {
  const saved = new Map();
  const localStorage = {getItem: key => saved.get(key) ?? null, setItem: (key, value) => saved.set(key, value)};
  const progress = vm.runInNewContext(read("progreso-familia.js") + "\nprogresoFamilia", {localStorage, console});
  const second = progress.section("familia-2");
  Object.assign(second.done, {s1:70, s2:70, s3:70, s4:70, s5:69});
  progress.saveSection("familia-2", second);
  assert.equal(progress.isApproved("familia-2"), false);
  second.done.s5 = 70;
  progress.saveSection("familia-2", second);
  assert.equal(progress.isApproved("familia-2"), true);
  const third = progress.section("familia-3");
  assert.equal(Object.keys(third.done).length, 0);
  third.done.s1 = 90;
  progress.saveSection("familia-3", third);
  assert.equal(progress.section("familia-2").done.s5, 70);
  assert.equal(progress.section("familia-3").done.s1, 90);
  const html = read("familia-3.html");
  assert.match(html, /isApproved\("familia-2"\)/);
  assert.match(html, /section\("familia-3"\)/);
  assert.match(read(".github/workflows/pages.yml"), /familia-3\.html familia-3-data\.js/);
});

test("fill exercises hide the sentence audio until the answer is checked", () => {
  const fills = items.filter(item => item.type === "fill");
  assert.ok(fills.length);
  for (const item of fills) {
    assert.equal(item.noPromptAudio, true, item.before);
    assert.equal(item.audio, undefined, item.before);
    assert.notEqual(item.noCheckAudio, true, item.before);
  }
});

test("the third exercise practices solamente", () => {
  assert.equal(items[2].en, "I only have one sister.");
  assert.equal(items[2].answer, "Yo solamente tengo una hermana");
});

test("the fifth exercise asks students to identify the spoken question", () => {
  const item = items[4];
  assert.equal(item.type, "listen");
  assert.equal(item.audio, "¿Tienes novia?");
  assert.equal(item.answer, item.audio);
  assert.ok(item.options.includes(item.answer));
});

test("the first part's chat asks who she is", () => {
  const item = items[9];
  assert.equal(item.who, "Pedro");
  assert.equal(item.says, "¿Quién es ella?");
  assert.equal(item.answer, "Ella es mi novia.");
  assert.ok(item.options.includes(item.answer));
  assert.ok(item.options.includes("Él es mi novio."));
});

test("the part four girlfriend question is asked by Diego", () => {
  const item = items.slice(30, 40).find(item => item.type === "chat" && item.says === "¿Tienes una novia?");
  assert.ok(item);
  assert.equal(item.who, "Diego");
});

test("the first part uses the supplied recordings", () => {
  const html = read("familia-3.html");
  const map = vm.runInNewContext(`(${html.match(/const AUDIO_FILE = (\{[\s\S]*?\n\};)/)[1].slice(0, -1)})`);
  const recordings = {
    "ella es mi novia":"Ella_es_mi_novia.mp3", "él es mi novio":"l_es_mi_novio.mp3",
    "tienes novia":"Tienes_novia.mp3", "tiene novia":"Tiene_novia.mp3", "tienes novio":"Tienes_novio.mp3",
    "tienes una hermana":"Tienes_una_hermana.mp3", "quién es ella":"Qui_n_es_ella-1.mp3",
    "yo solamente tengo una hermana":"Yo_solamente_tengo_una_hermana.mp3",
    "pedro y rosa son mis abuelos":"Pedro_y_Rosa_son_mis_abuelos.mp3",
    "ana es mi hermana":"Ana_es_mi_hermana.mp3",
    "tu":"tu.mp3", "mis":"mis.mp3", "tus":"tus.mp3",
    "la novia":"la_novia.mp3", "el novio":"el_novio.mp3", "novia":"novia.mp3", "novio":"novio.mp3"
  };
  for (const [phrase, file] of Object.entries(recordings)) {
    assert.equal(map[phrase], file);
    assert.ok(fs.existsSync(path.join(root, "audio", file)), file);
  }
});

test("the third part uses the supplied recordings", () => {
  const html = read("familia-3.html");
  const map = vm.runInNewContext(`(${html.match(/const AUDIO_FILE = (\{[\s\S]*?\n\};)/)[1].slice(0, -1)})`);
  const recordings = {
    "el suegro":"el_suegro.mp3", "la suegra":"la_suegra.mp3",
    "qué significa el suegro":"Qu_significa_el_suegro.mp3",
    "la madre de mi esposa es mi suegra":"La_madre_de_mi_esposa_es_mi_suegra.mp3",
    "el padre de mi esposo es mi suegro":"El_padre_de_mi_esposo_es_mi_suegro.mp3",
    "mi suegra tiene una hija":"Mi_suegra_tiene_una_hija.mp3",
    "él es mi suegro":"l_es_mi_suegro.mp3",
    "mi suegra tiene dos hijos":"Mi_suegra_tiene_dos_hijos.mp3",
    "mi cuñado también tiene una hija":"Mi_cu_ado_tambi_n_tiene_una_hija.mp3",
    "mi suegro tiene un hijo":"Mi_suegro_tiene_un_hijo.mp3"
  };
  for (const [phrase, file] of Object.entries(recordings)) {
    assert.equal(map[phrase], file);
    assert.ok(fs.existsSync(path.join(root, "audio", file)), file);
  }
});

test("the fourth part uses the supplied recordings", () => {
  const html = read("familia-3.html");
  const map = vm.runInNewContext(`(${html.match(/const AUDIO_FILE = (\{[\s\S]*?\n\};)/)[1].slice(0, -1)})`);
  const recordings = {
    "tu madre es de méxico":"Tu_madre_es_de_M_xico.mp3",
    "tu hermano":"tu_hermano.mp3",
    "tus hermanos":"tus_hermanos.mp3",
    "tus hermanos estudian en la universidad":"Tus_hermanos_estudian_en_la_universidad.mp3",
    "¿es ella tu hermana?":"Es_ella_tu_hermana.mp3",
    "¿son ellos tus hermanos?":"Son_ellos_tus_hermanos.mp3",
    "qué significa tienes":"Qu_significa_tienes.mp3",
    "¿tú tienes un cuñado?":"T_tienes_un_cu_ado.mp3",
    "¿tienes una novia?":"Tienes_una_novia.mp3",
    "sí, tengo una novia.":"S_tengo_una_novia.mp3",
    "sí, tiene una novia.":"S_tiene_una_novia.mp3",
    "es tu hermana.":"es_tu_hermana.mp3",
    "tus suegros son mis abuelos":"tus_suegros_son_mis_abuelos.mp3",
    "suegros":"suegros.mp3",
    "¿tienes un hermano?":"Tienes_un_hermano.mp3",
    "¿tienes una cuñada?":"Tienes_una_cu_ada.mp3",
    "¿tienes un cuñado?":"Tienes_un_cu_ado.mp3",
    "¿tiene una cuñada?":"Tiene_una_cu_ada.mp3",
    "sí, solamente tengo una hermana.":"S_solamente_tengo_una_hermana.mp3",
    "es mi suegro.":"Es_mi_suegro.mp3",
    "mi hermano tiene una hija.":"Mi_hermano_tiene_una_hija.mp3"
  };
  const normalize = text => text.toLowerCase().replace(/[¿?¡!.,\u201C\u201D\u0022\u2192]/g, " ").replace(/\s+/g, " ").trim();
  for (const [phrase, file] of Object.entries(recordings)) {
    assert.equal(map[normalize(phrase)], file);
    assert.ok(fs.existsSync(path.join(root, "audio", file)), file);
  }
});

test("the fifth part uses the supplied recordings", () => {
  const html = read("familia-3.html");
  const map = vm.runInNewContext(`(${html.match(/const AUDIO_FILE = (\{[\s\S]*?\n\};)/)[1].slice(0, -1)})`);
  const normalize = vm.runInNewContext(html.match(/const akey = (.*?); const clip/)[1]);
  const recordings = {
    "Yo tengo una hermana. Ella tiene un esposo.":"Yo_tengo_una_hermana._Ella_tiene_un_esposo.mp3",
    "Yo tengo una cuñada. ¿Y tú?":"Yo_tengo_una_cu_ada._Y_t.mp3",
    "Yo también tengo una cuñada.":"Yo_tambi_n_tengo_una_cu_ada.mp3",
    "Es mi suegra.":"Es_mi_suegra.mp3",
    "Ella tiene un cuñado.":"Ella_tiene_un_cu_ado.mp3",
    "¿Son ellos tus suegros?":"Son_ellos_tus_suegros.mp3",
    "Mi cuñada tiene una hija.":"Mi_cu_ada_tiene_una_hija.mp3",
    "Mi cuñada tiene un hijo.":"Mi_cu_ada_tiene_un_hijo.mp3",
    "Mi cuñada tiene una hermana.":"Mi_cu_ada_tiene_una_hermana.mp3",
    "¿Tienes una suegra?":"Tienes_una_suegra.mp3",
    "¿Quién es la madre de tu esposo?":"Qui_n_es_la_madre_de_tu_esposo.mp3"
  };
  for (const [phrase, file] of Object.entries(recordings)) {
    assert.equal(map[normalize(phrase)], file);
    assert.ok(fs.existsSync(path.join(root, "audio", file)), file);
  }
});

test("the second part uses the supplied recordings", () => {
  const html = read("familia-3.html");
  const map = vm.runInNewContext(`(${html.match(/const AUDIO_FILE = (\{[\s\S]*?\n\};)/)[1].slice(0, -1)})`);
  const recordings = {
    "el cuñado":"el_cuñado.mp3", "cuñado":"cuñado.mp3",
    "la cuñada":"la_cuñada.mp3", "cuñada":"cuñada.mp3",
    "suegro":"suegro.mp3", "suegra":"suegra.mp3",
    "ella es mi cuñada":"Ella_es_mi_cuñada.mp3", "es mi cuñada":"Es_mi_cuñada.mp3",
    "el esposo de mi hermana es mi cuñado":"El_esposo_de_mi_hermana_es_mi_cuñado.mp3",
    "la esposa de mi hermano es mi cuñada":"La_esposa_de_mi_hermano_es_mi_cuñada.mp3",
    "yo también tengo un cuñado":"Yo_tambi_n_tengo_un_cuñado.mp3",
    "yo también tengo un hermano":"Yo_tambi_n_tengo_un_hermano.mp3",
    "yo solamente tengo una cuñada":"Yo_solamente_tengo_una_cuñada.mp3",
    "sí solamente tengo una":"S_solamente_tengo_una.mp3"
  };
  for (const [phrase, file] of Object.entries(recordings)) {
    assert.equal(map[phrase], file);
    assert.ok(fs.existsSync(path.join(root, "audio", file)), file);
  }
});
