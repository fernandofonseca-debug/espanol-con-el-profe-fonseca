const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");

const root = path.join(__dirname, "..");
const progressScript = fs.readFileSync(path.join(root, "progreso-familia.js"), "utf8");
const contentScript = fs.readFileSync(path.join(root, "familia-2-data.js"), "utf8");

function storage(initial = {}) {
  const entries = new Map(Object.entries(initial));
  return {
    getItem: key => entries.has(key) ? entries.get(key) : null,
    setItem: (key, value) => entries.set(key, value)
  };
}

function progress(localStorage) {
  return vm.runInNewContext(progressScript + "\nprogresoFamilia", {localStorage, console:{error(){}}});
}

test("migrates the first section without applying obsolete section-two scores", () => {
  const old = {name:"Estudiante", xp:40, done:{s1:70,s2:80,s3:90,s4:100,s5:70}, dates:{s1:"2026-12-01"}};
  const priorSecond = JSON.stringify({done:{s1:100}});
  const local = storage({"hola-es":JSON.stringify(old), "hola-es-2":priorSecond});
  const api = progress(local);
  assert.equal(api.isApproved("familia-1"), true);
  assert.equal(api.approvedCount(), 1);
  assert.equal(api.section("familia-2").name, "Estudiante");
  assert.equal(api.section("familia-2").done.s1, undefined);
  assert.equal(local.getItem("hola-es-2"), priorSecond);
});

test("saving either section preserves the other section and shared identity", () => {
  const local = storage();
  const api = progress(local);
  const first = api.section("familia-1");
  first.name = "Estudiante";
  first.done.s1 = 80;
  api.saveSection("familia-1", first);
  const second = api.section("familia-2");
  second.done.s1 = 70;
  api.saveSection("familia-2", second);
  first.done.s2 = 90;
  api.saveSection("familia-1", first);
  const saved = JSON.parse(local.getItem("profe-fonseca"));
  assert.equal(saved.name, "Estudiante");
  assert.equal(saved.done["familia-1"].s2, 90);
  assert.equal(saved.done["familia-2"].s1, 70);
});

test("the new adjective activity requires new scores without deleting old results", () => {
  const old = {s1:100,s2:100,s3:100,s4:100,s5:100};
  const local = storage({"profe-fonseca":JSON.stringify({name:"Estudiante",done:{"adjetivos-1":old,"adjetivos-1-v2":old},dates:{"adjetivos-1":{s1:"2026-12-01"},"adjetivos-1-v2":{s1:"2027-01-01"}}})});
  const api = progress(local);
  assert.equal(api.isApproved("adjetivos-1"), false);
  const revised = api.section("adjetivos-1-v3");
  assert.equal(revised.name, "Estudiante");
  assert.deepEqual(Object.keys(revised.done), []);
  Object.assign(revised.done, {s1:70,s2:70,s3:70,s4:70,s5:70});
  api.saveSection("adjetivos-1-v3", revised);
  assert.equal(api.isApproved("adjetivos-1"), true);
  const saved = JSON.parse(local.getItem("profe-fonseca"));
  assert.deepEqual(saved.done["adjetivos-1"], old);
  assert.deepEqual(saved.done["adjetivos-1-v2"], old);
  assert.equal(saved.dates["adjetivos-1-v2"].s1, "2027-01-01");
  assert.equal(saved.dates["adjetivos-1"].s1, "2026-12-01");
});

test("storage errors are surfaced instead of resetting saved progress", () => {
  const local = storage({"profe-fonseca":"not-json"});
  const api = progress(local);
  assert.throws(() => api.section("familia-1"), /No se pudo leer/);
  assert.equal(local.getItem("profe-fonseca"), "not-json");
});

