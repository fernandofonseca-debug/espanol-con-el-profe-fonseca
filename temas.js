"use strict";

document.querySelectorAll("[data-topic-toggle]").forEach(toggle => {
  toggle.addEventListener("click", () => {
    const expanded = toggle.getAttribute("aria-expanded") !== "true";
    toggle.setAttribute("aria-expanded", String(expanded));
    document.getElementById(toggle.getAttribute("aria-controls")).hidden = !expanded;
  });
});

const activityButtons = [...document.querySelectorAll("[data-activity-id]")];
const activityStatuses = new Map(
  [...document.querySelectorAll("[data-activity-status]")].map(status => [status.dataset.activityStatus, status])
);
const progressError = document.getElementById("progress-error");

activityButtons.forEach(button => {
  button.addEventListener("click", () => {
    if (!button.disabled) window.location.href = button.dataset.href;
  });
});

try {
  activityButtons.forEach(button => {
    const prerequisite = button.dataset.requires;
    const unlocked = !prerequisite || progresoFamilia.isApproved(prerequisite);
    const approved = progresoFamilia.isApproved(button.dataset.activityId);
    button.disabled = !unlocked;
    activityStatuses.get(button.dataset.activityId).textContent = unlocked
      ? (approved ? "Aprobada · Puedes repetirla" : "Disponible")
      : button.dataset.lockedLabel;
  });
} catch (error) {
  console.error("No se pudo consultar el progreso de las actividades.", error);
  progressError.textContent = error.message;
  progressError.hidden = false;
  activityButtons.filter(button => button.dataset.requires).forEach(button => {
    button.disabled = true;
    activityStatuses.get(button.dataset.activityId).textContent = "Bloqueada";
  });
}
