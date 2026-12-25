.hud {
  position: sticky;
  top: 10px;
  z-index: 900;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  max-width: 960px;
  margin: 0 auto 8px;
}

.home-btn {
  width: min(360px, 84vw);
}

.closest-event {
  margin: 0;
  padding: 6px 12px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.88);
  font-weight: 700;
  font-size: clamp(0.8rem, 1.6vw, 1rem);
}

.desk-frame {
  position: relative;
  width: 100%;
  max-width: 540px;
  aspect-ratio: 9 / 16;
  margin: 0 auto;
}

@media (min-width: 768px) {
  .desk-frame {
    max-width: 820px;
    aspect-ratio: 4 / 3;
  }
}

.under-box-cloth {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
  z-index: 1;
  pointer-events: none;
}

.box-toggle {
  position: relative;
  z-index: 5;
  width: 100%;
  height: 100%;
}

.box-toggle img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.box-contents[hidden] { display: none; }

body[data-box="closed"] .under-box-pool {
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
}

body[data-box="open"] .under-box-pool {
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
}

.under-box-pool .draggable {
  z-index: 14;
}

.draggable {
  position: absolute;
  left: var(--x, 20%);
  top: var(--y, 20%);
  z-index: var(--z, 20);
  width: clamp(64px, 16vw, 128px);
  touch-action: none;
  transform: translate3d(0, 0, 0) scale(var(--hover-scale, 1));
  transition: transform 140ms ease;
}

.item-key      { --x: 20%; --y: 58%; --z: 20; }
.item-medicine { --x: 22%; --y: 68%; --z: 21; }
.item-calendar { --x: 53%; --y: 68%; --z: 22; }
.item-ace      { --x: 31%; --y: 79%; --z: 23; }
.item-film     { --x: 56%; --y: 79%; --z: 24; }
  coursePortalUrl: "https://portal.slu.edu.ph",
  googleCalendarUrl: "https://calendar.google.com",
  semesterEndDate: "2027-05-22", // End of Final Exams (SLU AY 2026-2027 Second Semester)
  milestones: [
    { label: "Prelims", date: "2027-02-16" },
    { label: "Midterms", date: "2027-04-05" },
    { label: "Final Exams", date: "2027-05-17" },
    { label: "Freedom (End of Finals)", date: "2027-05-22" }
  ],
  events: [
    { name: "Second Semester Starts", date: "2027-01-11" },
    { name: "Preliminary Exams", date: "2027-02-16" },
    { name: "iCREaTe 2027", date: "2027-03-15" },
    { name: "Midterm Exams", date: "2027-04-05" },
    { name: "Final Exams", date: "2027-05-17" },
    { name: "Drama Fest / Add Custom Event", date: "2027-05-03" }
  ],
  // Replace with your real Google Drive folder URLs and direct/public preview URLs for daily random pick
  driveFolders: [
    { name: "Lecture Notes", url: "https://drive.google.com/drive/folders/YOUR_FOLDER_1" },
    { name: "Lab Manuals", url: "https://drive.google.com/drive/folders/YOUR_FOLDER_2" },
    { name: "Photos & Memories", url: "https://drive.google.com/drive/folders/YOUR_FOLDER_3" }
  ],
  featuredPhotos: [
    { src: "./assets/box-open.png", caption: "Desk Archive #1" },
    { src: "./assets/page-course.png", caption: "Course Sheet #2" },
    { src: "./assets/paper-events.png", caption: "Notebook #3" }
  ]
};

function loadState() {
  try {
    return JSON.parse(localStorage.getItem(CONFIG.storageKey)) || {
      positions: {},
      todos: []
    };
  } catch {
    return { positions: {}, todos: [] };
  }
}

function saveState() {
  localStorage.setItem(CONFIG.storageKey, JSON.stringify(state));
}

function daysFromToday(isoDate) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const [y, m, d] = isoDate.split("-").map(Number);
  const target = new Date(y, m - 1, d);
  return Math.round((target - today) / 86400000);
}

