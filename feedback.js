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
        <p class="fb-done" role="status" hidden>sent! thank you ♡</p>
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

  const run = (el, frames, ms, extra) =>
    el.animate(frames, { duration: ms, easing: "ease-in-out", fill: "forwards", ...extra }).finished;
  const pause = (ms) => new Promise((r) => setTimeout(r, ms));

  async function foldAndPost() {
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // two copies of the note: the top half folds down over the bottom half
      const paper = document.createElement("div");
      paper.className = "fb-paper";
      const [bottom, top] = ["fb-bottom", "fb-top"].map((cls) => {
        const half = note.cloneNode(true);
        half.classList.add(cls);
        half.inert = true;
        paper.append(half);
        return half;
      });
      note.after(paper);
      note.style.visibility = "hidden";
      await run(top, [{ transform: "rotateX(0)" }, { transform: "rotateX(-178deg)", filter: "brightness(.9)" }], 700);
      env.hidden = false;
      await run(env, [{ transform: "translateY(60px)", opacity: 0 }, { transform: "none", opacity: 1 }], 350);
      // shrink above the envelope, then slide down into it
      await run(paper, [{ transform: "none" }, { transform: "translateY(-22%) scale(.5)" }], 450);
      await run(paper, [
        { transform: "translateY(-22%) scale(.5)", clipPath: "inset(0 0 0 0)" },
        { transform: "translateY(32%) scale(.45)", clipPath: "inset(0 0 100% 0)", opacity: 0 }
      ], 650);
      paper.remove();
      await run(env, [{ transform: "none", opacity: 1 }, { transform: "translate(70%, -60%) rotate(14deg) scale(.6)", opacity: 0 }], 600, { delay: 200 });
      env.getAnimations().forEach((a) => a.cancel());
      env.hidden = true;
    } else {
      note.style.visibility = "hidden";
    }
    done.hidden = false;
    await pause(1600);
    done.hidden = true;
    note.style.visibility = "";
  }
})();
