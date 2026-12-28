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
        await joker(fx);
      } finally {
        fx.remove();
      }
    }
    done.hidden = true;
    note.style.visibility = "";
  }

  // The envelope-opening video in reverse: fold, slide in, close the flap, seal
  async function postLetter(fx) {
    const r = note.getBoundingClientRect();
    const paper = make("fb-paper", "", fx);
    Object.assign(paper.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
    const [, top] = ["fb-bottom", "fb-top"].map((cls) => {
      const half = note.cloneNode(true);
      half.classList.add(cls);
      half.inert = true;
      paper.append(half);
      return half;
    });
    const env = make("ev", `<div class="ev-back"></div><div class="ev-letter"></div>
      <div class="ev-pocket"></div><div class="ev-flap"><i></i><b></b></div><div class="ev-seal">★</div>`, fx);
    const [, letter, , flap, seal] = env.children;
    flap.style.transform = "rotateX(180deg)";
    note.style.visibility = "hidden";

    await run(top, [{ transform: "rotateX(0deg)" }, { transform: "rotateX(-178deg)", filter: "brightness(.92)" }], 800);
    const e = env.getBoundingClientRect();
    const scale = (e.width * 0.8) / r.width;
    const dx = e.left + e.width / 2 - (r.left + r.width / 2);
    // the folded note is the lower half, so aim its middle above the envelope
    const dy = e.top - e.height * 0.2 - (r.top + r.height / 2) - (r.height / 4) * scale;
    await Promise.all([
      run(env, [{ opacity: 0, transform: "translateY(80px) scale(.9)" }, { opacity: 1, transform: "none" }], 700),
      run(paper, [{ transform: "none" }, { transform: `translate(${dx}px, ${dy}px) scale(${scale})` }], 800)
    ]);
    await Promise.all([
      run(paper, [{ opacity: 1 }, { opacity: 0 }], 250),
      run(letter, [{ opacity: 0 }, { opacity: 1 }], 200)
    ]);
    await run(letter, [{ transform: "translateY(0)", opacity: 1 }, { transform: "translateY(92%)", opacity: 1 }], 800);
    await run(flap, [{ transform: "rotateX(180deg)" }, { transform: "rotateX(90deg)" }], 300, { easing: "ease-in" });
    flap.style.zIndex = 4;
    await run(flap, [{ transform: "rotateX(90deg)" }, { transform: "rotateX(0deg)" }], 350, { easing: "ease-out" });
    letter.hidden = true;
    await run(seal, [{ opacity: 0, scale: 2.2 }, { opacity: 1, scale: .9, offset: .7 }, { opacity: 1, scale: 1 }], 450);
    await pause(250);
  }

  // The flying-paper video: the letter and its friends tumble past on the wind
  async function windAway(fx) {
    const env = fx.querySelector(".ev");
    const flights = [run(env, [
      { transform: "none", opacity: 1 },
      { transform: "translate(-6vw, 2vh) rotate(-8deg)", opacity: 1, offset: .2 },
      { transform: "translate(110vw, -30vh) rotate3d(.4, 1, .3, 320deg) scale(.55)", opacity: 1 }
    ], 1700)];
    for (let i = 0; i < 12; i++) {
      const flyer = document.createElement("img");
      flyer.src = "./assets/envelope.png";
      flyer.alt = "";
      flyer.className = "fb-flyer";
      const size = 0.4 + Math.random() * 1.3; // big = near the camera
      flyer.style.width = `${size * 110}px`;
      flyer.style.top = `${5 + Math.random() * 80}vh`;
      if (size > 1.4) flyer.style.filter = "blur(3px)";
      fx.append(flyer);
      const lift = () => (Math.random() - 0.5) * 40;
      const spin = () => `rotate3d(${Math.random()}, ${Math.random()}, ${Math.random() - 0.5}, ${Math.random() * 540 - 270}deg)`;
      flights.push(run(flyer, [
        { transform: `translate(0, 0) ${spin()}` },
        { transform: `translate(45vw, ${lift()}vh) ${spin()}` },
        { transform: `translate(80vw, ${lift()}vh) ${spin()}` },
        { transform: `translate(135vw, ${lift()}vh) ${spin()}` }
      ], 2100 - size * 500, { delay: i * 90, easing: "cubic-bezier(.3, .2, .6, .9)" }));
    }
    await Promise.all(flights);
  }

  async function joker(fx) {
    const card = make("jk", `<div class="jk-face"><img src="./assets/joker-card.png" alt="Joker card" /></div>
      <div class="jk-face jk-thanks" role="status">Thank you for your message!</div>`, fx);
    await run(card, [{ opacity: 0, transform: "translateY(60px) rotate(-14deg) scale(.6)" }, { opacity: 1, transform: "none" }], 700,
      { easing: "cubic-bezier(.2, 1.25, .4, 1)" });
    await pause(900);
    // each face turns on its own, which flips reliably on phones too
    const [front, back] = card.children;
    await Promise.all([
      run(front, [{ transform: "rotateY(0deg)" }, { transform: "rotateY(180deg)" }], 900),
      run(back, [{ transform: "rotateY(-180deg)" }, { transform: "rotateY(0deg)" }], 900)
    ]);
    await pause(1900);
    await run(card, [{ opacity: 1 }, { opacity: 0 }], 400);
  }
})();
