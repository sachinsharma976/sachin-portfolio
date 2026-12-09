// Sachin Sharma portfolio: editor-style interactions (no dependencies)
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = matchMedia("(hover:hover) and (pointer:fine)").matches;

/* ---------- hero: commands type themselves out ---------- */
(function typeIntro() {
  const term = $("[data-reveal-lines]");
  if (!term) return;
  const items = [...$(".term-body", term).children];
  const show = (el) => el.classList.add("vis");
  if (reduced) return items.forEach(show);
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  (async () => {
    await sleep(350);
    for (const el of items) {
      if (el.matches("[data-type]")) {
        const text = el.textContent;
        el.textContent = "";
        show(el);
        for (const ch of text) { el.textContent += ch; await sleep(26 + Math.random() * 30); }
        await sleep(160);
      } else {
        show(el);
        await sleep(el.matches(".actions") ? 120 : 220);
      }
    }
  })();
})();

/* ---------- portrait: 3D tilt + layered parallax ---------- */
(function tilt() {
  const box = $("[data-tilt]");
  if (!box || reduced || !finePointer) return;
  const stage = $(".photo-stage", box);
  const layers = $$("[data-depth]", box);
  let tx = 0, ty = 0, x = 0, y = 0, on = false;
  addEventListener("pointermove", (e) => { tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5; }, { passive: true });
  document.addEventListener("pointerleave", () => { tx = ty = 0; });
  new IntersectionObserver(([en]) => (on = en.isIntersecting)).observe(box);
  (function loop() {
    x += (tx - x) * 0.08; y += (ty - y) * 0.08;
    if (on && innerWidth > 900) {
      stage.style.transform = `rotateY(${x * 8}deg) rotateX(${y * -6}deg)`;
      for (const l of layers) {
        const d = +l.dataset.depth;
        l.style.transform = `translate3d(${x * d}px,${y * d * 0.6}px,0)`;
      }
    }
    requestAnimationFrame(loop);
  })();
})();

/* ---------- block cursor ---------- */
if (finePointer && !reduced) {
  const cur = document.createElement("i");
  cur.className = "cur";
  document.body.append(cur);
  document.documentElement.classList.add("has-cursor");
  let mx = -50, my = -50, x = -50, y = -50, idle;
  addEventListener("pointermove", (e) => {
    mx = e.clientX; my = e.clientY;
    cur.classList.add("show", "moving");
    cur.classList.toggle("link", !!e.target.closest?.("a,button,summary,input,[role=tab],[role=option]"));
    clearTimeout(idle);
    idle = setTimeout(() => cur.classList.remove("moving"), 450);
  }, { passive: true });
  document.addEventListener("pointerleave", () => cur.classList.remove("show"));
  addEventListener("pointerdown", () => cur.classList.add("down"));
  addEventListener("pointerup", () => cur.classList.remove("down"));
  (function follow() {
    x += (mx - x) * 0.28; y += (my - y) * 0.28;
    cur.style.transform = `translate3d(${x}px,${y}px,0)`;
    requestAnimationFrame(follow);
  })();
}

/* ---------- sections fade in; the active file highlights in the rail ---------- */
const secs = $$(".sec");
const links = new Map($$("[data-nav]").map((a) => [a.dataset.nav, a]));
if ("IntersectionObserver" in window) {
  const rev = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); rev.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
  secs.forEach((s) => rev.observe(s));
} else secs.forEach((s) => s.classList.add("in"));

const tracked = [$("#top"), ...secs].filter(Boolean);
function setActive() {
  let cur = "top";
  for (const s of tracked) if (s.getBoundingClientRect().top < innerHeight * 0.4) cur = s.id;
  links.forEach((a, k) => a.classList.toggle("on", k === cur));
}
addEventListener("scroll", setActive, { passive: true });
setActive();

/* ---------- mobile file menu ---------- */
const side = $("#side"), toggle = $(".side-toggle");
toggle?.addEventListener("click", () => {
  const open = side.classList.toggle("open");
  toggle.setAttribute("aria-expanded", open);
});
$$("#tree a").forEach((a) => a.addEventListener("click", () => { side.classList.remove("open"); toggle?.setAttribute("aria-expanded", "false"); }));

/* ---------- work: tabs with arrow-key browsing ---------- */
(function work() {
  const tabs = $$("[role=tab]");
  if (!tabs.length) return;
  const select = (i, focus) => {
    tabs.forEach((t, k) => {
      const on = k === i;
      t.setAttribute("aria-selected", on);
      t.tabIndex = on ? 0 : -1;
      $("#" + t.getAttribute("aria-controls")).hidden = !on;
    });
    if (focus) tabs[i].focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => select(i));
    t.addEventListener("keydown", (e) => {
      const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (d) { e.preventDefault(); select((i + d + tabs.length) % tabs.length, true); }
      if (e.key === "Home") { e.preventDefault(); select(0, true); }
      if (e.key === "End") { e.preventDefault(); select(tabs.length - 1, true); }
    });
  });
})();

