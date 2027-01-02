"use strict";

const ProfesorDatos = (() => {
  const activities = [
    ...[1, 2, 3, 4, 5, 6].map(n => ({id:`familia-${n}`, label:`familia-${n}`})),
    // La Actividad 1 de adjetivos guarda sus notas con el sufijo v3.
    ...[1, 2, 3, 4, 5].map(n => ({id:n === 1 ? "adjetivos-1-v3" : `adjetivos-${n}`, label:`adjetivos-${n}`}))
  ];
  const headers = ["Nombre", "Correo", "XP", "Streak", "Último avance", ...activities.map(a => a.label)];

  const text = value => typeof value === "string" ? value : "";
  const number = value => Number.isFinite(value) ? value : 0;

  function scores(parts) {
    const values = [1, 2, 3, 4, 5].map(n => parts?.[`s${n}`]);
    if (!values.some(Number.isFinite)) return "";
    return values.map(v => Number.isFinite(v) ? v : "-").join(" | ");
  }

  function row(data) {
    const avance = data?.avance || {};
    return [
      text(avance.name) || text(data?.nombre),
      text(data?.email),
      number(avance.xp),
      number(avance.streak),
      text(avance.last),
      ...activities.map(a => scores(avance.done?.[a.id]))
    ];
  }

  function rows(docs) {
    return docs
      .filter(doc => /^estudiantes\/[^/]+\/progreso\/general$/.test(doc.ref.path))
      .map(doc => row(doc.data()))
      .sort((a, b) => a[0].localeCompare(b[0], "es"));
  }

  function cell(value) {
    let result = String(value);
    // Evita que Excel o Sheets ejecuten como fórmula un texto escrito por un estudiante.
    if (typeof value === "string" && /^[\s]*[=+\-@]/.test(result)) result = `'${result}`;
    return `"${result.replace(/"/g, '""')}"`;
  }

  function csv(data) {
    // El BOM permite que Excel reconozca los acentos.
    return "\uFEFF" + [headers, ...data].map(line => line.map(cell).join(",")).join("\r\n");
  }

  return {headers, rows, csv};
})();

if (typeof module !== "undefined") module.exports = ProfesorDatos;
