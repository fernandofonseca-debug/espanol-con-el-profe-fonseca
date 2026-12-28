const initialLessons = [
  { id: "la-familia", title: "La familia", level: "Principiante", topic: "Vocabulario", duration: 15, description: "Aprende y practica las palabras de la familia: madre, padre, hermanos, abuelos, tíos y primos.", url: "familia-1.html", prompt: "", options: ["", "", ""], answer: 0, published: true, progress: 0, icon: "👪", art: "mint" },
];

const initialStudents = [
  { name: "Sofía Martínez", email: "sofia.m@email.com", progress: 82, lessons: 12, last: "Hoy", initials: "SM", color: "lilac" },
  { name: "Lucas Rivera", email: "lucas.r@email.com", progress: 68, lessons: 9, last: "Hoy", initials: "LR", color: "peach-avatar" },
  { name: "Emma Johnson", email: "emma.j@email.com", progress: 54, lessons: 7, last: "Ayer", initials: "EJ", color: "blue-avatar" },
  { name: "Noah Wilson", email: "noah.w@email.com", progress: 41, lessons: 5, last: "Hace 2 días", initials: "NW", color: "lilac" },
];

const icons = { Inicio: "⌂", Lecciones: "▤", Estudiantes: "♙", Progreso: "▥" };
const navByRole = {
  teacher: ["Inicio", "Lecciones", "Estudiantes", "Progreso"],
  student: ["Mi camino", "Lecciones", "Mi progreso"],
};

const app = document.querySelector("#app");
const nav = document.querySelector("#main-nav");
const modalRoot = document.querySelector("#modal-root");
const toast = document.querySelector("#toast");
const familySectionStatus = document.querySelector("#family-section-status");
const familySectionLink = document.querySelector("#family-section-link");
const familyThirdStatus = document.querySelector("#family-third-status");
const familyThirdLink = document.querySelector("#family-third-link");
try {
  const unlocked = progresoFamilia.isApproved("familia-1");
  familySectionStatus.textContent = unlocked ? "Cinco partes sobre la familia." : "Bloqueada: primero aprueba la Actividad 1.";
  familySectionLink.style.display = unlocked ? "inline-block" : "none";
  const thirdUnlocked = progresoFamilia.isApproved("familia-2");
  familyThirdStatus.textContent = thirdUnlocked ? "Cinco partes sobre la familia." : "Bloqueada: primero aprueba la Actividad 2.";
  familyThirdLink.style.display = thirdUnlocked ? "inline-block" : "none";
} catch (error) {
  console.error(error);
  familySectionStatus.textContent = error.message;
  familyThirdStatus.textContent = error.message;
}
const pageTitle = document.querySelector("#page-title");
let role = "teacher";
let currentPage = "Inicio";
let toastTimeout;

function readStorage(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch (error) {
    console.warn(`No se pudo leer ${key} del almacenamiento local.`, error);
    return fallback;
  }
}
try { if (localStorage.getItem("fonseca-version") !== "2") { ["fonseca-lessons", "fonseca-completed", "fonseca-activities"].forEach((k) => localStorage.removeItem(k)); localStorage.setItem("fonseca-version", "2"); } } catch (e) {}
const state = {
  lessons: readStorage("fonseca-lessons", initialLessons),
  completed: readStorage("fonseca-completed", []),
  activities: readStorage("fonseca-activities", []),
  students: initialStudents,
};

function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`No se pudo guardar ${key} en el almacenamiento local.`, error);
    showToast("No se pudieron guardar los cambios en este navegador.");
  }
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
}

function displayPage(name) {
  currentPage = name;
  pageTitle.textContent = name;
  nav.innerHTML = navByRole[role].map((item) => {
    const page = item === "Mi camino" ? "Inicio" : item;
    return `<button type="button" class="nav-link ${page === currentPage ? "active" : ""}" data-page="${page}">
      <span class="nav-icon" aria-hidden="true">${icons[page] || "⌂"}</span><span>${item}</span>
      ${item === "Lecciones" && role === "teacher" ? `<span class="nav-count">${state.lessons.length}</span>` : ""}
    </button>`;
  }).join("");

  if (role === "student") {
    app.innerHTML = name === "Lecciones" ? studentLessonsPage() : name === "Mi progreso" ? studentProgressPage() : studentHomePage();
    return;
  }
  const views = {
    Inicio: teacherHomePage,
    Lecciones: lessonsPage,
    Estudiantes: studentsPage,
    Progreso: progressPage,
  };
  app.innerHTML = (views[name] || teacherHomePage)();
}

