/* Data store: to sync devices later, replace only these three functions.
   They're async so a cloud database can slot in without other changes. */
const QuoteStore = {
  key: "pherns_quotes_v1",
  async list() {
    try { return JSON.parse(localStorage.getItem(this.key)) || []; }
    catch { return []; }
  },
  async add(text) {
    const all = await this.list();
    all.push({ id: `q${Date.now()}`, text });
    localStorage.setItem(this.key, JSON.stringify(all));
  },
  async remove(id) {
    const all = (await this.list()).filter((q) => q.id !== id);
    localStorage.setItem(this.key, JSON.stringify(all));
  }
};

(() => {
  const STOCK = [
    "You light up the room.", "Start before you feel ready.", "One page at a time.",
    "Rest is part of the plan.", "You have survived every exam so far.",
    "Future doctor, drink some water.", "Small steps still count.",
    "Be gentle with yourself today.", "You belong in that classroom.", "Trust what you studied."
  ];
  // Upload assets/cards/card-01.jpg to card-09.jpg (change if you add more)
  const CARDS = Array.from({ length: 9 }, (_, i) => `./assets/cards/card-0${i + 1}.jpg`);
  const wide = matchMedia("(min-width: 768px) and (min-height: 600px)");

  // Shuffle bag: nothing repeats until everything has been shown, even after a refresh
  function draw(name, ids) {
    const key = `pherns_bag_${name}`;
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(key)) || {}; } catch {}
    let bag = (saved.bag || []).filter((id) => ids.includes(id));
    if (!bag.length) bag = ids.filter((id) => id !== saved.last || ids.length === 1)
      .sort(() => Math.random() - 0.5);
    const last = bag.pop();
    localStorage.setItem(key, JSON.stringify({ bag, last }));
    return last;
  }

  const quotes = async () =>
    [...STOCK.map((text, i) => ({ id: `s${i}`, text })), ...(await QuoteStore.list())];

  const make = (tag, cls, html = "") => {
    const el = document.createElement(tag);
    el.className = cls;
    el.innerHTML = html;
    return el;
  };

  function card(cls) {
    const el = make("div", `qc ${cls}`, `<div class="qc-in">
      <div class="qc-face qc-art"></div>
      <div class="qc-face qc-quote"><b>A<i>♠\uFE0E</i></b><p></p><b class="f">A<i>♠\uFE0E</i></b></div></div>`);
    el.setAttribute("aria-hidden", "true");
    return el;
  }
  function fill(el, src, text) {
    el.querySelector(".qc-art").style.setProperty("--img", `url("${src}")`);
    const p = el.querySelector("p");
    p.textContent = text;
    p.classList.toggle("long", text.length > 40);
  }

  // Background cards, placed before Layer 2 so they paint underneath it
  const layer2 = document.querySelector(".bg-parallax");
  const backdrop = Array.from({ length: 6 }, (_, i) => {
    const el = card(`bg b${i + 1}`);
    layer2.before(el);
    return el;
  });

  async function deal() {
    const all = await quotes();
    const ids = all.map((q) => q.id);
    const first = draw("card", CARDS);
    const rest = CARDS.filter((c) => c !== first).sort(() => Math.random() - 0.5);
    backdrop.forEach((el, i) => {
      const q = all.find((x) => x.id === draw("quote", ids));
      // phones show one card (the first); wide screens show all six
      fill(el, i === 0 ? first : rest[i - 1], q.text);
    });
  }

  /* ----- Phone: one card + quote inventory ----- */
  const sheet = make("div", "q-sheet", `<div class="q-box" role="dialog" aria-label="Quote card">
    <button type="button" class="q-close" aria-label="Close">×</button>
    <div class="q-stage"></div>
    <button type="button" class="q-next">Shuffle ✦</button>
    <ul class="q-list"></ul>
    <form class="q-form"><input maxlength="90" placeholder="Write a quote..." aria-label="New quote" required />
      <button type="submit">Save</button></form></div>`);
  sheet.hidden = true;
  document.body.append(sheet);
  const big = card("big");
  sheet.querySelector(".q-stage").append(big);

  async function showOne(picked) {
    const all = await quotes();
    const q = picked || all.find((x) => x.id === draw("quote", all.map((a) => a.id)));
    big.classList.remove("seen");
    fill(big, draw("card", CARDS), q.text);
    setTimeout(() => big.classList.add("seen"), 250);
  }

  async function renderList() {
    const list = sheet.querySelector(".q-list");
    list.innerHTML = "";
    (await QuoteStore.list()).forEach((q) => {
      const li = make("li", "", "<span></span><button type=\"button\" aria-label=\"Delete quote\">×</button>");
      li.firstChild.textContent = q.text;
      li.lastChild.onclick = async () => { await QuoteStore.remove(q.id); renderList(); };
      list.append(li);
    });
  }

  sheet.querySelector(".q-next").onclick = () => showOne();
  sheet.querySelector(".q-close").onclick = () => (sheet.hidden = true);
  sheet.addEventListener("click", (e) => { if (e.target === sheet) sheet.hidden = true; });
  sheet.querySelector("form").onsubmit = async (e) => {
    e.preventDefault();
    const input = e.target.querySelector("input");
    const text = input.value.trim();
    if (!text) return;
    await QuoteStore.add(text);
    input.value = "";
    renderList();
    showOne({ text });
  };

  const pill = document.getElementById("closestEventLabel");
  pill.setAttribute("role", "button");
  pill.tabIndex = 0;
  const openSheet = () => { sheet.hidden = false; renderList(); showOne(); };
  pill.addEventListener("click", openSheet);
  pill.addEventListener("keydown", (e) => { if (e.key === "Enter") openSheet(); });

  /* ----- iPad and desktop: magnifying glass ----- */
  const toggle = make("button", "lens-toggle", "🔍");
  toggle.type = "button";
  toggle.setAttribute("aria-label", "Magnifying glass");
  toggle.setAttribute("aria-pressed", "false");
  const lens = make("div", "lens");
  lens.hidden = true;
  document.body.append(toggle, lens);

  const hideAll = () => backdrop.forEach((c) => c.classList.remove("seen"));
  function setLens(on) {
    lens.hidden = !on;
    toggle.setAttribute("aria-pressed", String(on));
    if (!on) return hideAll();
    lens.style.left = `${innerWidth * 0.68}px`;
    lens.style.top = `${innerHeight * 0.55}px`;
    look();
  }
  // Reveal whichever card is under the centre of the glass
  function look() {
    const r = lens.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    const hit = backdrop.find((c) => {
      const b = c.getBoundingClientRect();
      return b.width && x > b.left && x < b.right && y > b.top && y < b.bottom;
    });
    backdrop.forEach((c) => c.classList.toggle("seen", c === hit));
  }

  let grab = null;
  lens.addEventListener("pointerdown", (e) => {
    grab = { x: e.clientX - lens.offsetLeft, y: e.clientY - lens.offsetTop };
    lens.setPointerCapture(e.pointerId);
  });
  lens.addEventListener("pointermove", (e) => {
    if (!grab) return;
    lens.style.left = `${Math.min(innerWidth - 80, Math.max(-70, e.clientX - grab.x))}px`;
    lens.style.top = `${Math.min(innerHeight - 80, Math.max(-70, e.clientY - grab.y))}px`;
    look();
  });
  lens.addEventListener("pointerup", () => (grab = null));
  lens.addEventListener("pointercancel", () => (grab = null));
  toggle.onclick = () => setLens(lens.hidden);

  // Title button and layout changes reset everything with a fresh deal
  document.getElementById("homeResetBtn").addEventListener("click", () => { setLens(false); deal(); });
  wide.addEventListener("change", () => { setLens(false); sheet.hidden = true; });
  // The glass and sheet belong to the home page only
  new MutationObserver(() => {
    if (document.body.dataset.view !== "home") { setLens(false); sheet.hidden = true; }
  }).observe(document.body, { attributeFilter: ["data-view"] });

  deal();
})();
