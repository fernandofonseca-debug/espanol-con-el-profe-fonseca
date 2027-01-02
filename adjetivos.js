"use strict";

const root = document.getElementById("app");
const parameter = new URLSearchParams(location.search).get("actividad");
const number = /^[1-5]$/.test(parameter || "") ? Number(parameter) : 0;
const activity = ADJETIVOS_BORRADOR[number - 1];
const activityId = `adjetivos-${number}`;
const PASS_MARK = 70;
let data;
let session;
let tooltipNumber = 0;
let cancelAudio = null;
let audioGeneration = 0;
let feedbackAudioContext;

function node(tag, text, className) {
  const element = document.createElement(tag);
  if (text !== undefined) element.textContent = text;
  if (className) element.className = className;
  return element;
}

function button(text, onClick, className = "activity-button activity-button--primary") {
  const element = node("button", text, className);
  element.type = "button";
  element.addEventListener("click", onClick);
  return element;
}

function link(text, href) {
  const element = node("a", text, "activity-button activity-button--primary");
  element.href = href;
  return element;
}

function show(...elements) {
  audioGeneration++;
  if (cancelAudio) cancelAudio();
  root.replaceChildren(...elements);
  window.scrollTo(0, 0);
}

function header() {
  const element = node("header", undefined, "activity-header");
  const title = node("h1");
  title.append("Aprende español", document.createElement("br"), "con el Profe Fonseca");
  const topic = node("p", undefined, "topic");
  topic.append("Tema: ", node("b", "adjetivos descriptivos"));
  const student = node("p", undefined, "student");
  student.append("Estudiante: ", node("b", data.name));
  element.append(title, topic, student);
  return element;
}

function nav(includeNext) {
  const element = node("nav", undefined, "navigation");
  if (includeNext && number < 5) element.append(link(`➡️ Ir a la actividad ${number + 1}`, `adjetivos.html?actividad=${number + 1}`));
  if (number > 1) element.append(link(`⬅️ Regresar a la Actividad ${number - 1}`, number === 2 ? "adjetivos-1.html" : `adjetivos.html?actividad=${number - 1}`));
  element.append(link("⬅️ Regresar a los temas", "index.html"));
  return element;
}

function save(next) {
  try {
    progresoFamilia.saveSection(activityId, next);
    data = next;
    return true;
  } catch (error) {
    alert(error.message);
    return false;
  }
}

function renderName() {
  const title = node("h1", "¿Cómo te llamas?");
  const label = node("label", "Escribe tu nombre", "muted");
  const input = node("input", undefined, "input");
  input.autocomplete = "name";
  input.maxLength = 100;
  input.id = "student-name";
  label.htmlFor = input.id;
  const submit = button("Continuar", () => {
    const name = input.value.trim().replace(/\s+/g, " ");
    if (name.length >= 3 && save({...data, name})) renderHome();
  });
  submit.disabled = true;
  input.addEventListener("input", () => { submit.disabled = input.value.trim().length < 3; });
  input.addEventListener("keydown", event => { if (event.key === "Enter" && !submit.disabled) submit.click(); });
  const actions = node("div", undefined, "navigation");
  actions.append(submit, link("⬅️ Regresar a los temas", "index.html"));
  show(title, label, input, actions);
  input.focus();
}

function renderHome() {
  const title = node("h2", `Actividad ${number}: ${activity.title}`, "activity-title");
  const path = node("div", undefined, "path");
  activity.parts.forEach((part, index) => {
    const score = data.done[`s${index + 1}`];
    const unlocked = index === 0 || Number(data.done[`s${index}`]) >= PASS_MARK;
    const control = button("", () => renderIntro(index), "part");
    control.disabled = !unlocked;
    const icon = node("span", unlocked ? String(index + 1) : "🔒", `part-icon${unlocked ? "" : " locked"}`);
    icon.setAttribute("aria-hidden", "true");
    const description = node("span");
    description.append(node("strong", `Parte ${index + 1}: ${part.title}`),
      node("small", unlocked ? (score === undefined ? "Disponible" : `${score} % · ${score >= PASS_MARK ? "Aprobada" : "No aprobada"}`) : `Bloqueada · Aprueba la Parte ${index}`));
    control.append(icon, description);
    path.append(control);
  });
  const done = activity.parts.every((_, index) => Number(data.done[`s${index + 1}`]) >= PASS_MARK);
  const progress = button("Ver 👀 mi progreso", renderSummary, "activity-button activity-button--progress");
  show(header(), title, path, nav(done), node("p", "Tus resultados se guardan en este navegador.", "muted"), progress);
}