const state = loadState();
let topZ = 30;
let eventsStep = "cover"; // "cover" -> "doomsday" -> "freedom"

function updateCounters() {
  const next = CONFIG.milestones.find((m) => daysFromToday(m.date) >= 0) || CONFIG.milestones.at(-1);
  const diff = Math.max(0, daysFromToday(next.date));
  document.getElementById("closestEventLabel").textContent = `${diff} days till ${next.label}`;

  const coverImg = document.getElementById("eventsCoverImg");
  const wrap = document.getElementById("notebookWrap");
  const stage = document.getElementById("eventsStage");
  const isCover = eventsStep === "cover";

  stage.dataset.step = eventsStep;
  coverImg.hidden = !isCover;
  wrap.hidden = isCover;
  if (isCover) return;

  const isDoomsday = eventsStep === "doomsday";
  const targetDate = isDoomsday ? next.date : CONFIG.semesterEndDate;
  const count = Math.max(0, daysFromToday(targetDate));

  document.getElementById("notebookImg").src = isDoomsday
    ? "./assets/counter-doomsday.png"
    : "./assets/counter-freedom.png";
  document.getElementById("notebookCount").textContent = String(count);
  document.getElementById("notebookLabel").textContent = isDoomsday
    ? `DOOMSDAY: ${next.label}`
    : "FREEDOM";
}

document.getElementById("eventsNextBtn").addEventListener("click", () => {
  if (eventsStep === "cover") eventsStep = "doomsday";
  else if (eventsStep === "doomsday") eventsStep = "freedom";
  else eventsStep = "doomsday";
  updateCounters();
});

function setView(viewName) {
  document.body.dataset.view = viewName;
  document.querySelectorAll("[data-view-panel]").forEach((panel) => {
    panel.hidden = panel.dataset.viewPanel !== viewName;
  });
}

function setBoxOpen(isOpen) {
  document.body.dataset.box = isOpen ? "open" : "closed";
  document.getElementById("boxImage").src = isOpen ? "./assets/box-open.png" : "./assets/box-closed.png";
  document.getElementById("boxContents").hidden = !isOpen;
}

// Home button: if on sub-page -> Home; if already on Home -> close/reset box
document.getElementById("homeResetBtn").addEventListener("click", () => {
  if (document.body.dataset.view !== "home") {
    setView("home");
  } else {
    setBoxOpen(false);
  }
});

document.getElementById("boxToggleBtn").addEventListener("click", () => {
  const nextOpen = document.body.dataset.box !== "open";
  setBoxOpen(nextOpen);
});

// Pointer drag-vs-tap for .draggable
function initDraggables() {
  document.querySelectorAll(".draggable").forEach((el) => {
    const id = el.dataset.id;
    const saved = state.positions[id];
    if (saved) {
      el.style.setProperty("--x", `${saved.x}px`);
      el.style.setProperty("--y", `${saved.y}px`);
      el.style.setProperty("--z", String(saved.z));
      topZ = Math.max(topZ, saved.z);
    }

    let activePointerId = null;
    let startX = 0;
    let startY = 0;
    let originX = 0;
    let originY = 0;
    let dragging = false;
    const threshold = Number(el.dataset.dragThreshold || 8);

    el.addEventListener("pointerdown", (e) => {
      if (activePointerId !== null) return;
      activePointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      const rect = el.getBoundingClientRect();
      const parentRect = el.offsetParent.getBoundingClientRect();
      originX = rect.left - parentRect.left;
      originY = rect.top - parentRect.top;
      dragging = false;
      topZ += 1;
      el.style.setProperty("--z", String(topZ));
      el.setPointerCapture(e.pointerId);
    });

    el.addEventListener("pointermove", (e) => {
      if (e.pointerId !== activePointerId) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (!dragging && Math.hypot(dx, dy) >= threshold) {
        dragging = true;
      }
      if (!dragging) return;

      const parent = el.offsetParent;
      const maxX = Math.max(0, parent.clientWidth - el.offsetWidth);
      const maxY = Math.max(0, parent.clientHeight - el.offsetHeight);
      const clampedX = Math.min(Math.max(0, originX + dx), maxX);
      const clampedY = Math.min(Math.max(0, originY + dy), maxY);

      el.style.left = `${clampedX}px`;
      el.style.top = `${clampedY}px`;
    });

    const finish = (e) => {
      if (e.pointerId !== activePointerId) return;
      activePointerId = null;
      if (dragging) {
        const x = parseFloat(el.style.left) || 0;
        const y = parseFloat(el.style.top) || 0;
        state.positions[id] = { x, y, z: topZ };
        saveState();
      } else if (el.dataset.type === "view") {
        setView(el.dataset.target);
      }
    };

    el.addEventListener("pointerup", finish);
    el.addEventListener("pointercancel", finish);
  });
}