function pageHeader(title, subtitle, action = "") {
  return `<div class="page-heading"><div><p class="eyebrow"> ${role === "teacher" ? "ESPACIO DOCENTE" : "TU ESPACIO DE APRENDIZAJE"}</p><h1>${title}</h1><p class="subheading">${subtitle}</p></div>${action}</div>`;
}

function statCard(label, value, note, icon, tone, positive = false) {
  return `<article class="stat-card"><div class="stat-top"><span>${label}</span><span class="stat-icon ${tone}" aria-hidden="true">${icon}</span></div><div class="stat-value">${value}</div><div class="stat-note ${positive ? "positive" : ""}">${note}</div></article>`;
}

function lessonRows(lessons) {
  return lessons.slice(0, 3).map((lesson) => `<div class="lesson-row">
    <div class="lesson-art ${lesson.art || "blue-bg"}" aria-hidden="true">${lesson.icon || "📘"}</div>
    <div class="lesson-copy"><strong>${escapeHTML(lesson.title)}</strong><span>${escapeHTML(lesson.topic)} · ${escapeHTML(lesson.level)}</span></div>
    <div class="lesson-meta"><strong>${lesson.duration} min</strong><span class="status-pill ${lesson.published ? "published" : "draft"}">${lesson.published ? "Publicada" : "Borrador"}</span></div>
  </div>`).join("");
}

function miniStudents() {
  return state.students.slice(0, 3).map((student) => `<div class="student-row">
    <div class="avatar ${student.color}" aria-hidden="true">${student.initials}</div>
    <div class="student-name">${escapeHTML(student.name)}<span>${student.lessons} lecciones completadas</span></div>
    <div class="student-progress">${student.progress}%<small>${student.last}</small></div>
  </div>`).join("");
}

function teacherHomePage() {
  const published = state.lessons.filter((lesson) => lesson.published).length;
  const activityContent = state.activities.slice(0, 3).map((item) => `<div class="activity-item"><span class="activity-icon" aria-hidden="true">${item.correct ? "✓" : "↗"}</span><p><strong>${escapeHTML(item.student)}</strong> ${item.correct ? "completó" : "practicó"} <strong>${escapeHTML(item.title)}</strong></p><time>${item.time}</time></div>`).join("");
  return `${pageHeader("¡Buenos días, Profe! 👋", "Aquí tienes el resumen de tu aula para hoy.")}
    <section class="welcome-banner"><div class="welcome-copy"><p class="eyebrow">TU AULA, A TU MANERA</p><h2>Enseña español.<br>Inspira nuevas historias.</h2><p>Crea lecciones que conecten con tus estudiantes, paso a paso.</p><button class="primary-button" type="button" data-action="new-lesson">＋ Crear una lección</button></div><div class="welcome-illustration" aria-hidden="true"><span>✎</span></div></section>
    <section class="stat-grid" aria-label="Resumen del aula">
      ${statCard("Estudiantes activos", state.students.length, "En tu aula", "♙", "green")}
      ${statCard("Lecciones publicadas", published, `${state.lessons.length - published} borrador${state.lessons.length - published === 1 ? "" : "es"}`, "▤", "orange")}
      ${statCard("Lecciones completadas", state.completed.length, "Por tus estudiantes", "✓", "blue")}
      ${statCard("Progreso promedio", `${averageProgress()}%`, "En todas las lecciones", "↗", "rose", true)}
    </section>
    <div class="dashboard-grid">
      <section class="panel"><div class="panel-header"><div><h2>Tus lecciones</h2><p>El contenido que has preparado para tu clase</p></div><button type="button" class="text-button" data-page="Lecciones">Ver todas →</button></div><div class="lesson-list">${lessonRows(state.lessons)}</div></section>
      <section class="panel"><div class="panel-header"><div><h2>Tus estudiantes</h2><p>Un vistazo a su avance</p></div><button type="button" class="text-button" data-page="Estudiantes">Ver todos →</button></div><div class="student-list">${miniStudents()}</div></section>
    </div>
    <section class="panel" style="margin-top:17px"><div class="panel-header"><div><h2>Actividad reciente</h2><p>Lo último que ha pasado en tu aula</p></div></div><div class="activity-list">${activityContent || `<div class="activity-item"><span class="activity-icon" aria-hidden="true">✦</span><p>Cuando tus estudiantes empiecen una lección, su actividad aparecerá aquí.</p></div>`}</div></section>`;
}