function plural(word) {
  if (word === "joven") return "jóvenes";
  if (word === "fácil") return "fáciles";
  if (word === "difícil") return "difíciles";
  if (word === "marrón") return "marrones";
  if (word === "café") return "cafés";
  return /[aeiouáéíóú]$/i.test(word) ? `${word}s` : `${word}es`;
}

function variants(term) {
  if (term === "café/marrón") return ["café", "cafés", "marrón", "marrones"];
  if (term.endsWith("/as")) {
    const masculine = term.slice(0, -3);
    return [masculine, `${masculine.slice(0, -2)}as`];
  }
  if (term.endsWith("/a")) {
    const masculine = term.slice(0, -2);
    const feminine = masculine.endsWith("o") ? `${masculine.slice(0, -1)}a` : `${masculine}a`;
    return [masculine, feminine, plural(masculine), plural(feminine)];
  }
  if (/^(grande|importante|irrelevante|inteligente|interesante|fácil|difícil|joven|azul|verde|gris)$/.test(term)) return [term, plural(term)];
  return [term.replace(/[¿?]/g, "")];
}

function vocabulary(part) {
  return part.vocabulary.split("; ").map(entry => {
    const separator = entry.indexOf(" = ");
    return separator < 0 ? null : {term:entry.slice(0, separator), meaning:entry.slice(separator + 3)};
  }).filter(Boolean);
}

function vocabularyCards(part) {
  return vocabulary(part).flatMap(entry => {
    let terms = [entry.term];
    if (entry.term === "café/marrón") terms = ["café", "marrón"];
    else if (entry.term.endsWith("/a") || entry.term.endsWith("/as")) terms = variants(entry.term).slice(0, 2);
    return terms.map(term => ({term, meaning:entry.meaning}));
  });
}

function hint(text, meaning) {
  const control = node("button", undefined, "vocab-hint");
  control.type = "button";
  control.setAttribute("aria-expanded", "false");
  const description = node("span", meaning, "translation");
  description.id = `meaning-${++tooltipNumber}`;
  description.setAttribute("role", "tooltip");
  control.setAttribute("aria-describedby", description.id);
  control.append(document.createTextNode(text), description);
  control.addEventListener("click", () => control.setAttribute("aria-expanded", String(control.getAttribute("aria-expanded") !== "true")));
  return control;
}

