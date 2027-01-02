"use strict";

const FirebaseProgressSync = (() => {
  function create({uid, db, doc, runTransaction, getDocFromServer, storage, core, randomId, now}) {
    const prefix = `firebase-pendiente:${encodeURIComponent(uid)}:`;
    const general = doc(db, "estudiantes", uid, "progreso", "general");
    let inFlight = null;
    let sequence = 0;

    function pendingKeys() {
      const keys = [];
      for (let i = 0; i < storage.length; i++) {
        const key = storage.key(i);
        if (key && key.startsWith(prefix)) keys.push(key);
      }
      return keys.sort();
    }

    function enqueue(operation) {
      const id = `${String(now()).padStart(16, "0")}-${String(sequence++).padStart(8, "0")}-${randomId()}`;
      storage.setItem(prefix + id, JSON.stringify(operation));
    }

    async function applyPending(key) {
      const saved = storage.getItem(key);
      if (saved === null) return;
      const op = JSON.parse(saved);
      const operationDoc = doc(db, "estudiantes", uid, "progreso", `operacion-${key.slice(prefix.length)}`);
      await runTransaction(db, async transaction => {
        const [record, existing] = await Promise.all([transaction.get(general), transaction.get(operationDoc)]);
        if (existing.exists()) return;
        const previous = record.exists() ? record.data().avance : undefined;
        const next = core.apply(previous, op);
        if (record.exists()) transaction.update(general, "avance", next);
        else transaction.set(general, {avance:next});
        transaction.set(operationDoc, {aplicado:true});
      });
      storage.removeItem(key);
    }

    function flush() {
      if (!inFlight) {
        inFlight = (async () => {
          let keys;
          while ((keys = pendingKeys()).length) {
            for (const key of keys) await applyPending(key);
          }
        })().finally(() => { inFlight = null; });
      }
      return inFlight;
    }

    async function load() {
      await flush();
      const record = await getDocFromServer(general);
      return core.normalize(record.exists() ? record.data().avance : undefined);
    }

    return {enqueue, flush, load, pendingKeys};
  }
  return {create};
})();

if (typeof module !== "undefined") module.exports = FirebaseProgressSync;