function averageProgress() {
  const base = state.students.reduce((total, student) => total + student.progress, 0);
  return state.students.length ? Math.round(base / state.students.length) : 0;
}

function lessonCard(lesson) {
  const isComplete = state.completed.some((entry) => entry.id === lesson.id);
  return `<article class="lesson-card" data-lesson-card="${escapeHTML(lesson.id)}">
    <div class="lesson-card-top"><div class="lesson-art ${lesson.art || "blue-bg"}" aria-hidden="true">${lesson.icon || "📘"}</div><span class="status-pill ${lesson.published ? "published" : "draft"}">${lesson.published ? "Publicada" : "Borrador"}</span></div>
    <h3>${escapeHTML(lesson.title)}</h3><p>${escapeHTML(lesson.description)}</p>
    <div class="lesson-card-bottom"><span>${escapeHTML(lesson.level)} · ${lesson.duration} min</span>
      <div class="lesson-card-actions">${role === "teacher"
        ? `<button type="button" class="small-action" data-action="edit-lesson" data-id="${escapeHTML(lesson.id)}" aria-label="Editar ${escapeHTML(lesson.title)}">Editar</button><button type="button" class="small-action" data-action="toggle-publish" data-id="${escapeHTML(lesson.id)}">${lesson.published ? "Despublicar" : "Publicar"}</button>`
        : `<button type="button" class="small-action" data-action="start-lesson" data-id="${escapeHTML(lesson.id)}">${isComplete ? "Repasar ↗" : "Empezar →"}</button>`}
      </div>
    </div>
  </article>`;
}

function lessonsPage() {
  const count = state.lessons.length;
  return `${pageHeader("Mis lecciones", `${count} lección${count === 1 ? "" : "es"} en tu biblioteca. Tú decides qué aprenden tus estudiantes.`, `<button type="button" class="primary-button" data-action="new-lesson">＋ Nueva lección</button>`)}
    <div class="filter-bar"><label class="search-box"><span aria-hidden="true">⌕</span><input id="lesson-search" type="search" placeholder="Buscar lecciones..." aria-label="Buscar lecciones"></label><select class="filter-select" id="level-filter" aria-label="Filtrar por nivel"><option value="">Todos los niveles</option><option>Principiante</option><option>Intermedio</option><option>Avanzado</option></select><select class="filter-select" id="status-filter" aria-label="Filtrar por estado"><option value="">Todos los estados</option><option value="published">Publicadas</option><option value="draft">Borradores</option></select></div>
    <div class="lesson-grid" id="lesson-grid">${state.lessons.map(lessonCard).join("")}</div>`;
}