test("failed migration does not remove legacy progress", () => {
  const legacy = JSON.stringify({name:"Estudiante", done:{s1:80}});
  const local = {
    getItem: key => key === "hola-es" ? legacy : null,
    setItem() { throw new Error("storage unavailable"); }
  };
  assert.throws(() => progress(local).section("familia-1"), /No se pudo leer o guardar/);
  assert.equal(local.getItem("hola-es"), legacy);
});

test("section two contains five exercises of ten valid questions", () => {
  const result = vm.runInNewContext(contentScript + "\n({sections:SECTIONS, items:ITEMS})");
  assert.equal(result.sections.length, 5);
  assert.equal(result.items.length, 50);
  assert.deepEqual(Array.from(result.items.slice(0, 3), item => item.type), ["order_en", "choice", "order_en"]);
  for (const item of result.items) {
    if (item.options) assert.ok(item.options.includes(item.answer));
    if (item.type === "order_en" && item.newWord) assert.ok(item.es.includes(item.newWord));
    if (item.type === "chat") assert.ok(item.who && item.says && item.note);
  }
});

test("the solamente and también part excludes en realidad", () => {
  const {sections, items} = vm.runInNewContext(contentScript + "\n({sections:SECTIONS, items:ITEMS})");
  const part = sections[3];
  const questions = items.slice(30, 40);
  assert.equal(part.title, "Solamente y también");
  assert.equal(part.sub, "solamente, también");
  assert.deepEqual(Array.from(part.intro.words, word => word[0]), ["solamente", "también"]);
  assert.doesNotMatch(JSON.stringify({part, questions}), /en realidad|actually/i);
  assert.equal(questions[4].es, "Yo también tengo un primo.");
  assert.equal(questions[4].answer, "I also have a cousin");
  assert.equal(questions[7].answer, "Yo solamente tengo un hijo");
  assert.ok(questions.filter(item => JSON.stringify(item).includes("solamente")).length >= 4);
  assert.ok(questions.filter(item => JSON.stringify(item).includes("también")).length >= 4);
});

