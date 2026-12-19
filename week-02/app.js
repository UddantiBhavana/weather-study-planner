import { createTask, filterTasks, toggleTask, removeTask, parseStored } from "./tasks.js";
const KEY = "week02.tasks"; // tasks only: no sensitive data is stored
const $ = id => document.getElementById(id);
let tasks = load();
let filter = "all";

function load() {
  try { return parseStored(localStorage.getItem(KEY) ?? "[]"); } catch { return []; }
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(tasks)); } catch { /* storage blocked: app still works */ }
}

// ---- Weather (fixture files, simulated) ----
async function loadWeather() {
  const box = $("weather"), file = $("city").value;
  $("retry").hidden = true;
  box.innerHTML = '<span class="spin"></span>Loading weather…';
  try {
    await new Promise(r => setTimeout(r, 600)); // fake delay so loading is visible
    const res = await fetch(`data/${file}`);
    if (!res.ok) throw new Error(`Could not load ${file} (HTTP ${res.status}).`);
    const w = await res.json(); // throws on malformed JSON
    if (!w || typeof w.city !== "string" || typeof w.tempC !== "number") throw new Error("Weather data is missing fields.");
    box.textContent = `${w.city}: ${w.tempC}°C, ${w.condition}, humidity ${w.humidity}%. ${w.studyTip}`;
  } catch (e) {
    box.innerHTML = "";
    const p = document.createElement("p");
    p.className = "err";
    p.textContent = e instanceof SyntaxError ? "Weather file is not valid JSON." : e.message;
    box.append(p);
    $("retry").hidden = false;
  }
}
$("city").addEventListener("change", loadWeather);
$("retry").addEventListener("click", loadWeather);

// ---- Tasks ----
function render() {
  const ul = $("list");
  ul.replaceChildren();
  const shown = filterTasks(tasks, filter);
  if (!shown.length) {
    const li = document.createElement("li");
    li.textContent = "No tasks here. Add one above.";
    ul.append(li);
  }
  for (const t of shown) {
    const li = document.createElement("li");
    li.dataset.id = t.id;
    if (t.done) li.className = "done";
    const cb = document.createElement("input");
    cb.type = "checkbox"; cb.checked = t.done; cb.style.width = "auto";
    cb.setAttribute("aria-label", `Mark done: ${t.name}`);
    cb.addEventListener("change", () => { tasks = toggleTask(tasks, t.id); save(); render(); });
    const span = document.createElement("span");
    span.textContent = t.name; // textContent => user text is never run as HTML
    const del = document.createElement("button");
    del.textContent = "Delete";
    del.addEventListener("click", () => { tasks = removeTask(tasks, t.id); save(); render(); });
    li.append(cb, span, del);
    ul.append(li);
  }
}
$("form").addEventListener("submit", e => {
  e.preventDefault();
  const t = createTask($("text").value);
  if (!t) { $("msg").textContent = "Enter a task name before adding."; return; }
  $("msg").textContent = "";
  tasks = [...tasks, t]; // duplicate names are allowed; IDs are always unique
  save(); $("text").value = ""; render();
});
document.querySelectorAll(".filters button").forEach(b =>
  b.addEventListener("click", () => {
    filter = b.dataset.f;
    document.querySelectorAll(".filters button").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    render();
  }));

loadWeather(); render();