function studentsPage() {
  return `${pageHeader("Mis estudiantes", `${state.students.length} estudiantes en tu aula. Revisa su progreso y actividad.`)}
    <section class="panel table-panel"><table class="student-table"><thead><tr><th>Estudiante</th><th>Progreso</th><th>Lecciones</th><th>Última actividad</th><th>Estado</th></tr></thead><tbody>${state.students.map((student) => `<tr><td><div class="table-person"><div class="avatar ${student.color}" aria-hidden="true">${student.initials}</div><div><strong>${escapeHTML(student.name)}</strong><span>${escapeHTML(student.email)}</span></div></div></td><td><div class="table-progress"><div class="progress-row"><span>${student.progress}%</span><span>${student.progress >= 60 ? "Buen ritmo" : "En progreso"}</span></div><div class="progress-track"><div class="progress-fill" style="width:${student.progress}%"></div></div></div></td><td>${student.lessons} completadas</td><td>${student.last}</td><td><span class="status-pill published">Activo</span></td></tr>`).join("")}</tbody></table></section>
    <h2 class="section-title">Actividad reciente</h2><section class="panel"><div class="activity-list">${state.activities.slice(0, 4).map((item) => `<div class="activity-item"><span class="activity-icon" aria-hidden="true">${item.correct ? "✓" : "↗"}</span><p><strong>${escapeHTML(item.student)}</strong> ${item.correct ? "completó" : "practicó"} <strong>${escapeHTML(item.title)}</strong></p><time>${item.time}</time></div>`).join("") || `<div class="activity-item"><p>Las actividades de tus estudiantes aparecerán aquí.</p></div>`}</div></section>`;
}

function progressPage() {
  const progressValues = [31, 44, 38, 64, 51, 79, Math.min(100, 54 + state.completed.length * 5)];
  const days = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
  return `${pageHeader("Progreso del aula", "El esfuerzo de cada día se convierte en grandes avances.")}
    <section class="report-grid">${statCard("Progreso promedio", `${averageProgress()}%`, "En todos tus estudiantes", "↗", "green", true)}${statCard("Lecciones completadas", state.completed.length, "Respuestas acertadas", "✓", "blue")}${statCard("Ritmo semanal", "4.2 días", "Promedio de actividad", "⚡", "orange", true)}</section>
    <section class="panel chart-panel"><div class="panel-header"><div><h2>Actividad de la clase</h2><p>Lecciones completadas esta semana</p></div><select class="filter-select" aria-label="Periodo de actividad"><option>Esta semana</option><option>Este mes</option></select></div><div class="chart" role="img" aria-label="Gráfico de lecciones completadas durante la semana">${days.map((day, index) => `<div class="chart-column"><div class="chart-bars"><div class="chart-bar" style="height:${progressValues[index] * .8}%"></div><div class="chart-bar accent" style="height:${progressValues[index]}%"></div></div><span class="chart-label">${day}</span></div>`).join("")}</div><div class="chart-legend"><span><i class="legend-dot"></i>Semana pasada</span><span><i class="legend-dot accent"></i>Esta semana</span></div></section>
    <h2 class="section-title">Progreso por estudiante</h2><section class="panel"><div class="student-list">${miniStudents()}</div></section>`;
}

function studentHomePage() {
  const available = state.lessons.filter((lesson) => lesson.published);
  const completedCount = state.completed.length;
  return `<div class="student-hero"><div class="student-hero-top"><div><p class="eyebrow">¡HOLA, ESTUDIANTE! 👋</p><h2>¡Qué bueno verte!</h2><p>Un ratito de español hoy te lleva muy lejos.</p></div><span class="streak-badge">🔥 3 días seguidos</span></div><div class="daily-progress"><div class="daily-progress-label"><span>Tu meta de hoy</span><span>${completedCount ? "¡Meta cumplida!" : "1 lección · 8 min"}</span></div><div class="progress-track"><div class="progress-fill" style="width:${completedCount ? 100 : 35}%"></div></div></div></div>
    <div class="page-heading"><div><p class="eyebrow">SIGUIENTE PASO</p><h1>Tu camino en español</h1><p class="subheading">Sigue aprendiendo a tu propio ritmo.</p></div></div>
    <section>${available.slice(0, 3).map((lesson) => {
      const completed = state.completed.some((entry) => entry.id === lesson.id);
      return `<article class="student-lesson-card"><div class="student-lesson-head"><div class="lesson-art ${lesson.art}" aria-hidden="true">${lesson.icon}</div><div class="student-lesson-info"><strong>${escapeHTML(lesson.title)}</strong><span>${escapeHTML(lesson.level)} · ${lesson.duration} min · ${escapeHTML(lesson.topic)}</span></div><button type="button" class="primary-button" data-action="start-lesson" data-id="${escapeHTML(lesson.id)}">${completed ? "Repasar ↗" : "Empezar →"}</button></div><div class="progress-track"><div class="progress-fill" style="width:${completed ? 100 : lesson.progress}%"></div></div></article>`;
    }).join("") || `<div class="empty-state"><strong>Aún no hay lecciones publicadas</strong>Tu profe pronto añadirá nuevas actividades.</div>`}</section>
    <div class="student-summary">${statCard("Lecciones", `${completedCount}/${available.length}`, "Completadas", "▤", "green")}${statCard("Puntos", completedCount * 10, "¡Sigue así!", "✦", "orange")}${statCard("Racha", "3 días", "¡Vuelve mañana!", "⚡", "blue")}</div>`;
}