function annotate(text, part) {
  const container = node("div", undefined, "passage");
  const entries = vocabulary(part).flatMap(({term, meaning}) => variants(term).map(form => ({form, meaning})));
  if (!entries.length) {
    container.textContent = text;
    return container;
  }
  entries.sort((a, b) => b.form.length - a.form.length);
  const escaped = entries.map(({form}) => form.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const pattern = new RegExp(`(^|[^\\p{L}])(${escaped.join("|")})(?=$|[^\\p{L}])`, "giu");
  let start = 0;
  let match;
  while ((match = pattern.exec(text))) {
    const offset = match.index + match[1].length;
    container.append(document.createTextNode(text.slice(start, offset)));
    const found = entries.find(entry => entry.form.toLocaleLowerCase("es") === match[2].toLocaleLowerCase("es"));
    container.append(hint(match[2], found.meaning));
    start = offset + match[2].length;
  }
  container.append(document.createTextNode(text.slice(start)));
  return container;
}

function playVocabularyFile(filename) {
  return new Promise((resolve, reject) => {
    const audio = new Audio(filename.split("/").map(encodeURIComponent).join("/"));
    let settled = false;
    function finish(completed, error) {
      if (settled) return;
      settled = true;
      audio.removeEventListener("ended", onEnded);
      audio.removeEventListener("error", onError);
      if (cancelAudio === cancel) cancelAudio = null;
      if (error) reject(error);
      else resolve(completed);
    }
    function onEnded() { finish(true); }
    function onError() { finish(false, new Error("No se pudo reproducir la grabación.")); }
    function cancel() {
      audio.pause();
      finish(false);
    }
    cancelAudio = cancel;
    audio.addEventListener("ended", onEnded);
    audio.addEventListener("error", onError);
    audio.playbackRate = 1;
    try {
      const playing = audio.play();
      if (playing && typeof playing.catch === "function") playing.catch(onError);
    } catch (error) {
      onError();
    }
  });
}

function configureVocabularyAudio(entries, controls, start, status, recordings) {
  const heard = new Set();
  let playing = false;
  start.disabled = true;
  function update() {
    start.disabled = heard.size !== entries.length;
    start.textContent = start.disabled ? `Escucha todas las palabras (${heard.size}/${entries.length})` : "Empezar";
  }
  update();
  entries.forEach((entry, index) => {
    const control = controls[index];
    control.setAttribute("aria-label", `Escuchar ${entry.term}: ${entry.meaning}`);
    control.addEventListener("click", async () => {
      if (playing) {
        status.textContent = "Espera a que termine la grabación.";
        return;
      }
      const files = recordings && recordings[entry.term];
      if (!Array.isArray(files) || !files.length || files.some(file => typeof file !== "string" || !file.trim())) {
        status.textContent = `Falta la grabación de «${entry.term}». No se puede iniciar esta parte todavía.`;
        return;
      }
      playing = true;
      const generation = audioGeneration;
      status.textContent = `Escuchando: ${entry.term}`;
      try {
        for (const file of files) {
          if (generation !== audioGeneration || !await playVocabularyFile(file)) return;
        }
        if (generation !== audioGeneration) return;
        heard.add(entry.term);
        control.classList.add("heard");
        status.textContent = `Palabras escuchadas: ${heard.size} de ${entries.length}.`;
        update();
      } catch (error) {
        console.error(`No se pudo reproducir el vocabulario «${entry.term}».`, error);
        status.textContent = `No se pudo reproducir «${entry.term}». Inténtalo de nuevo.`;
      } finally {
        playing = false;
      }
    });
  });
}

function updateHearts(hearts, lives) {
  const namespace = "http://www.w3.org/2000/svg";
  hearts.replaceChildren();
  for (let index = 0; index < 4; index++) {
    const heart = document.createElementNS(namespace, "svg");
    heart.setAttribute("viewBox", "0 0 24 24");
    heart.setAttribute("width", "26");
    heart.setAttribute("height", "26");
    heart.setAttribute("aria-hidden", "true");
    heart.setAttribute("class", index < lives ? "heart-active" : "heart-lost");
    const path = document.createElementNS(namespace, "path");
    path.setAttribute("fill", "currentColor");
    path.setAttribute("d", "M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z");
    heart.append(path);
    hearts.append(heart);
  }
  hearts.setAttribute("aria-label", `Vidas: ${lives}`);
}

function lessonHeader(lives, index, total, reviewing = false, showCount = true) {
  const bar = node("div", undefined, "lesson-header");
  const quit = button("×", renderHome, "lesson-quit");
  quit.setAttribute("aria-label", "Regresar al inicio");
  const progress = node("div", undefined, "lesson-progress");
  progress.setAttribute("role", "progressbar");
  progress.setAttribute("aria-label", "Progreso");
  progress.setAttribute("aria-valuemin", "0");
  progress.setAttribute("aria-valuemax", String(total));
  progress.setAttribute("aria-valuenow", String(index));
  const fill = node("span");
  fill.style.width = `${index / total * 100}%`;
  progress.append(fill);
  bar.append(quit, progress);
  if (showCount) {
    const count = node("span", `${index + 1}/${total}`, "question-count");
    count.setAttribute("aria-label", `${reviewing ? "Repaso, pregunta" : "Pregunta"} ${index + 1} de ${total}`);
    bar.append(count);
  }
  const hearts = node("span", undefined, "hearts");
  updateHearts(hearts, lives);
  bar.append(hearts);
  return {bar, hearts};
}

function renderIntro(index) {
  const part = activity.parts[index];
  const title = node("h2", `Parte ${index + 1}: ${part.title}`, "activity-title");
  const entries = vocabularyCards(part);
  const audioEnabled = entries.length > 0 && entries.every(entry => ADJETIVOS_GRABACIONES[entry.term]);
  const intro = node("div");
  const start = button("Empezar", () => startPart(index));
  if (entries.length) {
    const instruction = audioEnabled
      ? "Toca cada palabra para escucharla. Luego empieza."
      : "Las grabaciones están pendientes. Puedes empezar mientras se completan.";
    intro.append(node("h2", "Palabras nuevas", "prompt"), node("p", instruction, "intro-instruction"));
    const words = node("div", undefined, "vocab-list");
    const controls = entries.map(entry => {
      const control = node("button", undefined, "vocab-card");
      control.type = "button";
      control.disabled = !audioEnabled;
      const icon = node("span", audioEnabled ? "🔊" : "🔤", "vocab-icon");
      icon.setAttribute("aria-hidden", "true");
      const text = node("span");
      text.append(node("strong", entry.term), node("span", entry.meaning, "vocab-meaning"));
      control.append(icon, text);
      return control;
    });
    words.append(...controls);
    intro.append(words);
    if (audioEnabled) {
      const status = node("p", "Escucha todas las palabras para empezar.", "muted");
      status.setAttribute("role", "status");
      status.setAttribute("aria-live", "polite");
      intro.append(status);
      const recordings = Object.fromEntries(entries.map(entry => [entry.term, [ADJETIVOS_GRABACIONES[entry.term]]]));
      configureVocabularyAudio(entries, controls, start, status, recordings);
    }
  } else {
    intro.append(node("p", part.vocabulary));
  }
  const actions = node("div", undefined, "navigation");
  actions.append(start, button("⬅️ Regresar al inicio", renderHome));
  if (entries.length) {
    const {bar} = lessonHeader(4, 0, part.items.length, false, false);
    show(bar, intro, actions);
  } else {
    show(header(), title, intro, actions);
  }
}

function startPart(index) {
  session = {partIndex:index, index:0, correct:0, lives:4, failed:[], reviewing:false, queue:activity.parts[index].items};
  renderQuestion();
}

function normalize(text) {
  return text.toLocaleLowerCase("es").normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[.,!?¿¡]/g, "").replace(/\s+/g, " ").trim();
}

