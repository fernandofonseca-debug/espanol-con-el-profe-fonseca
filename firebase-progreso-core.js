"use strict";

const FirebaseProgressCore = (() => {
  const empty = () => ({name:"", xp:0, streak:0, last:null, done:{}, dates:{}});
  const object = value => value !== null && typeof value === "object" && !Array.isArray(value);

  function normalize(value) {
    if (value === undefined) return empty();
    if (!object(value) || !object(value.done) || !object(value.dates) ||
        typeof value.name !== "string" || !Number.isFinite(value.xp) ||
        !Number.isFinite(value.streak) || (value.last !== null && typeof value.last !== "string")) {
      throw new Error("El progreso guardado en Firebase tiene un formato inválido.");
    }
    return {...empty(), ...value, done:{...value.done}, dates:{...value.dates}};
  }

  function operation(id, before, after) {
    const changes = {};
    for (const part of new Set([...Object.keys(before.done), ...Object.keys(after.done)])) {
      if (before.done[part] !== after.done[part] || before.dates[part] !== after.dates[part]) {
        changes[part] = Object.hasOwn(after.done, part)
          ? {score:after.done[part], date:after.dates[part] || null}
          : null;
      }
    }
    return {
      section:id,
      changes,
      xpDelta:after.xp - before.xp,
      name:after.name !== before.name ? after.name : null,
      last:after.last !== before.last ? after.last : null,
      streak:after.streak
    };
  }

  function apply(value, op) {
    const progress = normalize(value);
    if (!object(op) || typeof op.section !== "string" || !object(op.changes) ||
        !Number.isFinite(op.xpDelta) || !Number.isFinite(op.streak) ||
        (op.name !== null && typeof op.name !== "string") ||
        (op.last !== null && typeof op.last !== "string")) {
      throw new Error("Hay un cambio de progreso pendiente con un formato inválido.");
    }
    const done = {...progress.done[op.section]};
    const dates = {...progress.dates[op.section]};
    for (const [part, change] of Object.entries(op.changes)) {
      if (change === null) {
        delete done[part];
        delete dates[part];
      } else {
        if (!object(change) || !Number.isFinite(change.score) ||
            (change.date !== null && typeof change.date !== "string")) {
          throw new Error("Hay una calificación pendiente con un formato inválido.");
        }
        if (done[part] === undefined || Number(done[part]) <= change.score) {
          done[part] = change.score;
          if (change.date) dates[part] = change.date;
          else delete dates[part];
        }
      }
    }
    progress.done[op.section] = done;
    progress.dates[op.section] = dates;
    progress.xp += op.xpDelta;
    if (op.name !== null) progress.name = op.name;
    if (op.last && (!progress.last || op.last >= progress.last)) {
      progress.streak = op.last === progress.last ? Math.max(progress.streak, op.streak) : op.streak;
      progress.last = op.last;
    }
    return progress;
  }

  return {empty, normalize, operation, apply};
})();

if (typeof module !== "undefined") module.exports = FirebaseProgressCore;