/* ---------- clock (Gurgaon time) and back to top ---------- */
const clock = $("#clock");
if (clock) {
  const fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" });
  const tick = () => (clock.textContent = fmt.format(new Date()) + " IST");
  tick(); setInterval(tick, 20000);
}
$("[data-top]")?.addEventListener("click", () => scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" }));

/* ---------- command palette (Ctrl/Cmd + K) ---------- */
(function palette() {
  const dlg = $("#pal"), q = $("#pal-q"), list = $("#pal-list");
  const trigger = $("[data-open-pal]");
  if (!dlg || !dlg.showModal) { if (trigger) trigger.hidden = true; return; }
  const go = (id) => () => $(id).scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
  const open = (url) => () => window.open(url, "_blank", "noopener");
  const cmds = [
    ["Go to intro", "intro.md", go("#top")],
    ["Go to about", "about.md", go("#about")],
    ["Go to work", "work/", go("#work")],
    ["Go to skills", "skills.ts", go("#skills")],
    ["Go to process", "process.log", go("#process")],
    ["Go to experience", "experience.log", go("#experience")],
    ["Go to FAQ", "faq.md", go("#faq")],
    ["Go to contact", "contact.sh", go("#contact")],
    ["Send an email", "mail", () => (location.href = "mailto:sachinshoff@gmail.com")],
    ["Message on WhatsApp", "open", open("https://wa.me/917017284451?text=Hi%20Sachin%2C%20I%20found%20your%20portfolio.")],
    ["Open LinkedIn", "open", open("https://www.linkedin.com/in/sachinsharma976/")],
    ["Open GitHub", "open", open("https://github.com/sachinsharma976")],
    ["Download CV", "pdf", () => { const a = document.createElement("a"); a.href = "Sachin_Sharma_CV.pdf"; a.download = "Sachin-Sharma-CV.pdf"; a.click(); }],
  ];
  let shown = cmds, sel = 0;
  const run = (i) => { const c = shown[i]; if (!c) return; dlg.close(); c[2](); };
  const draw = () => {
    list.replaceChildren(...shown.map(([t, h], i) => {
      const li = document.createElement("li");
      const a = document.createElement("span"), b = document.createElement("small");
      a.textContent = t; b.textContent = h;
      li.append(a, b);
      li.setAttribute("role", "option");
      li.setAttribute("aria-selected", i === sel);
      li.addEventListener("click", () => run(i));
      return li;
    }));
    list.children[sel]?.scrollIntoView({ block: "nearest" });
  };
  const openPal = () => { q.value = ""; shown = cmds; sel = 0; draw(); dlg.showModal(); q.focus(); };
  q.addEventListener("input", () => {
    const v = q.value.trim().toLowerCase();
    shown = cmds.filter(([t, h]) => (t + " " + h).toLowerCase().includes(v)); sel = 0; draw();
  });
  q.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); sel = Math.min(sel + 1, shown.length - 1); draw(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); sel = Math.max(sel - 1, 0); draw(); }
    else if (e.key === "Enter") { e.preventDefault(); run(sel); }
  });
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  trigger?.addEventListener("click", openPal);
  addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); dlg.open ? dlg.close() : openPal(); }
  });
})();