function shuffled(array) {
  const result = [...array];
  for (let index = result.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
}

function translationFor(item, part) {
  const pair = part.sentences.find(([spanish]) => spanish === item.audio);
  if (!pair) throw new Error("Falta la traducción de una frase.");
  return pair[1];
}

function clarifyGender(english, spanish) {
  const notes = [];
  if (/\bfriends?\b/i.test(english) && !/\((?:female|male)/i.test(english)) {
    if (/\bamigas?\b/i.test(spanish)) notes.push("female friend");
    if (/\bamigos\b/i.test(spanish)) notes.push("male or mixed friends");
    else if (/\bamigo\b/i.test(spanish)) notes.push("male friend");
  }
  if (/\bcousins?\b/i.test(english)) {
    if (/\bprimas?\b/i.test(spanish)) notes.push("female cousin");
    if (/\bprimos\b/i.test(spanish)) notes.push("male or mixed cousins");
    else if (/\bprimo\b/i.test(spanish)) notes.push("male cousin");
  }
  return notes.length ? `${english} (${notes.join("; ")})` : english;
}

function alternatives(answer) {
  const forms = [answer];
  if (answer.includes("marrón")) forms.push(answer.replace("marrón", "café"));
  if (answer.includes("cafés")) forms.push(answer.replace("cafés", "marrones"));
  return forms;
}

function playFeedback(ok) {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) {
    console.warn("El navegador no admite los sonidos de respuesta.");
    return;
  }
  try {
    const context = feedbackAudioContext || (feedbackAudioContext = new AudioContext());
    if (context.state === "suspended") {
      context.resume().catch(error => console.warn("No se pudo activar el sonido de respuesta.", error));
    }
    const notes = ok ? [[523.25, 0], [659.25, 0.09], [783.99, 0.18]] : [[233.08, 0], [185, 0.15]];
    notes.forEach(([frequency, offset]) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const start = context.currentTime + offset;
      oscillator.type = ok ? "sine" : "triangle";
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.3, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + (ok ? 0.28 : 0.35));
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(start);
      oscillator.stop(start + 0.4);
    });
  } catch (error) {
    console.warn("No se pudo reproducir el sonido de respuesta.", error);
  }
}

