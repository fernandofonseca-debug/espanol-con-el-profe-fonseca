const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.join(__dirname, "..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");

function element(dataset = {}, attributes = {}) {
  return {
    dataset,
    attributes,
    listeners: {},
    disabled: false,
    hidden: false,
    textContent: "",
    addEventListener(type, callback) { this.listeners[type] = callback; },
    getAttribute(name) { return this.attributes[name] ?? null; },
    setAttribute(name, value) { this.attributes[name] = value; }
  };
}

function loadHome(approved = [], failProgress = false) {
  const topic = element({}, {"aria-expanded":"false", "aria-controls":"family-activities"});
  const panel = element();
  panel.hidden = true;
  const activities = [
    element({activityId:"familia-1", href:"familia-1.html"}),
    element({activityId:"familia-2", href:"familia-2.html", requires:"familia-1", lockedLabel:"Bloqueada · Aprueba la Actividad 1"}),
    element({activityId:"familia-3", href:"familia-3.html", requires:"familia-2", lockedLabel:"Bloqueada · Aprueba la Actividad 2"}),
    element({activityId:"familia-4", href:"familia-4.html", requires:"familia-3", lockedLabel:"Bloqueada · Aprueba la Actividad 3"}),
    element({activityId:"familia-5", href:"familia-5.html", requires:"familia-4", lockedLabel:"Bloqueada · Aprueba la Actividad 4"}),
    element({activityId:"familia-6", href:"familia-6.html", requires:"familia-5", lockedLabel:"Bloqueada · Aprueba la Actividad 5"})
  ];
  const statuses = activities.map(button => element({activityStatus:button.dataset.activityId}));
  const error = element();
  const location = {href:""};
  const document = {
    querySelectorAll(selector) {
      if (selector === "[data-topic-toggle]") return [topic];
      if (selector === "[data-activity-id]") return activities;
      if (selector === "[data-activity-status]") return statuses;
      throw new Error(`Unexpected selector: ${selector}`);
    },
    getElementById(id) {
      if (id === "family-activities") return panel;
      if (id === "progress-error") return error;
      throw new Error(`Unexpected element id: ${id}`);
    }
  };
  const progresoFamilia = {
    isApproved(id) {
      if (failProgress) throw new Error("Progreso no disponible");
      return approved.includes(id);
    }
  };
  vm.runInNewContext(read("temas.js"), {document, progresoFamilia, window:{location}, console:{error(){}}});
  return {topic, panel, activities, statuses, error, location};
}

test("the centered home includes the family topic and all six activities", () => {
  const html = read("index.html");
  assert.match(html, /class="topic-home"/);
  assert.match(html, /id="family-topic"[^>]*aria-expanded="false"/);
  assert.match(html, /id="family-activities"[^>]*hidden/);
  assert.doesNotMatch(html, /sidebar|role-switch|id="app"/);
  for (const title of ["Actividad 1: Vocabulario", "Actividad 2: Esta es mi familia", "Actividad 3: Mi familia y tu familia", "Actividad 4: Nuestras mascotas", "Actividad 5: Familia y amigos", "Actividad 6: Repaso de la familia"]) {
    assert.ok(html.includes(title), title);
  }
  assert.match(read(".github/workflows/pages.yml"), /temas\.js/);
  assert.match(read("styles.css"), /\.topic-home\s*\{[^}]*justify-content:\s*center/);
  assert.match(read("styles.css"), /\.topic-page\s*\{[^}]*background:\s*#131F24/);
  assert.match(read("familia-3.html"), /--bg:#131F24/);
  assert.match(html, /href="styles\.css\?v=7"/);
});

test("topics are ordered and expand independently", () => {
  const html = read("index.html");
  const topics = [
    ["Adjetivos descriptivos", "adjectives-activities"],
    ['Verbos "-er" / "-ir"', "verbs-activities"],
    ['Expresiones con "tener"', "tener-activities"],
    ["Los pasatiempos", "hobbies-activities"],
    ['El verbo "ir a"', "ir-a-activities"],
    ["Verbos de cambio radical", "stem-changing-activities"],
    ['El verbo "gustar"', "gustar-activities"],
    ['Verbos irregulares "yo"', "irregular-yo-activities"],
    ["Presente progresivo", "present-progressive-activities"]
  ];
  let previous = html.indexOf("La familia");
  for (const [title, panelId] of topics) {
    const position = html.indexOf(title);
    assert.ok(position > previous, title);
    previous = position;
    assert.match(html, new RegExp(`aria-controls="${panelId}" data-topic-toggle`));
    if (panelId !== "adjectives-activities") assert.match(html, new RegExp(`id="${panelId}" hidden><p class="topic-coming-soon">`));
  }
  assert.equal((html.match(/data-activity-id=/g) || []).length, 11);

  const allTopics = [["La familia", "family-activities"], ...topics];
  const toggles = allTopics.map(([, id]) => element({}, {"aria-expanded":"false", "aria-controls":id}));
  const panels = Object.fromEntries(allTopics.map(([, id]) => [id, {...element(), hidden:true}]));
  const document = {
    querySelectorAll: selector => selector === "[data-topic-toggle]" ? toggles : [],
    getElementById: id => panels[id] || element()
  };
  vm.runInNewContext(read("temas.js"), {document, progresoFamilia:{}, window:{location:{}}, console});
  toggles[0].listeners.click();
  for (let i = 1; i < toggles.length; i++) {
    const panel = panels[allTopics[i][1]];
    toggles[i].listeners.click();
    assert.equal(toggles[i].attributes["aria-expanded"], "true");
    assert.equal(panel.hidden, false);
    assert.equal(panels["family-activities"].hidden, false);
    toggles[i].listeners.click();
    assert.equal(toggles[i].attributes["aria-expanded"], "false");
    assert.equal(panel.hidden, true);
  }
});

test("the family topic expands and activity buttons respect prerequisite approvals", () => {
  const home = loadHome(["familia-1"]);
  home.topic.listeners.click();
  assert.equal(home.topic.attributes["aria-expanded"], "true");
  assert.equal(home.panel.hidden, false);
  assert.equal(home.activities[0].disabled, false);
  assert.equal(home.activities[1].disabled, false);
  assert.equal(home.activities[2].disabled, true);
  assert.equal(home.statuses[0].textContent, "Aprobada · Puedes repetirla");
  assert.equal(home.statuses[1].textContent, "Disponible");
  assert.equal(home.statuses[2].textContent, "Bloqueada · Aprueba la Actividad 2");
  home.activities[1].listeners.click();
  assert.equal(home.location.href, "familia-2.html");
  home.activities[2].listeners.click();
  assert.equal(home.location.href, "familia-2.html");
});

test("activity six unlocks only after activity five is approved", () => {
  const locked = loadHome(["familia-4"]);
  assert.equal(locked.activities[5].disabled, true);
  assert.equal(locked.statuses[5].textContent, "Bloqueada · Aprueba la Actividad 5");
  const unlocked = loadHome(["familia-5"]);
  assert.equal(unlocked.activities[5].disabled, false);
  unlocked.activities[5].listeners.click();
  assert.equal(unlocked.location.href, "familia-6.html");
});

test("progress failures are visible and do not disable the first activity", () => {
  const home = loadHome([], true);
  assert.equal(home.error.hidden, false);
  assert.equal(home.error.textContent, "Progreso no disponible");
  assert.equal(home.activities[0].disabled, false);
  assert.equal(home.activities[1].disabled, true);
  home.activities[0].listeners.click();
  assert.equal(home.location.href, "familia-1.html");
});