test("family activities and their parts use the requested navigation labels", () => {
  const first = fs.readFileSync(path.join(root, "familia-1.html"), "utf8");
  const second = fs.readFileSync(path.join(root, "familia-2.html"), "utf8");
  const third = fs.readFileSync(path.join(root, "familia-3.html"), "utf8");
  const home = fs.readFileSync(path.join(root, "index.html"), "utf8");
  for (const html of [first, second, third]) {
    assert.match(html, /id="sumBtn"[^>]*>👀 Ver mi progreso<\/button>/);
    assert.doesNotMatch(html, />Ver 👀 mi progreso/);
    assert.doesNotMatch(html, />(?!➡️\s)Ir a la actividad/);
    assert.doesNotMatch(html, />(?!⬅️\s)Regresar/);
    assert.match(html, /href="activity-ui\.css(?:\?v=2)?"/);
    assert.ok(html.indexOf('id="sumBtn"') > html.indexOf("Tus resultados se guardan"));
    assert.doesNotMatch(html, />Volver(?:\s|<)/);
    assert.doesNotMatch(html, /Sección|sección|Arma la frase/);
    assert.match(html, /title = "Escribe la frase\."/);
    assert.match(html, /activity-header/);
    assert.match(html, /activity-title/);
    assert.match(html, /<h2>Parte \$\{l\.num\}: \$\{l\.title\}<\/h2>/);
  }
  assert.match(first, /<h2 class="activity-title">Actividad 1: Vocabulario<\/h2>/);
  assert.match(second, /<h2 class="activity-title">Actividad 2: Esta es mi familia<\/h2>/);
  assert.match(first, /class="btn activity-button activity-button--primary sumbtn" id="nextBlockHome"[^>]*>➡️ Ir a la actividad 2<\/a>/);
  assert.match(second, /class="btn activity-button activity-button--primary"[^>]*>⬅️ Regresar a la Actividad 1<\/a>/);
  assert.doesNotMatch(home, />(?!➡️\s)Ir a la actividad/);
  assert.match(first, /activity-button--progress/);
  assert.match(second, /activity-button--progress/);
  assert.match(fs.readFileSync(path.join(root, "activity-ui.css"), "utf8"), /activity-button--danger/);
  const sharedCss = fs.readFileSync(path.join(root, "activity-ui.css"), "utf8");
  assert.match(sharedCss, /\.activity-button\.activity-button--progress\s*\{[^}]*background:\s*rgba\(255,\s*75,\s*75,\s*0\.12\)/);
  assert.match(first, /activity-ui\.css\?v=2/);
  assert.match(second, /activity-ui\.css\?v=2/);
  assert.doesNotMatch(second, /Five parts\./);
  assert.match(fs.readFileSync(path.join(root, ".github/workflows/pages.yml"), "utf8"), /activity-ui\.css [^\n]*dist\//);
});

test("activity two uses the same four-life limit as activity one", () => {
  const html = fs.readFileSync(path.join(root, "familia-2.html"), "utf8");
  assert.match(html, /const MAX_LIVES = 4/);
  assert.match(html, /lives = MAX_LIVES; renderHearts\(\)/);
  assert.match(html, /function renderHearts\(\)/);
  assert.match(html, /lives = Math\.max\(0, lives - 1\)/);
  assert.match(html, /if\(lives === 0\) c\.onclick = noLives/);
});

test("activity two navigation buttons have the same spacing as the parts", () => {
  const html = fs.readFileSync(path.join(root, "familia-2.html"), "utf8");
  assert.match(html, /\.path\{[^}]*gap:1rem/);
  assert.match(html, /#nextBlockHome \+ \.activity-button\{margin-top:1rem\}/);
});

test("the ninth question provides the complete sentence as audio", () => {
  const item = vm.runInNewContext(contentScript + "\nITEMS[8]");
  assert.equal(item.type, "fill");
  assert.equal(item.audio, `${item.before} ${item.answer}${item.after}`);
});

test("the fill prompt for having a brother and sister hides its audio button", () => {
  const item = vm.runInNewContext(contentScript + "\nITEMS[21]");
  assert.equal(item.type, "fill");
  assert.equal(item.before, "Yo");
  assert.equal(item.after, " un hermano y una hermana.");
  assert.equal(item.noPromptAudio, true);
  assert.equal(item.audio, undefined);
});

test("the fill prompt about grandmother's three grandchildren hides its audio button", () => {
  const item = vm.runInNewContext(contentScript + "\nITEMS[27]");
  assert.equal(item.type, "fill");
  assert.equal(item.before, "Mi abuela");
  assert.equal(item.after, " tres nietos.");
  assert.equal(item.noPromptAudio, true);
  assert.equal(item.audio, undefined);
});

test("the fill prompt about a cousin and a female cousin hides its audio button", () => {
  const item = vm.runInNewContext(contentScript + "\nITEMS[33]");
  assert.equal(item.type, "fill");
  assert.equal(item.before, "Yo tengo un primo y");
  assert.equal(item.after, " una prima.");
  assert.equal(item.noPromptAudio, true);
  assert.equal(item.audio, undefined);
});

test("the tenth question asks for the relationship using the family tree", () => {
  const item = vm.runInNewContext(contentScript + "\nITEMS[9]");
  assert.equal(item.type, "fill");
  assert.equal(item.tree, true);
  assert.equal(`${item.before} ___${item.after}`, "Sofía es ___ de Ana.");
  assert.equal(item.audio, undefined);
  assert.equal(item.suppressFx, true);
  assert.equal(item.answer, "la hija");
  assert.deepEqual(Array.from(item.options), ["la hija", "la madre", "la hermana", "la esposa"]);
});

test("the first family-tree question hides its prompt audio", () => {
  const item = vm.runInNewContext(contentScript + "\nITEMS[40]");
  assert.equal(item.type, "tree");
  assert.equal(item.q, "Identifica al esposo de Ana.");
  assert.equal(item.answer, "Luis");
  assert.equal(item.noPromptAudio, true);
  const html = fs.readFileSync(path.join(root, "familia-2.html"), "utf8");
  assert.match(html, /if\(it\.noPromptAudio\) t\.querySelectorAll\("\.passage \.spk, \.prompt \.spk"\)\.forEach\(button => button\.remove\(\)\)/);
});

test("the second family-tree question names the relationship and hides prompt audio", () => {
  const item = vm.runInNewContext(contentScript + "\nITEMS[41]");
  assert.equal(item.type, "tree");
  assert.equal(item.q, "La nieta de Pedro.");
  assert.equal(item.answer, "Sofía");
  assert.equal(item.noPromptAudio, true);
});

test("part five question four asks about an uncle's wife without audio", () => {
  const item = vm.runInNewContext(contentScript + "\nITEMS[43]");
  assert.equal(item.type, "fill");
  assert.equal(item.before, "La esposa de mi tío es mi");
  assert.equal(item.after, ".");
  assert.deepEqual(Array.from(item.options), ["tía", "abuela", "prima", "sobrina"]);
  assert.equal(item.answer, "tía");
  assert.equal(item.noPromptAudio, true);
  assert.equal(item.noCheckAudio, true);
  const html = fs.readFileSync(path.join(root, "familia-2.html"), "utf8");
  assert.match(html, /say: it\.noCheckAudio \? null : full/);
});

test("activity two part two question two is a fill-in with audio only after checking", () => {
  const item = vm.runInNewContext(contentScript + "\nITEMS[11]");
  assert.equal(item.type, "fill");
  assert.equal(item.before, "Ella");
  assert.equal(item.after, " mi abuela.");
  assert.equal(item.answer, "es");
  assert.equal(item.audio, undefined);
  assert.equal(item.noPromptAudio, true);
  const html = fs.readFileSync(path.join(root, "familia-2.html"), "utf8");
  assert.match(html, /!it\.audio && !it\.tree && !it\.noPromptAudio/);
  const audioFiles = vm.runInNewContext(`(${html.match(/const AUDIO_FILE = (\{[\s\S]*?\n\};)/)[1].slice(0, -1)})`);
  assert.equal(audioFiles["ella es mi abuela"], "Ella_es_mi_abuela.mp3");
});

test("phrase typing and word-order activities share the same instruction", () => {
  const items = vm.runInNewContext(contentScript + "\nITEMS");
  assert.ok(items.some(item => item.type === "write"));
  assert.ok(items.some(item => item.type === "order"));
  assert.ok(items.some(item => item.type === "order_en"));
  const html = fs.readFileSync(path.join(root, "familia-2.html"), "utf8");
  assert.match(html, /it\.type === "write"\)\{ title = "Escribe la frase\."/);
  assert.match(html, /it\.type === "order_en"\)\{ title = "Escribe la frase\."/);
  assert.match(html, /it\.type === "order"\) \{ title = "Escribe la frase\."/);
});

test("order-in-English exercises do not duplicate their audio prompt", () => {
  const items = vm.runInNewContext(contentScript + "\nITEMS");
  assert.equal(items[13].es, "Diego es mi primo.");
  assert.equal(items[13].type, "order_en");
  assert.equal(items[20].es, "Yo tengo una hermana.");
  assert.equal(items[20].type, "order_en");
  const html = fs.readFileSync(path.join(root, "familia-2.html"), "utf8");
  assert.match(html, /prompt\.appendChild\(spkBtn\(it\.es\)\)/);
  assert.match(html, /if\(it\.type === "order_en" \|\| h\.nextElementSibling\?\.classList\.contains\("passage"\)\) return/);
});

test("the new recordings are used in both activities and the aunt dictation", () => {
  const item = vm.runInNewContext(contentScript + "\nITEMS[18]");
  assert.equal(item.type, "dictation");
  assert.equal(item.audio, "Ella es mi tía.");
  const expected = {
    "ella es mi tía": "Ella_es_mi_t_a.mp3",
    "luis": "Luis.mp3",
    "tienen": "tienen.mp3",
    "somos": "somos.mp3",
    "soy": "soy.mp3"
  };
  for (const page of ["familia-1.html", "familia-2.html"]) {
    const html = fs.readFileSync(path.join(root, page), "utf8");
    const audioFiles = vm.runInNewContext(`(${html.match(/const AUDIO_FILE = (\{[\s\S]*?\n\};)/)[1].slice(0, -1)})`);
    for (const [phrase, file] of Object.entries(expected)) {
      if (phrase === "ella es mi tía" && page === "familia-2.html") continue;
      assert.equal(audioFiles[phrase], file);
      assert.ok(fs.existsSync(path.join(root, "audio", file)), `${file} exists`);
    }
  }
  const secondActivityHtml = fs.readFileSync(path.join(root, "familia-2.html"), "utf8");
  const secondActivityAudioFiles = vm.runInNewContext(`(${secondActivityHtml.match(/const AUDIO_FILE = (\{[\s\S]*?\n\};)/)[1].slice(0, -1)})`);
  assert.equal(secondActivityAudioFiles["ella es mi tía"], "Ella_es_mi_t_a_parte3.mp3");
  assert.ok(fs.existsSync(path.join(root, "audio", "Ella_es_mi_t_a_parte3.mp3")));
});

test("all newly uploaded recordings are mapped to existing audio files", () => {
  const html = fs.readFileSync(path.join(root, "familia-2.html"), "utf8");
  const match = html.match(/const AUDIO_FILE = (\{[\s\S]*?\n\};)/);
  assert.ok(match, "AUDIO_FILE mapping exists");
  const audioFiles = vm.runInNewContext(`(${match[1].slice(0, -1)})`);
  const expected = [
    "S_tengo_una_hermana_parte3.mp3", "Qui_n_es_ella.mp3", "esposa.mp3",
    "Ana_es_la_esposa_de_Luis.mp3", "l_es_mi_hijo.mp3", "Ella_es_mi_hermana.mp3",
    "Rosa_y_Pedro_son_mis_abuelos.mp3", "son.mp3", "Ella_es_mi_madre.mp3",
    "Ella_es_mi_abuela.mp3", "l_es_mi_t_o.mp3", "Luis_es_el_esposo_de_Ana.mp3",
    "Sof_a_es_la_nieta_de_Rosa.mp3", "Yo_tengo_un_hijo.mp3", "Ella_es_mi_hija.mp3",
    "nieto.mp3", "hijo.mp3", "esposo.mp3", "Sof_a_es_la_hija_de_ana.mp3"
  ];
  for (const file of expected) {
    assert.ok(Object.values(audioFiles).includes(file), `${file} is mapped`);
    assert.ok(fs.existsSync(path.join(root, "audio", file)), `${file} exists`);
  }
  assert.equal(audioFiles.nieto, "nieto.mp3");
  assert.equal(audioFiles.hijo, "hijo.mp3");
  assert.equal(audioFiles.esposo, "esposo.mp3");
  assert.equal(audioFiles["sofía es la hija de ana"], "Sof_a_es_la_hija_de_ana.mp3");
});

test("part three phrases and chat replies use the supplied recordings", () => {
  const items = vm.runInNewContext(contentScript + "\nITEMS");
  assert.deepEqual(Array.from(items.slice(20, 30), item => item.type), [
    "order_en", "fill", "order", "choice", "write", "listen", "order", "fill", "dictation", "chat"
  ]);
  assert.equal(items[29].says, "¿Tienes hermanos?");
  assert.ok(items[29].options.includes("Yo también soy tío."));
  assert.ok(!items[29].options.includes("Ella es mi tía."));
  const html = fs.readFileSync(path.join(root, "familia-2.html"), "utf8");
  const audioFiles = vm.runInNewContext(`(${html.match(/const AUDIO_FILE = (\{[\s\S]*?\n\};)/)[1].slice(0, -1)})`);
  const partThreeRecordings = {
    "yo tengo una hermana": "Yo_tengo_una_hermana_parte3.mp3",
    "yo tengo un hermano y una hermana": "Yo_tengo_un_hermano_y_una_hermana.mp3",
    "yo tengo dos primos": "Yo_tengo_dos_primos.mp3",
    "sí yo tengo un hijo": "S_yo_tengo_un_hijo.mp3",
    "yo tengo un tío": "Yo_tengo_un_t_o.mp3",
    "yo tengo dos hijas": "S_yo_tengo_dos_hijas.mp3",
    "mi tía tiene un hijo": "Mi_t_a_tiene_un_hijo.mp3",
    "mi abuela tiene tres nietos": "Mi_abuela_tiene_tres_nietos.mp3",
    "yo tengo una esposa": "Yo_tengo_una_esposa.mp3",
    "tienes hermanos": "Tienes_hermanos.mp3",
    "ella es mi tía": "Ella_es_mi_t_a_parte3.mp3",
    "sí tengo una hermana": "S_tengo_una_hermana_parte3.mp3",
    "es la esposa de luis": "Es_la_esposa_de_Luis.mp3"
  };
  for (const [phrase, file] of Object.entries(partThreeRecordings)) {
    assert.equal(audioFiles[phrase], file, `${phrase} uses its supplied recording`);
    assert.ok(fs.existsSync(path.join(root, "audio", file)), `${file} exists`);
  }
});

test("part four words, phrases, and chat options use the supplied recordings", () => {
  const {sections, items} = vm.runInNewContext(contentScript + "\n({sections:SECTIONS, items:ITEMS})");
  assert.equal(sections[3].title, "Solamente y también");
  const html = fs.readFileSync(path.join(root, "familia-2.html"), "utf8");
  const audioFiles = vm.runInNewContext(`(${html.match(/const AUDIO_FILE = (\{[\s\S]*?\n\};)/)[1].slice(0, -1)})`);
  const expected = {
    "ella es mi esposa": "Ella_es_mi_esposa.mp3",
    "sí solamente tengo una hija": "S_solamente_tengo_una_hija.mp3",
    "yo también soy tío": "Yo_tambi_n_soy_t_o.mp3",
    "tienes hijos": "Tienes_hijos.mp3",
    "yo solamente tengo una abuela": "Yo_solamente_tengo_una_abuela.mp3",
    "yo solamente tengo un hijo": "Yo_solamente_tengo_un_hijo.mp3",
    "yo también tengo una hermana": "Yo_tambi_n_tengo_una_hermana.mp3",
    "yo también tengo una tía": "Yo_tambi_n_tengo_una_t_a.mp3",
    "yo solamente tengo un tío": "Yo_solamente_tengo_un_t_o.mp3",
    "yo también tengo un tío": "Yo_tambi_n_tengo_un_t_o.mp3",
    "yo tengo un tío": "Yo_tengo_un_t_o.mp3",
    "yo también tengo un primo": "Yo_tambi_n_tengo_un_primo.mp3",
    "yo tengo un primo y también una prima": "Yo_tengo_un_primo_y_tambi_n_una_prima.mp3",
    "yo solamente tengo una tía": "Yo_solamente_tengo_una_t_a.mp3",
    "yo solamente tengo un hermano": "Yo_solamente_tengo_un_hermano.mp3",
    "también": "tambi_n.mp3",
    "solamente": "solamente.mp3"
  };
  for (const [phrase, file] of Object.entries(expected)) {
    assert.equal(audioFiles[phrase], file, `${phrase} uses its supplied recording`);
    assert.ok(fs.existsSync(path.join(root, "audio", file)), `${file} exists`);
  }
  assert.ok(items[39].options.includes("Ella es mi esposa."));
  assert.ok(items[39].options.includes("Yo también soy tío."));
  assert.ok(!items[39].options.includes("Yo también soy tía."));
});

test("the Carmen son question uses the four new answer choices", () => {
  const items = vm.runInNewContext(contentScript + "\nITEMS");
  const item = items[48];
  assert.equal(item.q, "¿Quién es el hijo de mi tía Carmen?");
  assert.equal(item.answer, "Ella no tiene hijos.");
  assert.deepEqual(Array.from(item.options), [
    "Ella no tiene hijos.",
    "Es Sofía.",
    "Ella también tiene una hija.",
    "Ella solamente tiene un perro."
  ]);
});

test("the Rosa chat has the four new response choices", () => {
  const items = vm.runInNewContext(contentScript + "\nITEMS");
  const item = items[49];
  assert.equal(item.who, "Diego");
  assert.equal(item.says, "¿Quién es Rosa?");
  assert.equal(item.answer, "Es mi abuela, la madre de mi padre.");
  assert.deepEqual(Array.from(item.options), [
    "Es mi abuela, la madre de mi padre.",
    "Sí, solamente tengo una tía.",
    "Yo también tengo una prima."
  ]);
});

test("part five phrases use the supplied recordings", () => {
  const html = fs.readFileSync(path.join(root, "familia-2.html"), "utf8");
  const audioFiles = vm.runInNewContext(`(${html.match(/const AUDIO_FILE = (\{[\s\S]*?\n\};)/)[1].slice(0, -1)})`);
  const expected = {
    "yo también tengo una prima": "Yo_tambi_n_tengo_una_prima.mp3",
    "sí solamente tengo una tía": "S_solamente_tengo_una_t_a.mp3",
    "es mi abuela la madre de mi padre": "Es_mi_abuela_la_madre_de_mi_padre.mp3",
    "quién es rosa": "Qui_n_es_Rosa.mp3",
    "quién es el hijo de mi tía carmen": "Qui_n_es_el_hijo_de_mi_t_a_Carmen.mp3",
    "yo tengo una familia grande": "Yo_tengo_una_familia_grande.mp3",
    "grande": "grande.mp3",
    "familia": "familia.mp3",
    "pedro es mi abuelo": "Pedro_es_mi_abuelo.mp3",
    "elena es la madre de mi abuela": "Elena_es_la_madre_de_mi_abuela.mp3",
    "rosa es la madre de ana": "Rosa_es_la_madre_de_Ana.mp3",
    "una familia pequeña": "Una_familia_peque_a.mp3",
    "una familia grande": "Una_familia_grande.mp3"
  };
  for (const [phrase, file] of Object.entries(expected)) {
    assert.equal(audioFiles[phrase], file, `${phrase} uses its supplied recording`);
    assert.ok(fs.existsSync(path.join(root, "audio", file)), `${file} exists`);
  }
});

test("the chat options use their recorded audio", () => {
  const item = vm.runInNewContext(contentScript + "\nITEMS[19]");
  assert.ok(item.options.includes("Mucho gusto."));
  assert.ok(item.options.includes("Es mi hermana, Sofía."));
  for (const page of ["familia-1.html", "familia-2.html"]) {
    const html = fs.readFileSync(path.join(root, page), "utf8");
    const audioFiles = vm.runInNewContext(`(${html.match(/const AUDIO_FILE = (\{[\s\S]*?\n\};)/)[1].slice(0, -1)})`);
    for (const [phrase, file] of Object.entries({
      "mucho gusto": "Mucho_gusto.mp3",
      "es mi hermana sofía": "Es_mi_hermana_Sof_a.mp3"
    })) {
      assert.equal(audioFiles[phrase], file);
      assert.ok(fs.existsSync(path.join(root, "audio", file)), `${file} exists`);
    }
  }
});
