"use strict";

const preview = document.getElementById("preview-activities");

function paragraph(text, className) {
  const element = document.createElement("p");
  element.textContent = text;
  if (className) element.className = className;
  return element;
}

function details(title) {
  const element = document.createElement("details");
  const summary = document.createElement("summary");
  summary.textContent = title;
  element.append(summary);
  return element;
}

function describe(item) {
  switch (item.type) {
    case "choice":
      return ["Reconoce el significado", item.es];
    case "listen":
      return ["Escucha y reconoce el significado (audio pendiente)", item.audio];
    case "order":
      return ["Escribe la frase", item.en, "Tipo: armar con palabras"];
    case "write":
      return ["Escribe la frase", item.en, "Tipo: traducción escrita"];
    case "dictation":
      return ["Dictado (audio pendiente)", item.audio];
    default:
      throw new Error(`Tipo de ejercicio desconocido: ${item.type}`);
  }
}

const fragment = document.createDocumentFragment();
ADJETIVOS_BORRADOR.forEach((activity, activityIndex) => {
  const activityDetails = details(`Actividad ${activityIndex + 1}: ${activity.title}`);
  activity.parts.forEach((part, partIndex) => {
    const partDetails = details(`Parte ${partIndex + 1}: ${part.title}`);
    partDetails.append(paragraph(`Vocabulario: ${part.vocabulary}`, "vocabulary"));
    const list = document.createElement("ol");
    part.items.forEach(item => {
      const [instruction, prompt, type] = describe(item);
      const row = document.createElement("li");
      row.append(paragraph(instruction));
      if (type) row.append(paragraph(type));
      row.append(paragraph(prompt));
      if (item.options) row.append(paragraph(`Opciones: ${item.options.join(" · ")}`));
      row.append(paragraph(`Respuesta: ${item.answer}`, "answer"));
      list.append(row);
    });
    partDetails.append(list);
    activityDetails.append(partDetails);
  });
  fragment.append(activityDetails);
});
preview.replaceChildren(fragment);