/* ---------- Byte, the wandering bot ---------- */
(function bot() {
  const el = document.createElement("div");
  el.className = "bot";
  el.innerHTML = `<button class="bot-btn" type="button" aria-label="Byte the bot. Click for a fun fact about Sachin">
    <svg viewBox="0 0 56 64" aria-hidden="true">
      <g class="ant"><line x1="28" y1="14" x2="28" y2="4" stroke="#14452f" stroke-width="3" stroke-linecap="round"/><circle cx="28" cy="4" r="4" fill="#c8553a"/></g>
      <rect class="leg a" x="14" y="50" width="8" height="12" rx="4" fill="#0d2e1f"/>
      <rect class="leg b" x="34" y="50" width="8" height="12" rx="4" fill="#0d2e1f"/>
      <rect x="4" y="12" width="48" height="42" rx="16" fill="#14452f"/>
      <rect x="1" y="26" width="6" height="12" rx="3" fill="#1f6b47"/><rect x="49" y="26" width="6" height="12" rx="3" fill="#1f6b47"/>
      <rect x="10" y="19" width="36" height="26" rx="10" fill="#f6f1e7"/>
      <g class="eyes"><circle cx="21" cy="32" r="6" fill="#dbe8d6"/><circle class="pupil" cx="21" cy="32" r="3.2" fill="#14452f"/><circle cx="35" cy="32" r="6" fill="#dbe8d6"/><circle class="pupil" cx="35" cy="32" r="3.2" fill="#14452f"/>
      <rect class="lid" x="15" y="26" width="12" height="12" rx="6" fill="#f6f1e7"/><rect class="lid" x="29" y="26" width="12" height="12" rx="6" fill="#f6f1e7"/></g>
      <path d="M24 40q4 3 8 0" stroke="#14452f" stroke-width="2" fill="none" stroke-linecap="round"/>
      <circle cx="13" cy="39" r="2.6" fill="#c8553a" opacity=".35"/><circle cx="43" cy="39" r="2.6" fill="#c8553a" opacity=".35"/>
      <text class="zz" x="40" y="14">z</text>
    </svg><span class="bubble" aria-hidden="true"></span></button>`;
  document.body.append(el);
  const btn = $(".bot-btn", el), bubble = $(".bubble", el), pupils = $$(".pupil", el);
  const W = 56;
  const minX = () => (innerWidth > 900 ? 264 : 0) + 8;
  const maxX = () => innerWidth - W - 8;
  let x = minX() + 40, goal = x, facing = 1, last = performance.now(), lastMove = last, cx = -1, cy = -1, talkT, wander = last + 3000;
  const say = (t, ms = 3200) => { bubble.textContent = t; el.classList.add("talk"); clearTimeout(talkT); talkT = setTimeout(() => el.classList.remove("talk"), ms); };

  const facts = [
    "Sachin's AI report engine has written 40,000+ reports.",
    "Fun fact: one pipeline cut AWS spend by 30–40%.",
    "Kalp Studio runs 7–8 products on one architecture.",
    "Sachin has published 2 internal NPM packages.",
    "Try Ctrl K. It jumps anywhere.",
    "Sachin ships React, Next.js, Node.js and AI.",
    "Beep boop. I only run on CSS and good vibes.",
  ];
  const hello = { top: "Hi, I'm Byte. Sachin's sidekick.", about: "The short story is in about.md.", work: "Pick a file. Arrow keys work too!", skills: "Real code, real skills.", process: "Scope, design, ship, run.", experience: "Five years and counting.", faq: "Ask away. Or ask Sachin.", contact: "Say hi. He replies fast!" };
  let fi = 0, seen = new Set();

  btn.addEventListener("click", () => {
    el.classList.remove("jump"); void el.offsetWidth; el.classList.add("jump");
    wake(); say(facts[fi++ % facts.length], 3800);
  });
  const reduced2 = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const wake = () => { el.classList.remove("sleep"); lastMove = performance.now(); };
  addEventListener("pointermove", (e) => { cx = e.clientX; cy = e.clientY; wake(); }, { passive: true });
  addEventListener("scroll", wake, { passive: true });

  // greet each section the first time it comes into view
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting && !seen.has(e.target.id) && hello[e.target.id]) { seen.add(e.target.id); say(hello[e.target.id]); }
    }), { threshold: 0.35 });
    [$("#top"), ...$$(".sec")].filter(Boolean).forEach((s) => io.observe(s));
  }
  if (reduced2) { el.style.transform = `translate3d(${x}px,0,0)`; return; }

  (function loop(now) {
    const dt = Math.min(48, now - last) / 16.7; last = now;
    // chase the cursor if it moved recently, otherwise wander
    if (now - lastMove < 3500 && cx > 0) goal = Math.max(minX(), Math.min(maxX(), cx - W / 2 + (cx > x ? -70 : 70)));
    else if (now > wander) { goal = minX() + Math.random() * (maxX() - minX()); wander = now + 4000 + Math.random() * 4000; }
    const d = goal - x, walking = Math.abs(d) > 6;
    if (walking) { x += Math.sign(d) * Math.min(Math.abs(d), (now - lastMove < 3500 ? 3.4 : 1.7) * dt); facing = d > 0 ? 1 : -1; }
    el.classList.toggle("walk", walking);
    el.classList.toggle("left", facing < 0);
    if (!walking && now - lastMove > 12000) el.classList.add("sleep");
    // eyes follow the cursor
    if (cx > 0 && !el.classList.contains("sleep")) {
      const r = btn.getBoundingClientRect(), dx = cx - (r.left + r.width / 2), dy = cy - (r.top + r.height / 2), m = Math.hypot(dx, dy) || 1, k = Math.min(2.6, m / 60);
      const px = (dx / m) * k * (facing < 0 ? -1 : 1), py = (dy / m) * k;
      pupils.forEach((p) => p.setAttribute("transform", `translate(${px.toFixed(2)} ${py.toFixed(2)})`));
    }
    el.style.transform = `translate3d(${x}px,0,0)`;
    requestAnimationFrame(loop);
  })(last);
})();
