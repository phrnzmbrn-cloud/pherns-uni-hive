/* Quotes live in Supabase. Paste your two values here (see supabase.sql).
   While empty, quotes stay on this device. Never paste the secret/service_role key. */
const SUPABASE_URL = "https://avtebehfmssuyyakrdlo.supabase.co"; // https://xxxx.supabase.co
const SUPABASE_KEY = "sb_publishable_vNXUTHCrnP2MOtfHQLhG-Q_f2PLjM5C"; // anon or publishable key

const QuoteStore = {
  key: "pherns_quotes_v1",
  online: Boolean(SUPABASE_URL && SUPABASE_KEY),
  cached() {
    try { return JSON.parse(localStorage.getItem(this.key)) || []; }
    catch { return []; }
  },
  save(all) { localStorage.setItem(this.key, JSON.stringify(all)); },
  session() { return JSON.parse(localStorage.getItem("pherns_auth") || "null"); },
  async token(type, body) {
    const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=${type}`, {
      method: "POST", headers: { apikey: SUPABASE_KEY, "Content-Type": "application/json" }, body: JSON.stringify(body)
    });
    if (!res.ok) { localStorage.removeItem("pherns_auth"); throw new Error("login"); }
    const s = await res.json();
    localStorage.setItem("pherns_auth", JSON.stringify({ access: s.access_token, refresh: s.refresh_token, until: Date.now() + (s.expires_in - 60) * 1000 }));
  },
  async request(path, options = {}, write = false) {
    const headers = { apikey: SUPABASE_KEY, "Content-Type": "application/json" };
    if (write) {
      let s = this.session();
      if (!s) throw new Error("login");
      if (Date.now() > s.until) { await this.token("refresh_token", { refresh_token: s.refresh }); s = this.session(); }
      headers.Authorization = `Bearer ${s.access}`;
    }
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, { ...options, headers });
    if (!res.ok) throw new Error(res.status === 401 || res.status === 403 ? "login" : `Error ${res.status}`);
    return options.method ? null : res.json();
  },
  async list() {
    if (!this.online) return this.cached();
    try {
      const all = (await this.request("quotes?select=id,text&order=created_at")).map((q) => ({ id: `q${q.id}`, text: q.text }));
      this.save(all);
      return all;
    } catch { return this.cached(); } // offline: last copy
  },
  async add(text) {
    if (!this.online) return this.save([...this.cached(), { id: `q${Date.now()}`, text }]);
    await this.request("quotes", { method: "POST", body: JSON.stringify({ text }) }, true);
  },
  async remove(id) {
    if (!this.online) return this.save(this.cached().filter((q) => q.id !== id));
    await this.request(`quotes?id=eq.${id.slice(1)}`, { method: "DELETE" }, true);
  }
};

(() => {
  const STOCK = [
    "Break the pattern today, or the loop will repeat tomorrow",
    "This is not the end of your story.",
    "It always seems impossible until it's done.",
    "Just do some creative shit",
    "I was created to create.",
    "You have nothing to lose because nothing is yours",
    "The sun will rise and shine again. So shall you.",
    "What's for you will find you."
  ];
  // Upload assets/cards/card-01.jpg to card-09.jpg (change if you add more)
  const CARDS = Array.from({ length: 9 }, (_, i) => `./assets/cards/card-${String(i + 1).padStart(2, "0")}.jpg`);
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

  // Deals different quotes each time; none repeats until the whole pool has been shown
  function pickQuotes(all, count) {
    const key = "pherns_quote_seen";
    let seen = [];
    try { seen = JSON.parse(localStorage.getItem(key)) || []; } catch {}
    const picked = [];
    while (picked.length < Math.min(count, all.length)) {
      let pool = all.filter((q) => !seen.includes(q.id) && !picked.includes(q));
      if (!pool.length) {
        seen = picked.map((q) => q.id); // new cycle: this deal stays on cooldown
        pool = all.filter((q) => !picked.includes(q));
        const last = localStorage.getItem("pherns_quote_last");
        if (pool.length > 1) pool = pool.filter((q) => q.id !== last);
      }
      const q = pool[Math.floor(Math.random() * pool.length)];
      picked.push(q);
      seen.push(q.id);
    }
    localStorage.setItem(key, JSON.stringify(seen));
    localStorage.setItem("pherns_quote_last", picked.at(-1)?.id || "");
    return picked;
  }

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
    // phones show one card; wide screens show six with six different quotes
    const picked = pickQuotes(await quotes(), wide.matches ? backdrop.length : 1);
    const first = draw("card", CARDS);
    const rest = CARDS.filter((c) => c !== first).sort(() => Math.random() - 0.5);
    backdrop.forEach((el, i) => {
      if (picked[i]) fill(el, i === 0 ? first : rest[i - 1], picked[i].text);
    });
  }

  /* ----- Phone: one card + quote inventory ----- */
  const sheet = make("div", "q-sheet", `<div class="q-box" role="dialog" aria-label="Quote card">
    <button type="button" class="q-close" aria-label="Close">×</button>
    <div class="q-stage"></div>
    <button type="button" class="q-next">Shuffle ✦</button>
    <ul class="q-list"></ul>
    <form class="q-form"><input maxlength="90" placeholder="Write a quote..." aria-label="New quote" required />
      <button type="submit">Save</button></form>
    <form class="q-form q-login" hidden><input type="email" placeholder="Owner email" aria-label="Email" required />
      <input type="password" placeholder="Password" aria-label="Password" required /><button type="submit">Log in</button></form>
    <output></output></div>`);
  sheet.hidden = true;
  document.body.append(sheet);
  const big = card("big");
  sheet.querySelector(".q-stage").append(big);
  big.removeAttribute("aria-hidden");
  big.setAttribute("role", "button");
  big.setAttribute("aria-label", "Flip card");
  big.tabIndex = 0;
  const peel = make("div", "peel", "<i></i>");
  big.append(peel);
  const flip = () => big.classList.toggle("seen");
  big.addEventListener("keydown", (e) => { if (e.key === "Enter") flip(); });

  let pull = null;
  const REST = 26;
  const endPull = () => {
    pull = null;
    big.classList.remove("peeling");
    big.style.setProperty("--p", `${REST}px`);
  };
  big.addEventListener("pointerdown", (e) => {
    pull = { x: e.clientX, y: e.clientY, corner: peel.contains(e.target), size: REST };
    if (pull.corner) big.setPointerCapture(e.pointerId);
  });
  big.addEventListener("pointermove", (e) => {
    if (!pull?.corner) return;
    const drag = (pull.x - e.clientX + pull.y - e.clientY) / 1.3;
    pull.size = Math.min(big.offsetWidth * 0.85, Math.max(REST, REST + drag));
    big.classList.add("peeling");
    big.style.setProperty("--p", `${pull.size}px`);
  });
  big.addEventListener("pointerup", (e) => {
    if (!pull) return;
    const tapped = Math.hypot(e.clientX - pull.x, e.clientY - pull.y) < 8;
    const peeled = pull.corner && pull.size > big.offsetWidth * 0.45;
    endPull();
    if (tapped || peeled) {
      flip();
      if (navigator.vibrate) navigator.vibrate(12);
    }
  });
  big.addEventListener("pointercancel", endPull); // let go early or scroll: snaps back

  async function showOne(picked) {
    const q = picked || pickQuotes(await quotes(), 1)[0];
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
      li.lastChild.onclick = async () => {
        try { await QuoteStore.remove(q.id); await renderList(); await deal(); }
        catch (err) { fail(err); }
      };
      list.append(li);
    });
  }

  const login = sheet.querySelector(".q-login");
  const msg = sheet.querySelector("output");
  function fail(err) {
    if (err.message === "login") login.hidden = false;
    msg.textContent = err.message === "login" ? "Only the owner can change quotes. Log in first." : "Couldn't save. Try again.";
  }
  login.onsubmit = async (e) => {
    e.preventDefault();
    const [email, password] = login.querySelectorAll("input");
    try {
      await QuoteStore.token("password", { email: email.value, password: password.value });
      password.value = ""; login.hidden = true; msg.textContent = "Logged in. Try again.";
    } catch { msg.textContent = "Wrong email or password."; }
  };

  sheet.querySelector(".q-next").onclick = () => showOne();
  sheet.querySelector(".q-close").onclick = () => (sheet.hidden = true);
  sheet.addEventListener("click", (e) => { if (e.target === sheet) sheet.hidden = true; });
  sheet.querySelector("form").onsubmit = async (e) => {
    e.preventDefault();
    const input = e.target.querySelector("input");
    const text = input.value.trim();
    if (!text) return;
    try { await QuoteStore.add(text); } catch (err) { return fail(err); }
    msg.textContent = "";
    input.value = "";
    renderList();
    await deal();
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
  lens.innerHTML = `<span class="lens-glass"></span><span class="lens-ring"></span>
    <img class="lens-img" src="./assets/magnifier.png" alt="" draggable="false" />`;
  document.body.append(toggle, lens);

  function sparkle(x, y) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (let i = 0; i < 18; i++) {
      const star = make("span", "spark", i % 3 ? "✦" : "★");
      star.style.left = `${x}px`;
      star.style.top = `${y}px`;
      star.style.color = ["#ff8fc4", "#ffd3ea", "#b9a6ff", "#8fd8ff"][i % 4];
      document.body.append(star);
      const angle = (i / 18) * Math.PI * 2;
      const reach = 80 + Math.random() * 70;
      star.animate([
        { transform: "translate(-50%, -50%) scale(0)", opacity: 0 },
        { opacity: 1, offset: 0.25 },
        { transform: `translate(${Math.cos(angle) * reach}px, ${Math.sin(angle) * reach + 25}px) scale(1) rotate(160deg)`, opacity: 0 }
      ], { duration: 1100 + Math.random() * 600, easing: "cubic-bezier(.2,.7,.3,1)", fill: "both" })
        .onfinish = () => star.remove();
    }
  }

  const hideAll = () => backdrop.forEach((c) => c.classList.remove("seen"));
  function setLens(on) {
    lens.hidden = !on;
    toggle.setAttribute("aria-pressed", String(on));
    if (!on) return hideAll();
    lens.style.left = `${innerWidth * 0.68}px`;
    lens.style.top = `${innerHeight * 0.55}px`;
    sparkle(innerWidth * 0.68 + 85, innerHeight * 0.55 + 85);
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
  wide.addEventListener("change", () => { setLens(false); sheet.hidden = true; deal(); });
  addEventListener("storage", (e) => { if (e.key === QuoteStore.key) deal(); }); // another tab
  // The glass and sheet belong to the home page only
  new MutationObserver(() => {
    if (document.body.dataset.view !== "home") { setLens(false); sheet.hidden = true; }
  }).observe(document.body, { attributeFilter: ["data-view"] });

  deal();
})();