function renderQuestion() {
  const part = activity.parts[session.partIndex];
  const item = session.queue[session.index];
  const recording = ADJETIVOS_GRABACIONES[item.audio || item.es || item.answer];
  const type = !recording && item.type === "listen" ? "choice" : !recording && item.type === "dictation" ? "write" : item.type;
  const {bar, hearts} = lessonHeader(session.lives, session.index, session.queue.length, session.reviewing);
  const title = node("h2", type === "choice" ? "¿Qué significa?" : type === "listen" ? "¿Qué escuchas?" : "Escribe la frase", "prompt");
  const source = type === "choice" ? item.es || item.audio : clarifyGender(item.en || translationFor(item, part), item.answer);
  const prompt = type === "choice" ? annotate(source, part) : node("p", type === "listen" || type === "dictation" ? "" : source, "passage");
  const audioStatus = node("span", undefined, "audio-status");
  audioStatus.setAttribute("role", "status");
  function playSentence() {
    if (!recording) return;
    if (cancelAudio) cancelAudio();
    audioStatus.textContent = "";
    playVocabularyFile(recording).catch(error => {
      console.error("No se pudo reproducir la grabación.", error);
      audioStatus.textContent = "No se pudo reproducir la grabación. Inténtalo de nuevo.";
    });
  }
  if (recording && (type === "choice" || type === "listen" || type === "dictation")) {
    const audioButton = button("🔊 Escuchar", playSentence, "audio-button");
    audioButton.setAttribute("aria-label", "Escuchar la grabación");
    prompt.append(audioButton, audioStatus);
  }
  const work = node("div", undefined, "question-work");
  const feedback = node("div", undefined, "feedback");
  feedback.setAttribute("aria-live", "polite");
  const actions = node("div", undefined, "actions");
  const footer = node("div", undefined, "question-footer");
  let response = "";
  let selectedChoice;
  const check = button("Comprobar", grade);
  check.disabled = true;

  if (type === "choice" || type === "listen") {
    const choices = node("div", undefined, "options");
    shuffled(item.options).forEach(option => {
      const control = button(option, () => {
        choices.querySelectorAll("button").forEach(candidate => candidate.classList.remove("selected"));
        control.classList.add("selected");
        selectedChoice = control;
        response = option;
        check.disabled = false;
      }, "option");
      choices.append(control);
    });
    work.append(choices);
  } else if (type === "order") {
    const chosen = node("div", undefined, "chosen");
    chosen.setAttribute("aria-label", "Frase seleccionada");
    const bank = node("div", undefined, "bank");
    const tokens = shuffled(item.answer.split(/\s+/).map((word, index) => ({word, index})));
    const selected = [];
    function renderTokens() {
      chosen.replaceChildren();
      bank.replaceChildren();
      selected.forEach(token => chosen.append(button(token.word, () => {
        selected.splice(selected.indexOf(token), 1);
        renderTokens();
      }, "word")));
      tokens.filter(token => !selected.includes(token)).forEach(token => bank.append(button(token.word, () => {
        selected.push(token);
        renderTokens();
      }, "word")));
      response = selected.map(token => token.word).join(" ");
      check.disabled = !selected.length;
    }
    renderTokens();
    work.append(chosen, bank);
  } else if (type === "write" || type === "dictation") {
    const input = node("input", undefined, "input");
    input.autocomplete = "off";
    input.setAttribute("aria-label", "Escribe la frase en español");
    input.addEventListener("input", () => { response = input.value; check.disabled = !response.trim(); });
    input.addEventListener("keydown", event => { if (event.key === "Enter" && !check.disabled) check.click(); });
    work.append(input);
  } else {
    throw new Error(`Tipo de ejercicio desconocido: ${item.type}`);
  }

  function grade() {
    const ok = alternatives(item.answer).some(answer => normalize(answer) === normalize(response));
    playFeedback(ok);
    if (ok && recording) {
      if (type !== "choice" && type !== "listen" && type !== "dictation") {
        const replay = button("🔊 Escuchar", playSentence, "audio-button");
        replay.setAttribute("aria-label", "Escuchar la frase");
        prompt.append(replay, audioStatus);
      }
      playSentence();
    }
    if (!session.reviewing) {
      if (ok) session.correct++;
      else {
        session.lives--;
        session.failed.push(item);
      }
    }
    updateHearts(hearts, session.lives);
    work.querySelectorAll("button, input").forEach(control => { control.disabled = true; });
    if (selectedChoice) {
      selectedChoice.classList.add(ok ? "good" : "bad");
      if (!ok) {
        const correctChoice = [...work.querySelectorAll("button")].find(control => control.textContent === item.answer);
        if (correctChoice) correctChoice.classList.add("good");
      }
    }
    feedback.className = `feedback ${ok ? "good" : "bad"}`;
    footer.classList.add(ok ? "good" : "bad");
    if (!ok) check.classList.add("activity-button--danger");
    feedback.replaceChildren(node("span", ok ? "¡Correcto!" : "Respuesta correcta:"));
    if (!ok) {
      if (type === "choice" || type === "listen") feedback.append(node("span", ` ${item.answer}`));
      else feedback.append(annotate(item.answer, part));
    }
    check.textContent = "Continuar";
    check.removeEventListener("click", grade);
    check.addEventListener("click", () => {
      if (!session.reviewing && session.lives === 0) { renderNoLives(); return; }
      session.index++;
      if (session.index < session.queue.length) { renderQuestion(); return; }
      if (!session.reviewing && session.failed.length) { renderReview(); return; }
      finishPart();
    }, {once:true});
    check.disabled = false;
  }
  actions.append(check);
  footer.append(feedback, actions);
  show(bar, title, prompt, work, footer);
}

