function validateTask(task) {
  
  const allowedStatus = ["pendiente", "en progreso", "completada"];
  const allowedPriority = ["baja", "media", "alta"];

  if (!task.title || task.title.trim() === "") {
    return { valid: false, error: "El título no puede estar vacío" };
  }

  if (!allowedStatus.includes(task.status)) {
    return { valid: false, error: `El estado debe ser: ${allowedStatus.join(", ")}` };
  }

  if (!allowedPriority.includes(task.priority)) {
    return { valid: false, error: `La prioridad debe ser: ${allowedPriority.join(", ")}` };
  }

  return { valid: true };
}

module.exports = { validateTask };