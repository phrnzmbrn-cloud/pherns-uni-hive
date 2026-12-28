(() => {
  // Paste your form address here, e.g. "https://formspree.io/f/abcdwxyz"
  const ENDPOINT = "https://formspree.io/f/mljnzepw";
  const WAIT_MS = 30000; // pause between messages (spam guard)

  const root = document.createElement("div");
  root.innerHTML = `
    <button type="button" class="fb-open" aria-label="Leave an anonymous message">✉</button>
    <div class="fb-shade" hidden>
      <div class="fb-stage" role="dialog" aria-label="Anonymous message">
        <form class="fb-note" novalidate>
          <button type="button" class="fb-close" aria-label="Close">×</button>
          <p>Hi! this is phern, leave ur messages and suggestions here!</p>
          <label>your message
            <textarea maxlength="500" placeholder="type here..."></textarea></label>
          <input class="fb-trap" name="_gotcha" tabindex="-1" autocomplete="off" aria-hidden="true" />
          <output aria-live="polite"></output>
          <button type="submit">send ✦</button>
        </form>
        <div class="fb-env" hidden><img src="./assets/envelope.png" alt="" /></div>
        <p class="fb-done" role="status" hidden>Thank you for your message!</p>
      </div>
    </div>`;
  document.body.append(root);
  const $ = (s) => root.querySelector(s);
  const open = $(".fb-open"), shade = $(".fb-shade"), note = $(".fb-note"),
    text = $("textarea"), status = $("output"), send = $("[type=submit]"),
    env = $(".fb-env"), done = $(".fb-done");
  env.firstElementChild.onerror = (e) => e.target.remove(); // drawn envelope stays
  let busy = false;

  const show = (on) => {
    shade.hidden = !on;
    if (on) text.focus(); else open.focus();
  };
  open.onclick = () => show(true);
  $(".fb-close").onclick = () => show(false);
  shade.addEventListener("click", (e) => { if (e.target === shade && !busy) show(false); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !shade.hidden && !busy) show(false); });

  note.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (busy) return;
    const message = text.value.trim();
    const last = Number(localStorage.getItem("pherns_fb_last") || 0);
    if ($(".fb-trap").value) return; // only bots fill the hidden box
    if (message.length < 2) return (status.textContent = "write a little something first!");
    if (Date.now() - last < WAIT_MS) return (status.textContent = "one moment, then send again.");
    if (!ENDPOINT.startsWith("https://")) return (status.textContent = "messages aren't connected yet.");

    busy = true;
    send.disabled = true;
    status.textContent = "sending...";
    try {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ message })
      });
      if (!res.ok) throw new Error(res.status);
      localStorage.setItem("pherns_fb_last", String(Date.now()));
      status.textContent = "";
      await foldAndPost();
      text.value = "";
    } catch (err) {
      console.warn("Message not sent:", err);
      status.textContent = "couldn't send. your message is still here.";
    }
    busy = false;
    send.disabled = false;
  });

  const EASE = "cubic-bezier(.45, .05, .25, 1)";
  const run = (el, frames, ms, opts) =>
    el.animate(frames, { duration: ms, easing: EASE, fill: "forwards", ...opts }).finished;
  const pause = (ms) => new Promise((r) => setTimeout(r, ms));
  const make = (cls, html = "", parent) => {
    const el = document.createElement("div");
    el.className = cls;
    el.innerHTML = html;
    parent?.append(el);
    return el;
  };

  async function foldAndPost() {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      note.style.visibility = "hidden";
      done.hidden = false;
      await pause(2200);
    } else {
      const fx = make("fb-fx", "", shade);
      try {
        await postLetter(fx);
        await windAway(fx);
      } finally {
        fx.remove();
      }
    }
    done.hidden = true;
    note.style.visibility = "";
  }

  // Load the pictures early so nothing pops in half-drawn
  ["envelope", "joker-card"].forEach((n) => { new Image().src = `./assets/${n}.png`; });
  const SPRING = "cubic-bezier(.34, 1.3, .5, 1)";
  const STRIPS = 7;

  // The top half is cut into hinged strips, so it bends like paper instead of a board
  function curlPaper(fx, r) {
    const paper = make("fb-paper", "", fx);
    Object.assign(paper.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
    const piece = (parent, top, height) => {
      const face = make("pc-face", "", parent);
      const copy = note.cloneNode(true);
      copy.inert = true;
      Object.assign(copy.style, { height: `${r.height}px`, width: `${r.width}px`, top: `${-top}px`, bottom: "auto" });
      face.style.height = `${height + 1}px`;
      face.append(copy);
    };
    const base = make("pc-base", "", paper);
    piece(base, r.height / 2, r.height / 2);
    const h = r.height / 2 / STRIPS;
    let parent = base;
    const strips = Array.from({ length: STRIPS }, (_, i) => {
      const strip = make("pc-strip", "", parent);
      strip.style.height = `${h}px`;
      piece(strip, r.height / 2 - h * (i + 1), h);
      make("pc-back", "", strip);
      parent = strip;
      return strip;
    });
    return { paper, strips };
  }

  // The envelope-opening video in reverse: curl, slide into the pocket, close, seal
  async function postLetter(fx) {
    const r = note.getBoundingClientRect();
    const { paper, strips } = curlPaper(fx, r);
    const env = make("ev", `<div class="ev-back"></div><div class="ev-slot"><div class="ev-letter"></div></div>
      <div class="ev-pocket"></div><div class="ev-flap"><i></i><b></b></div><div class="ev-seal">★</div>`, fx);
    const [, slot, , flap, seal] = env.children;
    const letter = slot.firstChild;
    flap.style.transform = "rotateX(180deg)";
    note.style.visibility = "hidden";

    const deg = (a) => ({ transform: `rotateX(${a}deg)` });
    await Promise.all(strips.map((strip, i) => run(strip, i === 0
      ? [deg(0), deg(-42), deg(-150), { ...deg(-183), offset: .85 }, deg(-178)]
      : [deg(0), { ...deg(-24), offset: .4 }, { ...deg(-9), offset: .7 }, { ...deg(3), offset: .87 }, deg(0)],
      1150, { delay: (STRIPS - 1 - i) * 35 })));

    const e = env.getBoundingClientRect();
    const scale = (e.width * 0.8) / r.width;
    const dx = e.left + e.width / 2 - (r.left + r.width / 2);
    const dy = e.top + e.height * 0.085 - (r.top + r.height / 2) - (r.height / 4) * scale;
    await Promise.all([
      run(env, [{ opacity: 0, transform: "translateY(90px) scale(.85)" }, { opacity: 1, transform: "none" }], 750, { easing: SPRING }),
      run(paper, [{ transform: "none" },
        { transform: `translate(${dx * .6}px, ${dy - 50}px) scale(${(1 + scale) / 2}) rotate(-6deg)`, offset: .55 },
        { transform: `translate(${dx}px, ${dy}px) scale(${scale}) rotate(0deg)` }], 900)
    ]);
    await Promise.all([
      run(letter, [{ opacity: 0 }, { opacity: 1 }], 120),
      run(paper, [{ opacity: 1 }, { opacity: 0 }], 220)
    ]);
    // ends at 60%–97% of the envelope: fully hidden behind the pocket
    await run(letter, [
      { opacity: 1, top: "37.2%", height: "30.3%", transform: "rotateX(0deg)", borderRadius: "6px" },
      { opacity: 1, top: "48.9%", height: "29.3%", transform: "rotateX(24deg) rotate(-2deg)", borderRadius: "50% 50% 8px 8px / 16% 16% 8px 8px", offset: .35 },
      { opacity: 1, top: "69.1%", height: "24.5%", transform: "rotateX(-14deg) rotate(1.5deg)", borderRadius: "30% 30% 14px 14px / 10% 10% 14px 14px", offset: .7 },
      { opacity: 1, top: "79.8%", height: "19.7%", transform: "rotateX(0deg)", borderRadius: "6px" }
    ], 1100);
    await run(flap, [deg(180), deg(90)], 320, { easing: "ease-in" });
    flap.style.zIndex = 4;
    await run(flap, [deg(90), { ...deg(-9), offset: .7 }, deg(0)], 450, { easing: "ease-out" });
    slot.hidden = true;
    await run(seal, [{ opacity: 0, scale: 2.2 }, { opacity: 1, scale: .85, offset: .65 }, { opacity: 1, scale: 1 }], 450, { easing: SPRING });
    await pause(200);
  }

  // Smooth curved flight through four control points (a Bezier curve)
  function path(points, look, steps = 40) {
    return Array.from({ length: steps + 1 }, (_, i) => {
      const t = i / steps, u = 1 - t;
      const w = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
      const [x, y] = [0, 1].map((k) => w.reduce((sum, v, j) => sum + v * points[j][k], 0));
      return { transform: `translate(${x}px, ${y}px) ${look(t)}` };
    });
  }

  // The envelope leaves with a flock, and the Joker rides the same gust in
  async function windAway(fx) {
    const W = innerWidth, H = innerHeight;
    const env = fx.querySelector(".ev");
    // A leaf in the wind: steady drift, two layered swells, slow tumbling
    const leaf = (x0, y0, x1, lift, p, spin, size) => Array.from({ length: 81 }, (_, i) => {
      const t = i / 80, a = t * Math.PI * 2;
      const x = x0 + (x1 - x0) * t + Math.sin(a * 1.5 + p) * W * .05;
      const y = y0 - H * .2 * t + Math.sin(a * 1.2 + p) * lift + Math.sin(a * 2.7 + p * 2) * lift * .3;
      return { transform: `translate(${x}px, ${y}px) perspective(600px) rotate(${Math.sin(a * 1.4 + p) * 35 + spin * t}deg) rotateX(${Math.sin(a * 1.8 + p) * 50}deg) rotateY(${Math.sin(a * 1.3 + p * 3) * 60}deg) scale(${size})` };
    });
    const flights = [run(env, leaf(0, 0, W, H * .12, 0, 90, 1).map((k, i) => i ? k : { transform: "none" })
      .map((k, i) => ({ ...k, scale: 1 - i / 160, opacity: 1 })), 2600, { easing: "cubic-bezier(.45, 0, .8, .8)" })];
    for (let i = 0; i < 16; i++) {
      const flyer = document.createElement("img");
      flyer.src = "./assets/envelope.png";
      flyer.alt = "";
      flyer.className = "fb-flyer";
      const size = 0.35 + Math.random() * 1.1;
      flyer.style.width = `${size * 100}px`;
      if (size > 1.2) flyer.style.filter = "blur(2px)";
      fx.append(flyer);
      flights.push(run(flyer, leaf(0, H * (.2 + Math.random() * .75), W * 1.6, H * (.06 + Math.random() * .12),
        Math.random() * 6, (Math.random() - .5) * 360, 1), 4200 - size * 900 + Math.random() * 500,
        { delay: i * 90, easing: "linear", fill: "both" }));
    }
    const gust = joker(fx);
    await Promise.all([...flights, gust]);
  }

  async function joker(fx) {
    const card = make("jk", `<div class="jk-face"><img src="./assets/joker-card.png" alt="Joker card" /></div>
      <div class="jk-face jk-thanks" role="status">Thank you for your message!</div>`, fx);
    const [front, back] = card.children;
    await front.firstChild.decode().catch(() => {});
    const W = innerWidth, H = innerHeight;
    await run(card, path([[-W * .9, H * .18], [-W * .15, -H * .45], [W * .38, H * .12], [0, 0]],
      (t) => `rotate(${(1 - t) * -200 + Math.sin(t * 9) * 12 * (1 - t)}deg) scale(${.3 + t * .7})`)
      .map((f) => ({ ...f, opacity: 1 })), 2100, { delay: 450, easing: "cubic-bezier(.3, .5, .3, 1)" });
    // landing bounce
    await run(card, [{ transform: "none", opacity: 1 }, { transform: "translateY(12px) scale(1.07, .93)", opacity: 1, offset: .35 },
      { transform: "translateY(-10px) scale(.97, 1.04)", opacity: 1, offset: .7 }, { transform: "none", opacity: 1 }], 520);
    await pause(700);
    await Promise.all([
      run(front, [{ transform: "rotateY(0deg)" }, { transform: "rotateY(180deg)" }], 900, { easing: SPRING }),
      run(back, [{ transform: "rotateY(-180deg)" }, { transform: "rotateY(0deg)" }], 900, { easing: SPRING })
    ]);
    const d = new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    const stamp = make("jk-stamp", `RECEIVED<small>${d}<br>BAGUIO CITY</small>`, back);
    await run(stamp, [{ opacity: 0, scale: 2 }, { opacity: 1, scale: .92, offset: .7 }, { opacity: 1, scale: 1 }], 350);
    await pause(1900);
    await run(card, [{ opacity: 1 }, { opacity: 0 }], 400);
  }
})();