function renderNoLives() {
  const actions = node("div", undefined, "navigation");
  actions.append(button("Repetir la parte", () => startPart(session.partIndex)), button("⬅️ Regresar al inicio", renderHome));
  show(node("h2", "Te quedaste sin vidas"), node("p", "Repite la parte para intentarlo otra vez."), actions);
}

function renderReview() {
  session.reviewing = true;
  session.queue = session.failed;
  session.index = 0;
  const actions = node("div", undefined, "navigation");
  actions.append(button("Empezar el repaso", renderQuestion));
  show(node("h2", "Repaso de errores"), node("p", "Repite los ejercicios que fallaste. Este repaso no cambia tu calificación."), actions);
}

function resultRow(label, value, className = "") {
  const row = node("div", undefined, `result-row ${className}`.trim());
  row.append(node("span", label), node("span", value));
  return row;
}

function finishPart() {
  const score = Math.round(session.correct / 10 * 100);
  const id = `s${session.partIndex + 1}`;
  const done = {...data.done};
  const dates = {...data.dates};
  if (score >= (done[id] ?? -1)) {
    done[id] = score;
    dates[id] = new Date().toISOString().slice(0, 10);
  }
  if (!save({...data, done, dates})) {
    const retry = button("Intentar guardar de nuevo", finishPart);
    show(node("h2", "No se pudo guardar tu resultado"), retry);
    return;
  }
  const result = node("div", undefined, "result");
  result.append(resultRow("Estudiante", data.name), resultRow("Parte", `${session.partIndex + 1}`),
    resultRow("Aciertos", `${session.correct} de 10 (${score} %)`),
    resultRow("Resultado", score >= PASS_MARK ? "Aprobada" : "No aprobada"),
    resultRow("Fecha", new Date().toLocaleDateString("es")));
  const actions = node("div", undefined, "navigation");
  actions.append(button("Repetir la parte", () => startPart(session.partIndex)), button("⬅️ Regresar al inicio", renderHome));
  const screen = node("div", undefined, "end-screen");
  screen.append(node("h2", score >= PASS_MARK ? "¡Parte aprobada!" : "Buen intento"), result, actions);
  show(screen);
}

function renderSummary() {
  const result = node("div", undefined, "result");
  result.append(resultRow("Estudiante", data.name));
  let total = 0;
  let completed = 0;
  activity.parts.forEach((_, index) => {
    const score = data.done[`s${index + 1}`];
    if (score !== undefined) { completed++; total += Number(score); }
    result.append(resultRow(`Parte ${index + 1}`, score === undefined ? "Pendiente" : `${score} % · ${score >= PASS_MARK ? "Aprobada" : "No aprobada"}`));
  });
  const approved = completed === 5 && activity.parts.every((_, index) => Number(data.done[`s${index + 1}`]) >= PASS_MARK);
  result.append(resultRow("Promedio", completed ? `${Math.round(total / completed)} % (${completed} de 5)` : "—", "total"),
    resultRow("Resultado", approved ? "Actividad aprobada" : "En progreso"),
    resultRow("Fecha", new Date().toLocaleDateString("es")));
  const actions = nav(approved);
  actions.append(button("⬅️ Regresar al inicio", renderHome));
  const screen = node("div", undefined, "end-screen");
  screen.append(node("h2", "Resumen de calificaciones"), node("p", `Adjetivos descriptivos — Actividad ${number}: ${activity.title}`),
    result, node("p", "Envía una captura de este resumen a tu profesor."), actions);
  show(screen);
}

if (!activity) {
  show(node("h1", "Actividad no encontrada"), link("⬅️ Regresar a los temas", "index.html"));
} else {
  try {
    data = progresoFamilia.section(activityId);
    if (number > 1 && !progresoFamilia.isApproved(`adjetivos-${number - 1}`)) {
      show(node("h1", `Primero aprueba la Actividad ${number - 1}`), nav(false));
    } else if (!data.name) renderName();
    else renderHome();
  } catch (error) {
    console.error("No se pudo abrir la actividad.", error);
    show(node("h1", "No se pudo abrir la actividad"), node("p", error.message), link("⬅️ Regresar a los temas", "index.html"));
  }
}
