"use strict";

const firebaseSession = (() => {
  const marker = "firebase-ultima-cuenta";
  const config = {
    apiKey: "AIzaSyB8hcuO3KNtQHsUKXyq9hPqAJtXiAKACis",
    authDomain: "profe-fonseca.firebaseapp.com",
    projectId: "profe-fonseca",
    storageBucket: "profe-fonseca.firebasestorage.app",
    messagingSenderId: "237836909417",
    appId: "1:237836909417:web:6f84f4910b06aa441c1bf8",
    measurementId: "G-5YWTYBGCCG"
  };
  const session = {user:null, ready:null, read, save};
  let auth, authSdk, sync, progress, syncing;
  const bar = document.createElement("section");
  bar.setAttribute("aria-label", "Cuenta y sincronización");
  bar.style.cssText = "padding:12px;text-align:center;background:#e8f5e9;color:#173c2c;font:16px system-ui,sans-serif";
  const message = document.createElement("span");
  message.setAttribute("role", "status");
  message.setAttribute("aria-live", "polite");
  const actions = document.createElement("span");
  bar.append(message, actions);
  document.body.prepend(bar);
  const overlay = document.createElement("div");
  overlay.style.cssText = "position:fixed;inset:0;z-index:9999;background:#f7f8f3;color:#173c2c;display:grid;place-items:center;text-align:center;padding:24px;font:18px system-ui,sans-serif";
  const overlayContent = document.createElement("div");
  overlay.append(overlayContent);
  document.body.append(overlay);

  function button(label, handler, parent = actions) {
    const element = document.createElement("button");
    element.type = "button";
    element.textContent = label;
    element.style.cssText = "margin:6px;padding:8px 12px;cursor:pointer;background:#237b58;color:#fff;border:0;border-radius:8px;font:inherit";
    element.addEventListener("click", handler);
    parent.append(element);
    return element;
  }

  function status(text, retry = false) {
    message.textContent = text;
    actions.replaceChildren();
    if (retry && session.user) button("Reintentar sincronización", startSync);
    if (document.body.classList.contains("topic-page") && auth) {
      if (session.user) button("Cerrar sesión", logout);
      else button("Iniciar sesión con Google", login);
    }
  }

  async function login() {
    try {
      status("Abriendo Google...");
      await authSdk.signInWithPopup(auth, new authSdk.GoogleAuthProvider());
    } catch (error) {
      console.error("No se pudo iniciar sesión.", error);
      status("No se pudo iniciar sesión con Google. Vuelve a intentarlo.");
    }
  }

  async function logout() {
    try {
      status("Sincronizando antes de cerrar sesión...");
      await sync.flush();
      await authSdk.signOut(auth);
    } catch (error) {
      console.error("No se pudo cerrar sesión.", error);
      status("No se pudo sincronizar. Conserva este navegador y vuelve a intentarlo antes de cerrar sesión.", true);
    }
  }

  function startSync() {
    if (!sync || syncing) return;
    status("Guardando tu progreso...");
    syncing = sync.flush().then(() => {
      status(`Progreso guardado en la cuenta de ${session.user.email || session.user.displayName || "Google"}.`);
    }).catch(error => {
      console.error("No se pudo sincronizar el progreso.", error);
      status("Progreso pendiente en este navegador. Conéctate y reintenta antes de cerrar sesión.", true);
    }).finally(() => { syncing = null; });
  }

  function read() {
    if (!progress) throw new Error("Todavía no se ha cargado tu progreso.");
    return JSON.parse(JSON.stringify(progress));
  }

  function save(id, before, after) {
    try {
      const op = FirebaseProgressCore.operation(id, before, after);
      const updated = FirebaseProgressCore.apply(progress, op);
      sync.enqueue(op);
      progress = updated;
      startSync();
    } catch (error) {
      console.error("No se pudo guardar el cambio pendiente.", error);
      throw new Error("No se pudo guardar tu progreso en este navegador. Comprueba el almacenamiento y vuelve a intentarlo.");
    }
  }

  async function initialize() {
    overlayContent.textContent = "Preparando tu progreso...";
    let appSdk, firestoreSdk;
    try {
      [appSdk, authSdk, firestoreSdk] = await Promise.all([
        import("https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js"),
        import("https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js"),
        import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js")
      ]);
    } catch (error) {
      console.error("No se pudo cargar Firebase.", error);
      if (localStorage.getItem(marker)) throw new Error("No se pudo cargar Firebase para tu cuenta. Comprueba tu conexión y recarga.");
      status("Firebase no está disponible. Estás usando únicamente el progreso local.");
      overlay.remove();
      return;
    }
    const app = appSdk.initializeApp(config);
    auth = authSdk.getAuth(app);
    const db = firestoreSdk.getFirestore(app);
    let initial = true;
    const user = await new Promise((resolve, reject) => {
      authSdk.onAuthStateChanged(auth, next => {
        if (initial) {
          initial = false;
          resolve(next);
        } else if ((next?.uid || null) !== (session.user?.uid || null)) {
          location.reload();
        }
      }, reject);
    });
    session.user = user;
    if (user) {
      localStorage.setItem(marker, user.uid);
      sync = FirebaseProgressSync.create({
        uid:user.uid, db, doc:firestoreSdk.doc, runTransaction:firestoreSdk.runTransaction,
        getDocFromServer:firestoreSdk.getDocFromServer, storage:localStorage,
        core:FirebaseProgressCore, randomId:() => crypto.randomUUID(), now:Date.now
      });
      progress = await sync.load();
      // Identifica al estudiante en el panel del profesor. Sin await: no debe bloquear las actividades.
      const identity = {email:user.email, ...(user.displayName && {nombre:user.displayName})};
      if (user.email) {
        firestoreSdk.setDoc(firestoreSdk.doc(db, "estudiantes", user.uid, "progreso", "general"), identity, {merge:true})
          .catch(error => console.error("No se pudo guardar el correo del estudiante.", error));
      }
      status(`Progreso guardado en la cuenta de ${user.email || user.displayName || "Google"}.`);
      window.addEventListener("online", startSync);
    } else {
      localStorage.removeItem(marker);
      status("Modo local: inicia sesión para guardar tu progreso en tu cuenta.");
    }
    overlay.remove();
  }

  session.ready = initialize().catch(error => {
    console.error("No se pudo preparar el progreso.", error);
    overlayContent.replaceChildren();
    const text = document.createElement("p");
    text.textContent = "No se pudo cargar o sincronizar tu progreso. Comprueba tu conexión y vuelve a intentarlo.";
    overlayContent.append(text);
    button("Reintentar", () => location.reload(), overlayContent);
    if (auth && session.user) {
      button("Cerrar sesión y usar el progreso local", async () => {
        if (!window.confirm("Los cambios pendientes permanecerán en este navegador hasta que vuelvas a iniciar sesión. ¿Continuar?")) return;
        try { await authSdk.signOut(auth); }
        catch (signOutError) {
          console.error("No se pudo cerrar sesión.", signOutError);
          text.textContent = "No se pudo cerrar sesión. Vuelve a intentarlo.";
        }
      }, overlayContent);
    }
    throw error;
  });
  return session;
})();