function studentLessonsPage() {
  const lessons = state.lessons.filter((lesson) => lesson.published);
  return `${pageHeader("Todas las lecciones", "Elige lo que quieres practicar hoy.")}
    <div class="lesson-grid">${lessons.map(lessonCard).join("") || `<div class="empty-state"><strong>Muy pronto habrá nuevas lecciones</strong>Vuelve a visitarnos pronto.</div>`}</div>`;
}

function studentProgressPage() {
  const count = state.completed.length;
  return `${pageHeader("Mi progreso", "Cada paso cuenta. ¡Mira cuánto has avanzado!")}
    <div class="student-summary">${statCard("Lecciones completadas", count, "¡Buen trabajo!", "✓", "green")}${statCard("Puntos ganados", count * 10, "10 puntos por lección", "✦", "orange")}${statCard("Precisión", count ? "100%" : "—", "En tus respuestas", "↗", "blue")}</div>
    <h2 class="section-title">Mis logros</h2><section class="panel"><div class="student-list">${state.completed.map((entry) => `<div class="student-row"><div class="lesson-art mint" aria-hidden="true">🏅</div><div class="student-name">${escapeHTML(entry.title)}<span>Lección completada</span></div><span class="status-pill published">¡Conseguido!</span></div>`).join("") || `<div class="activity-item"><span class="activity-icon" aria-hidden="true">✦</span><p>Completa tu primera lección para conseguir tu primer logro.</p></div>`}</div></section>`;
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove("show"), 2600);
}

function closeModal() {
  modalRoot.innerHTML = "";
  document.body.style.overflow = "";
}

