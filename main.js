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
