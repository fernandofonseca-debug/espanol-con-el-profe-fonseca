"use strict";

const progresoFamilia = (() => {
  const key = "profe-fonseca";
  const empty = () => ({name:"", xp:0, streak:0, last:null, done:{}, dates:{}});
  function read() {
    if (typeof firebaseSession !== "undefined" && firebaseSession.user) return firebaseSession.read();
    try {
      const saved = localStorage.getItem(key);
      if (saved !== null) {
        const value = JSON.parse(saved);
        if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Formato de progreso inválido");
        return {...empty(), ...value, done:value.done || {}, dates:value.dates || {}};
      }
      const old = JSON.parse(localStorage.getItem("hola-es") || "{}");
      const migrated = {...empty(), name:old.name || "", xp:old.xp || 0, streak:old.streak || 0, last:old.last || null,
        done:{"familia-1":old.done || {}}, dates:{"familia-1":old.dates || {}}};
      localStorage.setItem(key, JSON.stringify(migrated));
      return migrated;
    } catch (error) {
      console.error("No se pudo leer o migrar el progreso.", error);
      throw new Error("No se pudo leer o guardar tu progreso en este navegador. Comprueba el almacenamiento y vuelve a intentarlo.");
    }
  }
  function write(value) {
    try { localStorage.setItem(key, JSON.stringify(value)); }
    catch (error) {
      console.error("No se pudo guardar el progreso.", error);
      throw new Error("No se pudo guardar tu progreso en este navegador.");
    }
  }
  function section(id) {
    const shared = read();
    return {...shared, done:{...(shared.done[id] || {})}, dates:{...(shared.dates[id] || {})}};
  }
  function saveSection(id, value) {
    const shared = read();
    if (typeof firebaseSession !== "undefined" && firebaseSession.user) {
      const before = {...shared, done:{...(shared.done[id] || {})}, dates:{...(shared.dates[id] || {})}};
      firebaseSession.save(id, before, value);
      return;
    }
    shared.name = value.name;
    shared.xp = value.xp;
    shared.streak = value.streak;
    shared.last = value.last;
    shared.done[id] = {...value.done};
    shared.dates[id] = {...value.dates};
    write(shared);
  }
  function approvedCount() {
    const shared = read();
    return [1,2,3,4,5,6].filter(n => [1,2,3,4,5].every(i => Number(shared.done[`familia-${n}`]?.[`s${i}`]) >= 70)).length;
  }
  function isApproved(id) {
    const activityIds = {
      "adjetivos-1": "adjetivos-1-v3",
      "adjetivos-2": "adjetivos-2-v1",
      "adjetivos-3": "adjetivos-3-v1",
      "adjetivos-4": "adjetivos-4-v1"
    };
    const scores = read().done[activityIds[id] || id] || {};
    return [1,2,3,4,5].every(i => Number(scores[`s${i}`]) >= 70);
  }
  return {section, saveSection, approvedCount, isApproved};
})();
