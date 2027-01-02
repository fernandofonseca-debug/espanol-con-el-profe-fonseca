const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const core = require("../firebase-progreso-core.js");
const {create} = require("../firebase-progreso-sync.js");

function storage() {
  const entries = new Map();
  return {
    get length() { return entries.size; },
    key: index => [...entries.keys()][index] ?? null,
    getItem: key => entries.get(key) ?? null,
    setItem: (key, value) => entries.set(key, value),
    removeItem: key => entries.delete(key)
  };
}

function fakeFirestore() {
  const records = new Map();
  let fail = false;
  let failAfterCommit = false;
  const snapshot = key => ({
    exists: () => records.has(key),
    data: () => structuredClone(records.get(key))
  });
  return {
    records,
    doc: (_db, ...segments) => segments.join("/"),
    failNext: () => { fail = true; },
    failAfterCommit: () => { failAfterCommit = true; },
    getDocFromServer: async key => snapshot(key),
    async runTransaction(_db, callback) {
      if (fail) { fail = false; throw new Error("offline"); }
      const writes = [];
      await callback({
        get: async key => snapshot(key),
        set: (key, value) => writes.push(() => records.set(key, structuredClone(value))),
        update: (key, field, value) => writes.push(() => records.set(key, {...records.get(key), [field]:structuredClone(value)}))
      });
      writes.forEach(write => write());
      if (failAfterCommit) { failAfterCommit = false; throw new Error("respuesta perdida"); }
    }
  };
}

function client(uid, store, db) {
  let id = 0;
  return create({
    uid, db, doc:db.doc, runTransaction:db.runTransaction,
    getDocFromServer:db.getDocFromServer, storage:store, core,
    randomId:() => `id-${uid}-${id++}`, now:() => 1000
  });
}

function change(section, before, values) {
  const after = {...before, ...values, done:values.done ?? before.done, dates:values.dates ?? before.dates};
  return core.operation(section, before, after);
}

test("combina resultados de dispositivos sin sustituir otras partes ni perder la mejor nota", () => {
  const empty = core.empty();
  const part1 = change("familia-1", {...empty, done:{}, dates:{}}, {xp:20, done:{s1:80}, dates:{s1:"2027-01-01"}});
  const part2 = change("familia-1", {...empty, done:{}, dates:{}}, {xp:30, done:{s2:90}, dates:{s2:"2027-01-02"}});
  let remote = core.apply(undefined, part1);
  remote = core.apply(remote, part2);
  remote = core.apply(remote, change("familia-1", {...empty, done:{}, dates:{}}, {done:{s1:70}, dates:{s1:"2027-01-03"}}));
  assert.deepEqual(remote.done["familia-1"], {s1:80, s2:90});
  assert.equal(remote.dates["familia-1"].s1, "2027-01-01");
  assert.equal(remote.xp, 50);
});

test("permite restablecer una parte sin borrar otras actividades", () => {
  const previous = {...core.empty(), done:{s1:80}, dates:{s1:"2027-01-01"}};
  const op = change("familia-1", previous, {done:{}, dates:{}});
  const remote = {...core.empty(), done:{"familia-1":{s1:80,s2:90},"familia-2":{s1:70}}, dates:{"familia-1":{s1:"2027-01-01"}}};
  const updated = core.apply(remote, op);
  assert.deepEqual(updated.done, {"familia-1":{s2:90},"familia-2":{s1:70}});
  assert.deepEqual(updated.dates["familia-1"], {});
});

test("conserva puntos de prueba.html y sincroniza los cambios pendientes una sola vez", async () => {
  const store = storage();
  const db = fakeFirestore();
  const general = "estudiantes/alumna/progreso/general";
  db.records.set(general, {puntos:10, nombre:"Alumna"});
  const first = client("alumna", store, db);
  const before = {...core.empty(), done:{}, dates:{}};
  first.enqueue(change("familia-1", before, {name:"Alumna", xp:20, done:{s1:80}, dates:{s1:"2027-01-01"}}));
  db.failAfterCommit();
  await assert.rejects(first.flush(), /respuesta perdida/);
  assert.equal(first.pendingKeys().length, 1);
  const reloaded = client("alumna", store, db);
  const progress = await reloaded.load();
  assert.equal(progress.xp, 20);
  assert.equal(progress.done["familia-1"].s1, 80);
  assert.equal(reloaded.pendingKeys().length, 0);
  assert.equal(db.records.get(general).puntos, 10);
  assert.equal(db.records.get(general).nombre, "Alumna");
});

test("un fallo de red mantiene la cola y no comparte pendientes entre cuentas", async () => {
  const store = storage();
  const db = fakeFirestore();
  const a = client("alumna", store, db);
  const b = client("otro", store, db);
  a.enqueue(change("familia-1", {...core.empty(), done:{}, dates:{}}, {done:{s1:90}, dates:{}}));
  db.failNext();
  await assert.rejects(a.load(), /offline/);
  assert.equal(a.pendingKeys().length, 1);
  assert.deepEqual(await b.load(), core.empty());
  assert.equal((await a.load()).done["familia-1"].s1, 90);
});

test("el progreso de la cuenta no modifica ni importa el progreso anónimo", () => {
  const store = storage();
  const local = JSON.stringify({...core.empty(), name:"Local", done:{"familia-1":{s1:100}}});
  store.setItem("profe-fonseca", local);
  let remote = core.empty();
  const firebaseSession = {
    user:{uid:"alumna"},
    read:() => structuredClone(remote),
    save(id, before, after) { remote = core.apply(remote, core.operation(id, before, after)); }
  };
  const script = fs.readFileSync(path.join(__dirname, "../progreso-familia.js"), "utf8");
  const api = vm.runInNewContext(`${script}\nprogresoFamilia`, {localStorage:store, firebaseSession, console});
  assert.equal(api.section("familia-1").name, "");
  const section = api.section("familia-1");
  section.name = "Cuenta";
  section.done.s1 = 70;
  api.saveSection("familia-1", section);
  assert.equal(api.isApproved("familia-1"), false);
  assert.equal(store.getItem("profe-fonseca"), local);
  firebaseSession.user = null;
  assert.equal(api.section("familia-1").name, "Local");
});

test("rechaza datos remotos y cambios pendientes inválidos", () => {
  assert.throws(() => core.normalize({done:{}}), /formato inválido/);
  assert.throws(() => core.apply(undefined, {section:"familia-1", changes:{s1:{score:"80"}}, xpDelta:0, name:null, last:null, streak:0}), /formato inválido/);
});
