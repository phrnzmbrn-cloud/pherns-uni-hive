const CONFIG = {
  storageKey: "pherns_uni_hive_v4",
  coursePortalUrl: "https://webportal.slu.edu.ph/students/classsched",
  googleCalendarUrl: "https://calendar.google.com/calendar/u/1/r",
  semesterEndDate: "2027-05-22", // End of Final Exams (SLU AY 2026-2027 Second Semester)
  milestones: [
    { label: "Prelims", date: "2027-02-16" },
    { label: "Midterms", date: "2027-04-05" },
    { label: "Final Exams", date: "2027-05-17" },
    { label: "Freedom (End of Finals)", date: "2027-05-22" }
  ],
  events: [ // SLU AY 2026-2027, second semester
    { name: "Registration", date: "2027-01-04", end: "2027-01-09" },
    { name: "Start of Classes", date: "2027-01-11" },
    { name: "Chinese New Year", date: "2027-02-06" },
    { name: "Preliminary Exams", date: "2027-02-16", end: "2027-02-23" },
    { name: "iCREaTe 2027", date: "2027-03-15", end: "2027-03-18" },
    { name: "Day of Pause", date: "2027-03-19" },
    { name: "Academic Break (no classes)", date: "2027-03-20", end: "2027-03-24" },
    { name: "Holy Week (no classes)", date: "2027-03-25", end: "2027-03-28" },
    { name: "Midterm Exams", date: "2027-04-05", end: "2027-04-13" },
    { name: "Araw ng Kagitingan (no classes)", date: "2027-04-09" },
    { name: "Labor Day (no classes)", date: "2027-05-01" },
    { name: "Internationalization Week", date: "2027-05-03", end: "2027-05-06" },
    { name: "Gawad San Luis for Students", date: "2027-05-07" },
    { name: "Final Exams", date: "2027-05-17", end: "2027-05-22" },
    { name: "Baccalaureate Mass & Graduation", date: "2027-06-29", end: "2027-07-02" }
  ],
  // Replace with your real Google Drive folder URLs and direct/public preview URLs for daily random pick
  driveFolders: [
    { name: "Lecture Notes", url: "https://drive.google.com/drive/folders/1SFBX1GD0Wv8F8S7I-dTVKrNnQTyZF3Yz" },
    { name: "Lab Manuals", url: "https://drive.google.com/drive/folders/1BtfDjia73EDi8-QD1-Iv_wPD9qKKLJWR" },
    { name: "Photos & Memories", url: "https://drive.google.com/drive/folders/17DyEL9zQQ5p_OjbKNNE9lsvsmKywxrIf" }
  ],
  // Daily photo from Google Drive
  driveApiKey: "AIzaSyAdO6pPzDSaCrwpZkHSXrXbkeH-8zEzTm4",
  photoFolderId: "17DyEL9zQQ5p_OjbKNNE9lsvsmKywxrIf",
  // Shown only if Drive can't be reached
  featuredPhotos: [
    { src: "./assets/box-open.png", caption: "Desk Archive #1" },
    { src: "./assets/page-course.png", caption: "Course Sheet #2" },
    { src: "./assets/paper-events.jpg", caption: "Notebook #3" }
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

const shortDate = (iso) =>
  new Date(`${iso}T00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" });

function renderEvents() {
  const list = document.getElementById("sluEventsList");
  list.innerHTML = "";
  const all = [...CONFIG.events, ...(state.customEvents || [])]
    .sort((a, b) => a.date.localeCompare(b.date));
  all.forEach((ev) => {
    const li = document.createElement("li");
    li.classList.toggle("past", daysFromToday(ev.end || ev.date) < 0);
    const when = document.createElement("b");
    when.textContent = shortDate(ev.date) + (ev.end ? ` – ${shortDate(ev.end)}` : "");
    const name = document.createElement("span");
    name.textContent = ev.name;
    li.append(when, name);
    if (ev.id) {
      const del = document.createElement("button");
      del.type = "button";
      del.textContent = "×";
      del.ariaLabel = `Delete ${ev.name}`;
      del.addEventListener("click", () => {
        state.customEvents = state.customEvents.filter((c) => c.id !== ev.id);
        saveState();
        renderEvents();
      });
      li.append(del);
    }
    list.append(li);
  });
}

// Next milestone tag on the open tin: hover, tap or long-press
const tag = document.createElement("button");
tag.type = "button";
tag.className = "milestone-tag";
tag.innerHTML = "<b aria-hidden=\"true\">⚑</b><span></span>";
document.querySelector(".desk-frame").append(tag);
tag.addEventListener("click", () => tag.classList.toggle("on"));
tag.addEventListener("contextmenu", (e) => { e.preventDefault(); tag.classList.add("on"); });
document.getElementById("boxToggleBtn").addEventListener("click", () => tag.classList.remove("on"));

function updateCounters() {
  const upcoming = CONFIG.milestones.filter((m) => daysFromToday(m.date) >= 0);
  const list = upcoming.length ? upcoming : [CONFIG.milestones.at(-1)];
  const next = list[0];
  const label = `${Math.max(0, daysFromToday(next.date))} days till ${next.label}`;

  document.getElementById("closestEventLabel").textContent = label;
  document.getElementById("nbNext").textContent = `✶ ${label} ✶`;

 // Show all upcoming milestones in the tin box flag tag (one row per milestone)
  const items = list.map((m) => {
    const span = document.createElement("span");
    span.className = "flag-item";
    span.textContent = `${Math.max(0, daysFromToday(m.date))} days till ${m.label.toLowerCase()}`;
    return span;
  });
  tag.lastChild.replaceChildren(...items);
  tag.setAttribute(
    "aria-label",
    `Upcoming milestones: ${list.map((m) => `${Math.max(0, daysFromToday(m.date))} days till ${m.label}`).join(", ")}`
  );

  // Colour the countdown letter by letter, wrapping only between words
  const days = Math.max(0, daysFromToday(CONFIG.semesterEndDate));
  const text = `FREEDOM COUNTER: ${days} DAYS TILL FREE`;
  const box = document.getElementById("freedomText");
  box.setAttribute("aria-label", text);
  let n = 0;
  box.innerHTML = text.split(" ").map((word) =>
    `<span aria-hidden="true" class="${/^\d+$/.test(word) ? "big" : ""}">${
      [...word].map((c) => `<em class="c${n++ % 6}">${c}</em>`).join("")
    }</span>`).join(" ");
}

// Notebook: cover -> events -> countdown -> cover
const nbPages = [...document.querySelectorAll(".nb-page")];
let nbPage = 0;
let flipping = false;

function showPage(i) {
  nbPage = i;
  nbPages.forEach((p, n) => (p.hidden = n !== i));
  document.getElementById("nbFlip").textContent = ["Open ✦", "Next page ✦", "Close book ✦"][i];
}

function flipPage() {
  if (flipping) return;
  const next = (nbPage + 1) % nbPages.length;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return showPage(next);
  const closing = next === 0;
  const moving = nbPages[closing ? next : nbPage];
  flipping = true;
  nbPages[next].hidden = false;
  moving.style.zIndex = 2;
  const frames = [
    { transform: "rotateY(0deg)", opacity: 1 },
    { transform: "rotateY(-70deg)", opacity: 1, offset: 0.65 },
    { transform: "rotateY(-105deg)", opacity: 0 }
  ];
  if (closing) frames.splice(0, 3, frames[2],
    { transform: "rotateY(-70deg)", opacity: 1, offset: 0.35 }, frames[0]);
  const done = () => {
    moving.style.zIndex = "";
    flipping = false;
    showPage(next);
  };
  const anim = moving.animate(frames, { duration: 650, easing: "ease-in-out" });
  anim.onfinish = done;
  anim.oncancel = done;
}

document.getElementById("notebook").addEventListener("click", (e) => {
  if (!e.target.closest("button, input, form")) flipPage();
});
document.getElementById("nbFlip").addEventListener("click", flipPage);
document.getElementById("nbHome").addEventListener("click", () => setView("home"));
document.getElementById("eventForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("eventName").value.trim();
  const date = document.getElementById("eventDate").value;
  if (!name || !date) return;
  state.customEvents = [...(state.customEvents || []), { id: `ev${Date.now()}`, name, date }];
  saveState();
  renderEvents();
  e.target.reset();
});

function setView(name) {
  if (name === document.body.dataset.view) return;
  if (name === "home") return history.back();
  history.pushState({ view: name }, "");
  showView(name);
}
addEventListener("popstate", (e) => showView(e.state?.view || "home"));

function showView(viewName) {
  if (viewName === "events") showPage(0); // always starts closed
  document.body.dataset.view = viewName;
  document.querySelectorAll("[data-view-panel]").forEach((panel) => {
    panel.hidden = panel.dataset.viewPanel !== viewName;
  });
}

new Image().src = "./assets/box-open.png"; // preload, so the first open doesn't flash

function setBoxOpen(isOpen) {
  const wasOpen = document.body.dataset.box === "open";
  const img = document.getElementById("boxImage");

  document.body.dataset.box = isOpen ? "open" : "closed";
  img.src = isOpen ? "./assets/box-open.png" : "./assets/box-closed.png";
  img.alt = isOpen ? "Open box" : "Closed box";
  document.getElementById("boxContents").hidden = !isOpen;
  document.getElementById("boxToggleBtn")
    .setAttribute("aria-label", isOpen ? "Close box" : "Open box");

  if (isOpen === wasOpen) return;

  if (navigator.vibrate) navigator.vibrate(isOpen ? 18 : 10); // no effect on iPhone
  if (img.animate && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    img.animate(
      [{ scale: "1.08 0.9" }, { scale: "0.97 1.04" }, { scale: "1 1" }],
      { duration: 320, easing: "ease-out" }
    );
  }
}

// Title button: always go home with the box closed
document.getElementById("homeResetBtn").addEventListener("click", () => {
  setBoxOpen(false);
  setView("home");
  window.scrollTo(0, 0);
});

document.getElementById("boxToggleBtn").addEventListener("click", () => {
  setBoxOpen(document.body.dataset.box !== "open");
});

// Closed again when the browser restores the page from its back/forward cache
window.addEventListener("pageshow", (e) => {
  if (e.persisted) setBoxOpen(false);
});

// Move one item to the top, keeping all layers numbered 20-24
function bringToFront(el) {
  const zOf = (n) => Number(getComputedStyle(n).getPropertyValue("--z")) || 0;
  const others = [...document.querySelectorAll(".draggable")]
    .filter((n) => n !== el)
    .sort((a, b) => zOf(a) - zOf(b));
  state.z = state.z || {};
  [...others, el].forEach((n, i) => {
    const id = n.dataset.id;
    n.style.setProperty("--z", String(20 + i));
    state.z[id] = 20 + i;
    if (state.positions[id]) state.positions[id].z = 20 + i;
  });
  saveState();
}

// Pointer drag-vs-tap for .draggable
function initDraggables() {
  document.querySelectorAll(".draggable").forEach((el) => {
    const id = el.dataset.id;
    const saved = state.positions[id];
    if (saved) {
      const unit = saved.pct ? "%" : "px";
      // old pixel positions only fit the phone-sized layout
      if (saved.pct || !matchMedia("(min-width: 768px) and (min-height: 600px)").matches) {
        el.style.setProperty("--x", `${saved.x}${unit}`);
        el.style.setProperty("--y", `${saved.y}${unit}`);
      }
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
      originX = el.offsetLeft;
      originY = el.offsetTop;
      dragging = false;
      bringToFront(el);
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
      // never let an item be dropped above the top of the page
      const minY = Math.max(0, -(parent.getBoundingClientRect().top + window.scrollY));
      const clampedY = Math.min(Math.max(minY, originY + dy), maxY);

      el.style.left = `${clampedX}px`;
      el.style.top = `${clampedY}px`;
    });

    const finish = (e) => {
      if (e.pointerId !== activePointerId) return;
      activePointerId = null;
      if (dragging) {
        const x = (el.offsetLeft / el.offsetParent.clientWidth) * 100;
        const y = (el.offsetTop / el.offsetParent.clientHeight) * 100;
        el.style.left = `${x}%`;
        el.style.top = `${y}%`;
        state.positions[id] = { x, y, pct: true, z: Number(el.style.getPropertyValue("--z")) };
        saveState();
      } else if (e.type === "pointerup" && el.dataset.type === "view") {
        setView(el.dataset.target);
      }
    };

    el.addEventListener("pointerup", finish);
    el.addEventListener("pointercancel", finish);
  });
}

// Parallax scroll (Layer 2)
let parallaxQueued = false;
window.addEventListener("scroll", () => {
  if (parallaxQueued) return;
  parallaxQueued = true;
  requestAnimationFrame(() => {
    const shift = Math.max(-30, window.scrollY * -0.35);
    document.documentElement.style.setProperty("--parallax-y", `${shift}px`);
    parallaxQueued = false;
  });
}, { passive: true });

// To-do cards: add, tick (done / not done), delete
function renderTodos() {
  const list = document.getElementById("todoList");
  const showDone = document.getElementById("todoFilter").value === "done";
  list.innerHTML = "";
  const items = state.todos.filter((t) => Boolean(t.done) === showDone);
  if (!items.length) {
    list.innerHTML = `<li class="todo-empty">${showDone ? "Nothing done yet." : "No tasks. Tap + to add one."}</li>`;
    return;
  }
  items.forEach((item) => {
    const li = document.createElement("li");
    li.className = "todo-item";
    li.dataset.priority = item.priority;
    li.innerHTML = `<span class="todo-icon" aria-hidden="true">📝</span>
      <span class="todo-copy"><strong></strong><small></small></span>
      <button type="button" class="todo-del" aria-label="Delete task">×</button>
      <input type="checkbox" class="todo-check" aria-label="Done" />`;
    li.querySelector("strong").textContent = item.text;
    li.querySelector("small").textContent =
      `${item.priority} priority${item.due ? ` · due ${shortDate(item.due)}` : ""}`;
    const check = li.querySelector(".todo-check");
    check.checked = Boolean(item.done);
    check.addEventListener("change", () => {
      item.done = check.checked;
      saveState();
      renderTodos();
    });
    li.querySelector(".todo-del").addEventListener("click", () => {
      state.todos = state.todos.filter((t) => t.id !== item.id);
      saveState();
      renderTodos();
    });
    list.appendChild(li);
  });
}

document.getElementById("todoFilter").addEventListener("change", renderTodos);
document.getElementById("todoAddToggle").addEventListener("click", (e) => {
  const form = document.getElementById("todoForm");
  form.hidden = !form.hidden;
  e.currentTarget.setAttribute("aria-expanded", String(!form.hidden));
  if (!form.hidden) document.getElementById("todoText").focus();
});
document.getElementById("todoForm").addEventListener("submit", () => {
  document.getElementById("todoFilter").value = "ongoing";
});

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

// Archive: folder links + one photo a day from the Drive photo folder
function showPhoto(src, caption) {
  document.getElementById("featuredPhotoImg").src = src;
  document.getElementById("featuredPhotoCaption").textContent = caption;
}

async function renderArchive() {
  document.getElementById("driveFolders").innerHTML = CONFIG.driveFolders
    .map((f) => `<a class="folder-link" href="${f.url}" target="_blank" rel="noopener">${f.name}</a>`)
    .join("");

  // Whole days in local time, so the photo changes at midnight
  const now = new Date();
  const day = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000);

  try {
    const query = new URLSearchParams({
      q: `'${CONFIG.photoFolderId}' in parents and mimeType contains 'image/' and trashed = false`,
      fields: "files(id,name)",
      orderBy: "name",
      pageSize: "1000",
      key: CONFIG.driveApiKey
    });
    const res = await fetch(`https://www.googleapis.com/drive/v3/files?${query}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || res.status);
    if (!data.files.length) throw new Error("No photos found in the folder");
    const photo = data.files[day % data.files.length];
    showPhoto(`https://drive.google.com/thumbnail?id=${photo.id}&sz=w1600`, "Photo of the day");
  } catch (err) {
    console.warn("Drive photo failed:", err.message);
    const pick = CONFIG.featuredPhotos[day % CONFIG.featuredPhotos.length];
    showPhoto(pick.src, `Daily Featured: ${pick.caption}`);
  }
}

// Graceful fallback indicator if any PNG/JPG asset is missing or misnamed in assets/
document.querySelectorAll("img").forEach((img) => {
  img.addEventListener("error", () => {
    img.dataset.missing = "true";
    img.style.outline = "2px dashed #b71c1c";
    img.style.background = "rgba(255, 235, 238, 0.85)";
    console.warn("Missing asset:", img.getAttribute("src"));
  }, { once: true });
});

// Music: list your files here (names are case-sensitive on GitHub Pages)
const TRACKS = ["./assets/audio/track1.mp3"];
const music = document.getElementById("bgMusic");
const disc = document.getElementById("discBtn");
let track = 0;
music.src = TRACKS[track];

// play() runs directly inside the tap, which phones require
const playMusic = () => music.play().catch((err) => console.warn("Can't play:", music.src, err));
disc.addEventListener("click", () => (music.paused ? playMusic() : music.pause()));

["play", "pause"].forEach((type) => music.addEventListener(type, () => {
  const on = !music.paused;
  disc.classList.toggle("playing", on);
  disc.setAttribute("aria-pressed", String(on));
  disc.setAttribute("aria-label", on ? "Pause music" : "Play music");
}));
music.addEventListener("ended", () => {
  track = (track + 1) % TRACKS.length;
  music.src = TRACKS[track];
  playMusic();
});

// Init
document.querySelectorAll(".draggable").forEach((el) => {
  const z = state.z && state.z[el.dataset.id];
  if (z) el.style.setProperty("--z", String(z));
});
document.getElementById("coursePortalLink").href = CONFIG.coursePortalUrl;
document.getElementById("gcalLink").href = CONFIG.googleCalendarUrl;
initDraggables();
updateCounters();
renderEvents();
renderTodos();
renderArchive();
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) updateCounters();
});