function openLessonForm(lesson = null) {
  const editing = Boolean(lesson);
  modalRoot.innerHTML = `<div class="modal-backdrop" data-action="backdrop-close"><section class="modal wide" role="dialog" aria-modal="true" aria-labelledby="modal-title">
    <div class="modal-header"><div><h2 id="modal-title">${editing ? "Editar lección" : "Crear una lección"}</h2><p>Diseña una actividad para que tus estudiantes practiquen.</p></div><button type="button" class="modal-close" data-action="close-modal" aria-label="Cerrar">×</button></div>
    <form id="lesson-form"><div class="form-grid">
      <div class="form-field full"><label for="lesson-title">Nombre de la lección</label><input id="lesson-title" name="title" maxlength="70" required placeholder="Ej. En el mercado" value="${editing ? escapeHTML(lesson.title) : ""}"></div>
      <div class="form-field"><label for="lesson-level">Nivel</label><select id="lesson-level" name="level"><option ${lesson?.level === "Principiante" ? "selected" : ""}>Principiante</option><option ${lesson?.level === "Intermedio" ? "selected" : ""}>Intermedio</option><option ${lesson?.level === "Avanzado" ? "selected" : ""}>Avanzado</option></select></div>
      <div class="form-field"><label for="lesson-topic">Tema</label><select id="lesson-topic" name="topic">${["Vocabulario", "Gramática", "Conversación", "Lectura", "Escritura"].map((topic) => `<option ${lesson?.topic === topic ? "selected" : ""}>${topic}</option>`).join("")}</select></div>
      <div class="form-field"><label for="lesson-duration">Duración (minutos)</label><input id="lesson-duration" name="duration" type="number" min="1" max="90" value="${lesson?.duration || 8}" required></div>
      <div class="form-field full"><label for="lesson-description">Descripción</label><textarea id="lesson-description" name="description" maxlength="180" required placeholder="¿Qué aprenderán tus estudiantes?">${editing ? escapeHTML(lesson.description) : ""}</textarea></div>
      <div class="form-field full"><label for="lesson-prompt">Pregunta del ejercicio</label><input id="lesson-prompt" name="prompt" maxlength="140" required placeholder="Escribe una pregunta para practicar" value="${editing ? escapeHTML(lesson.prompt) : ""}"></div>
      <div class="form-field"><label for="option-one">Respuesta 1</label><input id="option-one" name="optionOne" maxlength="60" required value="${editing ? escapeHTML(lesson.options[0]) : ""}"></div>
      <div class="form-field"><label for="option-two">Respuesta 2</label><input id="option-two" name="optionTwo" maxlength="60" required value="${editing ? escapeHTML(lesson.options[1]) : ""}"></div>
      <div class="form-field"><label for="option-three">Respuesta 3</label><input id="option-three" name="optionThree" maxlength="60" required value="${editing ? escapeHTML(lesson.options[2]) : ""}"></div>
      <div class="form-field"><label for="correct-answer">Respuesta correcta</label><select id="correct-answer" name="answer"><option value="0" ${lesson?.answer === 0 ? "selected" : ""}>Respuesta 1</option><option value="1" ${lesson?.answer === 1 ? "selected" : ""}>Respuesta 2</option><option value="2" ${lesson?.answer === 2 ? "selected" : ""}>Respuesta 3</option></select></div>
    </div><div class="form-actions"><button type="button" class="secondary-button" data-action="close-modal">Cancelar</button><button type="submit" class="primary-button">${editing ? "Guardar cambios" : "Crear lección"}</button></div></form></section></div>`;
  document.body.style.overflow = "hidden";
  document.querySelector("#lesson-title").focus();
  modalRoot.querySelector("#lesson-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const updated = {
      id: lesson?.id || `lesson-${Date.now()}`,
      title: data.get("title").trim(),
      level: data.get("level"),
      topic: data.get("topic"),
      duration: Number(data.get("duration")),
      description: data.get("description").trim(),
      prompt: data.get("prompt").trim(),
      options: [data.get("optionOne"), data.get("optionTwo"), data.get("optionThree")].map((option) => option.trim()),
      answer: Number(data.get("answer")),
      published: lesson?.published || false,
      progress: 0,
      icon: lesson?.icon || "📘",
      art: lesson?.art || "blue-bg",
      url: lesson?.url || "",
    };
    if (editing) state.lessons = state.lessons.map((item) => item.id === lesson.id ? updated : item);
    else state.lessons.unshift(updated);
    save("fonseca-lessons", state.lessons);
    closeModal();
    displayPage("Lecciones");
    showToast(editing ? "Lección actualizada." : "Lección creada como borrador.");
  });
}

