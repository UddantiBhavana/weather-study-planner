// Pure helpers: none of these change the array that is passed in.
export function makeId() {
  return globalThis.crypto?.randomUUID?.() ??
    `t-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}
export function createTask(text) {
  const name = String(text ?? "").trim();
  return name ? { id: makeId(), name, done: false } : null; // null = rejected
}
export function filterTasks(tasks, filter) {
  if (filter === "open") return tasks.filter(t => !t.done);
  if (filter === "completed") return tasks.filter(t => t.done);
  return [...tasks]; // "all": a copy, never the original array
}
export const toggleTask = (tasks, id) =>
  tasks.map(t => (t.id === id ? { ...t, done: !t.done } : t));
export const removeTask = (tasks, id) => tasks.filter(t => t.id !== id);
// Safe parse of localStorage text: any problem returns [] instead of throwing.
export function parseStored(raw) {
  try {
    const data = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data.filter(t => t && typeof t.id === "string" && t.id &&
      typeof t.name === "string" && typeof t.done === "boolean");
  } catch { return []; }
}