// iPad-style hover: the button grows and leans toward the pointer
document.querySelectorAll(".draggable, .home-btn").forEach((el) => {
  const reach = el.classList.contains("home-btn") ? 6 : 12;
  const settle = () => {
    el.classList.remove("lift");
    el.style.translate = "";
  };
  const follow = (e) => {
    el.classList.add("lift");
    // While an item is being dragged it stays lifted but doesn't lean
    if (e.buttons && el.classList.contains("draggable")) {
      el.style.translate = "";
      return;
    }
    const r = el.getBoundingClientRect();
    const x = Math.max(-0.5, Math.min(0.5, (e.clientX - r.left) / r.width - 0.5));
    const y = Math.max(-0.5, Math.min(0.5, (e.clientY - r.top) / r.height - 0.5));
    el.style.translate = `${x * reach}px ${y * reach}px`;
  };

  el.addEventListener("pointerdown", () => el.classList.add("lift"));
  el.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "touch") follow(e);
  });
  el.addEventListener("pointerleave", settle);
  el.addEventListener("pointerup", settle);
  el.addEventListener("pointercancel", settle);
});

// First-visit introduction
if (!localStorage.getItem("pherns_intro_v1")) {
  const intro = document.createElement("dialog");
  intro.className = "intro";
  intro.innerHTML = `<h2>Welcome to the Hive</h2><ul>
    <li>Tap the tin to open it, then tap an item. You can drag items around.</li>
    <li>The countdown pill (or the magnifying glass on big screens) shows quote cards.</li>
    <li>✉ sends an anonymous message. The disc plays music.</li>
    <li>Tap the big title to go home.</li></ul><button type="button">Okay</button>`;
  document.body.append(intro);
  intro.querySelector("button").onclick = () => intro.close();
  intro.addEventListener("close", () => { localStorage.setItem("pherns_intro_v1", "1"); intro.remove(); });
  intro.showModal();
}