function openQuiz(lesson) {
  let answered = false;
  modalRoot.innerHTML = `<div class="modal-backdrop" data-action="backdrop-close"><section class="modal" role="dialog" aria-modal="true" aria-labelledby="quiz-title">
    <div class="modal-header"><div><p class="eyebrow">${escapeHTML(lesson.level)} · ${lesson.duration} MIN</p><h2 id="quiz-title">${escapeHTML(lesson.title)}</h2></div><button type="button" class="modal-close" data-action="close-modal" aria-label="Cerrar">×</button></div>
    <div class="quiz-prompt">${escapeHTML(lesson.prompt)}</div><div class="quiz-options">${lesson.options.map((option, index) => `<button type="button" class="quiz-option" data-answer="${index}">${escapeHTML(option)}</button>`).join("")}</div><div id="quiz-feedback" aria-live="polite"></div><div class="modal-footer"><span class="subheading">Pregunta 1 de 1</span><button type="button" class="primary-button hidden" id="quiz-done">Listo</button></div>
  </section></div>`;
  document.body.style.overflow = "hidden";
  modalRoot.querySelectorAll("[data-answer]").forEach((button) => {
    button.addEventListener("click", () => {
      if (answered) return;
      const selected = Number(button.dataset.answer);
      const correct = selected === lesson.answer;
      const feedback = modalRoot.querySelector("#quiz-feedback");
      if (correct) {
        answered = true;
        button.classList.add("correct");
        modalRoot.querySelectorAll("[data-answer]").forEach((option) => { option.disabled = true; });
        feedback.innerHTML = `<div class="quiz-feedback success">¡Excelente! Esa es la respuesta correcta. 🎉</div>`;
        if (!state.completed.some((entry) => entry.id === lesson.id)) {
          state.completed.unshift({ id: lesson.id, title: lesson.title, at: new Date().toISOString() });
          save("fonseca-completed", state.completed);
          const activity = { id: Date.now(), student: "Tú", title: lesson.title, time: "Ahora", correct: true };
          state.activities.unshift(activity);
          save("fonseca-activities", state.activities);
        }
        modalRoot.querySelector("#quiz-done").classList.remove("hidden");
      } else {
        button.classList.add("incorrect");
        button.disabled = true;
        feedback.innerHTML = `<div class="quiz-feedback retry">¡Casi! Prueba con otra respuesta.</div>`;
      }
    });
  });
  modalRoot.querySelector("#quiz-done").addEventListener("click", () => {
    closeModal();
    displayPage(currentPage);
    showToast("¡Lección completada! Ganaste 10 puntos.");
  });
}

function filterLessons() {
  const search = document.querySelector("#lesson-search");
  if (!search) return;
  const query = search.value.toLowerCase().trim();
  const level = document.querySelector("#level-filter").value;
  const status = document.querySelector("#status-filter").value;
  const matches = state.lessons.filter((lesson) =>
    lesson.title.toLowerCase().includes(query)
    && (!level || lesson.level === level)
    && (!status || (status === "published") === lesson.published));
  document.querySelector("#lesson-grid").innerHTML = matches.map(lessonCard).join("")
    || `<div class="empty-state"><strong>No encontramos lecciones</strong>Prueba con otros filtros o crea una nueva.</div>`;
}

document.addEventListener("click", (event) => {
  const roleButton = event.target.closest("[data-role]");
  if (roleButton) {
    role = roleButton.dataset.role;
    document.querySelectorAll(".role-button").forEach((button) => button.classList.toggle("active", button === roleButton));
    document.querySelector("#profile-name").textContent = role === "teacher" ? "Profe Fonseca" : "Estudiante";
    document.querySelector("#profile-role").textContent = role === "teacher" ? "Docente" : "Aprendiz de español";
    displayPage(role === "teacher" ? "Inicio" : "Inicio");
    return;
  }
  const pageButton = event.target.closest("[data-page]");
  if (pageButton) {
    displayPage(pageButton.dataset.page);
    return;
  }
  const action = event.target.closest("[data-action]");
  if (!action) return;
  switch (action.dataset.action) {
    case "new-lesson": openLessonForm(); break;
    case "close-modal": closeModal(); break;
    case "backdrop-close": if (event.target === action) closeModal(); break;
    case "edit-lesson": openLessonForm(state.lessons.find((lesson) => lesson.id === action.dataset.id)); break;
    case "toggle-publish": {
      const lesson = state.lessons.find((item) => item.id === action.dataset.id);
      lesson.published = !lesson.published;
      save("fonseca-lessons", state.lessons);
      displayPage(currentPage);
      showToast(lesson.published ? "Lección publicada para tus estudiantes." : "Lección guardada como borrador.");
      break;
    }
    case "start-lesson": {
      const lesson = state.lessons.find((item) => item.id === action.dataset.id);
      if (lesson && lesson.url) { window.location.href = lesson.url; } else if (lesson) openQuiz(lesson);
      break;
    }
  }
});

document.addEventListener("input", (event) => {
  if (event.target.matches("#lesson-search")) filterLessons();
});
document.addEventListener("change", (event) => {
  if (event.target.matches("#level-filter, #status-filter")) filterLessons();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && modalRoot.innerHTML) closeModal();
});

displayPage("Inicio");