// Re-clamp saved positions on viewport resize / orientation change
window.addEventListener("resize", () => {
  document.querySelectorAll(".draggable").forEach((el) => {
    const parent = el.offsetParent;
    if (!parent) return;
    const currentLeft = parseFloat(el.style.left);
    const currentTop = parseFloat(el.style.top);
    if (Number.isNaN(currentLeft) || Number.isNaN(currentTop)) return;
    const maxX = Math.max(0, parent.clientWidth - el.offsetWidth);
    const maxY = Math.max(0, parent.clientHeight - el.offsetHeight);
    el.style.left = `${Math.min(Math.max(0, currentLeft), maxX)}px`;
    el.style.top = `${Math.min(Math.max(0, currentTop), maxY)}px`;
  });
}, { passive: true });

// Parallax scroll (Layer 2)
window.addEventListener("scroll", () => {
  const shift = Math.round(window.scrollY * -0.25);
  document.documentElement.style.setProperty("--parallax-y", `${shift}px`);
}, { passive: true });

// Events list
document.getElementById("sluEventsList").innerHTML = CONFIG.events
  .map((ev) => `<li><strong>${ev.date}</strong> — ${ev.name}</li>`)
  .join("");

// Color-coded To-Do List (persists until checkmark is pressed)
function renderTodos() {
  const list = document.getElementById("todoList");
  list.innerHTML = "";
  state.todos.forEach((item) => {
    const li = document.createElement("li");
    li.className = "todo-item";
    li.dataset.priority = item.priority;

    const span = document.createElement("span");
    span.textContent = `${item.text}${item.due ? ` (Due: ${item.due})` : ""}`;

    const checkBtn = document.createElement("button");
    checkBtn.type = "button";
    checkBtn.textContent = "✓";
    checkBtn.ariaLabel = "Complete and remove task";
    checkBtn.addEventListener("click", () => {
      state.todos = state.todos.filter((t) => t.id !== item.id);
      saveState();
      renderTodos();
    });

    li.append(span, checkBtn);
    list.appendChild(li);
  });
}

document.getElementById("todoForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const text = document.getElementById("todoText").value.trim();
  if (!text) return;
  state.todos.push({
    id: crypto.randomUUID(),
    text,
    due: document.getElementById("todoDue").value,
    priority: document.getElementById("todoPriority").value
  });
  saveState();
  renderTodos();
  e.target.reset();
});

// Archive: folders + daily deterministic random photo
function renderArchive() {
  const now = new Date();
  const seed = now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate();
  const pick = CONFIG.featuredPhotos[seed % CONFIG.featuredPhotos.length];
  document.getElementById("featuredPhotoImg").src = pick.src;
  document.getElementById("featuredPhotoCaption").textContent = `Daily Featured: ${pick.caption}`;

  document.getElementById("driveFolders").innerHTML = CONFIG.driveFolders
    .map((f) => `<a class="folder-link" href="${f.url}" target="_blank" rel="noopener">${f.name}</a>`)
    .join("");
}

// Init
document.getElementById("coursePortalLink").href = CONFIG.coursePortalUrl;
document.getElementById("gcalLink").href = CONFIG.googleCalendarUrl;
initDraggables();
updateCounters();
renderTodos();
renderArchive();
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) updateCounters();
});
