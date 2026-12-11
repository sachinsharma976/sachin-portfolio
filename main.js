// Sachin Sharma portfolio: editor-style interactions (no dependencies)
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = matchMedia("(hover:hover) and (pointer:fine)").matches;

/* ---------- hero: the word in the jump bar changes ---------- */
(function jumpWords() {
  const el = $(".jw");
  if (!el || reduced) return;
  const words = ["work", "about", "skills", "contact"];
  let i = 0;
  setInterval(() => {
    el.classList.add("out");
    setTimeout(() => { i = (i + 1) % words.length; el.textContent = words[i]; el.classList.remove("out"); }, 260);
  }, 2400);
})();

/* ---------- portrait: 3D tilt + layered parallax ---------- */
(function tilt() {
  const box = $("[data-tilt]");
  if (!box || reduced || !finePointer) return;
  const stage = $(".art-stage", box);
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
    cur.classList.toggle("on-dark", !!e.target.closest?.("#top,.sec.dark,.top,footer.status"));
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
const tracked = [$("#top"), ...secs].filter(Boolean);
function setActive() {
  let cur = "top";
  for (const s of tracked) if (s.getBoundingClientRect().top < innerHeight * 0.4) cur = s.id;
  cur = { process: "skills", faq: "experience" }[cur] || cur;
  links.forEach((a, k) => a.classList.toggle("on", k === cur));
  $("#side").classList.toggle("solid", scrollY > 40);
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

/* ---------- work: one project at a time ---------- */
(function work() {
  const show = $(".show");
  if (!show) return;
  const tabs = $$("[role=tab]", show), panels = $$(".proj", show);
  let at = 0;

  // each thumbnail is a small copy of that project's graphic
  tabs.forEach((t, i) => {
    const art = $(".viz svg", panels[i]).cloneNode(true);
    art.removeAttribute("role");
    art.removeAttribute("aria-label");
    $(".th", t).append(art);
  });

  function go(next, dir) {
    next = (next + panels.length) % panels.length;
    if (next === at) return;
    show.style.setProperty("--dir", dir || (next > at ? 1 : -1));
    panels[at].hidden = true;
    panels[next].hidden = false;
    tabs.forEach((t, i) => { t.setAttribute("aria-selected", i === next); t.tabIndex = i === next ? 0 : -1; });
    const strip = tabs[next].parentElement;
    strip.scrollTo({ left: tabs[next].offsetLeft - strip.clientWidth / 2 + tabs[next].clientWidth / 2, behavior: "smooth" });
    at = next;
  }

  tabs.forEach((t, i) => t.addEventListener("click", () => go(i)));
  $$("[data-step]", show).forEach((b) => b.addEventListener("click", () => go(at + +b.dataset.step, +b.dataset.step)));
  $(".thumbs", show).addEventListener("keydown", (e) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    go(at + d, d);
    tabs[at].focus();
  });
  let sx = null;
  const stage = $(".show-stage", show);
  stage.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; }, { passive: true });
  stage.addEventListener("touchend", (e) => {
    const d = e.changedTouches[0].clientX - sx;
    if (sx !== null && Math.abs(d) > 50) go(at + (d < 0 ? 1 : -1), d < 0 ? 1 : -1);
    sx = null;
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
  const triggers = $$("[data-open-pal]");
  if (!dlg || !dlg.showModal) return;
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
  triggers.forEach((t) => t.addEventListener("click", (e) => { e.preventDefault(); openPal(); }));
  addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); dlg.open ? dlg.close() : openPal(); }
  });
})();

/* ---------- Chai, the wandering cat ---------- */
(function bot() {
  const el = document.createElement("div");
  el.className = "bot";
  el.innerHTML = `<button class="bot-btn" type="button" aria-label="Chai the cat. Click for a fun fact about Sachin">
    <span class="shadow" aria-hidden="true"></span>
    <img class="cat-img" src="chai.png" width="240" height="240" alt="" decoding="async">
    <span class="fx" aria-hidden="true"></span><span class="zz" aria-hidden="true">z z</span>
    <span class="bubble" aria-hidden="true"></span></button>`;
  document.body.append(el);
  const btn = $(".bot-btn", el), bubble = $(".bubble", el), fx = $(".fx", el), img = $(".cat-img", el);
  const W = el.offsetWidth || 88;
  const minX = () => 8;
  const maxX = () => innerWidth - W - 8;
  const clampX = (v) => Math.max(minX(), Math.min(maxX(), v));
  let y = 0, x = minX() + 40, goal = x, facing = 1, last = performance.now(), lastMove = last, cx = -1, cy = -1, talkT, wander = last + 3000, freeUntil = 0, act = null, actT = 0, hopI = 0, hopAt = 0, perched = false;
  const say = (t, ms = 3200) => { bubble.textContent = t; el.classList.add("talk"); clearTimeout(talkT); talkT = setTimeout(() => el.classList.remove("talk"), ms); };
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const facts = [
    "Sachin has published 2 internal NPM packages.",
    "Fun fact: one pipeline cut AWS spend by 30–40%.",
    "Kalp Studio runs 7–8 products on one architecture.",
    "Try Ctrl K. It jumps anywhere.",
    "Sachin ships React, Next.js, Node.js and AI.",
    "He built the ElevenLabs and Zoom integrations for Ken Closer.",
    "Meow. I run on CSS and chai.",
  ];

  // Each section gives Chai somewhere to be and something to do.
  // sec: section to watch · at: element to stand on · fx: floating symbol · say: line on first visit
  const acts = [
    { id: "top", sec: "#top", at: ".stage-c .card.open", frac: .25, fx: "", say: "Hi, I'm Chai! Try the jump bar up there.", pose: "wave" },
    { id: "figures", sec: ".figures", at: ".fig-line", hop: ".fig-line b", fx: "", say: "Those numbers are real. I counted.", pose: "hop" },
    { id: "about", sec: "#about", at: "#about .about-ph", frac: .5, fx: "♪", say: "Listening to lo-fi while you read.", pose: "music" },
    { id: "work", sec: "#work", at: ".show-stage", frac: .52, fx: "", say: "Best seat in the house. Try the arrows!", pose: "sit" },
    { id: "skills", sec: "#skills", at: ".code.win", frac: .8, fx: "</>", say: "Compiling… 0 errors.", pose: "type" },
    { id: "process", sec: "#process", at: "#process .build-nav", frac: .66, fx: "▶", say: "Keep scrolling. I want to see it ship.", pose: "sit" },
    { id: "experience", sec: "#experience", at: ".side-card", frac: .5, fx: "☕", say: "Five years and a lot of chai.", pose: "sit" },
    { id: "faq", sec: "#faq", at: "#faq details", frac: .12, fx: "?", say: "Open one. I'll wait.", pose: "think" },
    { id: "contact", sec: "#contact", at: ".contact .win", frac: .88, fx: "✉", say: "Say hi. I'll wave back!", pose: "wave" },
  ];
  const seen = new Set();
  const sec = (a) => document.querySelector(a.sec);
  const visibleAct = () => {
    for (const a of acts) {
      const s = sec(a); if (!s) continue;
      const r = s.getBoundingClientRect();
      if (r.top < innerHeight * 0.62 && r.bottom > innerHeight * 0.38) return a;
    }
    return null;
  };

  const wake = () => { el.classList.remove("sleep"); lastMove = performance.now(); };
  btn.addEventListener("click", () => {
    el.classList.remove("hopping"); void el.offsetWidth; el.classList.add("hopping");
    wake(); say(facts[hopFact++ % facts.length], 3800);
  });
  let hopFact = 0;
  btn.addEventListener("dblclick", () => {
    el.classList.remove("spin"); void el.offsetWidth; el.classList.add("spin");
    say("Ta-da!", 2200);
  });
  btn.addEventListener("animationend", (e) => { if (e.animationName === "trick") el.classList.remove("spin"); });
  addEventListener("pointerdown", (e) => {
    if (btn.contains(e.target) || e.target.closest?.("a,button,summary,input,[role=tab],dialog")) return;
    goal = clampX(e.clientX - W / 2);
    freeUntil = performance.now() + 5000; lastMove = performance.now(); wake();
    el.classList.remove("hopping"); void el.offsetWidth; el.classList.add("hopping");
  });
  addEventListener("pointermove", (e) => { cx = e.clientX; cy = e.clientY; wake(); }, { passive: true });
  addEventListener("scroll", wake, { passive: true });
  if (reduced) { el.style.transform = `translate3d(${x}px,0,0)`; return; }

  (function loop(now) {
    const dt = Math.min(48, now - last) / 16.7; last = now;
    const desk = innerWidth > 900;
    const free = now < freeUntil;
    const a = visibleAct();
    if (a !== act) { act = a; hopI = 0; hopAt = now + 1200; el.dataset.pose = a ? a.pose : ""; fx.textContent = a ? a.fx : ""; }
    let ty = 0, perch = null;
    if (a && desk && !free) {
      const t = $(a.at);
      if (t) {
        const r = t.getBoundingClientRect();
        if (r.top > 96 && r.top < innerHeight - 110 && r.width > 60) {
          perch = r;
          if (a.hop) {
            const bs = $$(a.hop);
            if (now > hopAt && bs.length) { hopI = (hopI + 1) % bs.length; hopAt = now + 2200; el.classList.remove("hopping"); void el.offsetWidth; el.classList.add("hopping"); }
            const br = (bs[hopI] || t).getBoundingClientRect();
            goal = clampX(br.left + br.width / 2 - W / 2);
          } else if (a.ride) {
            const p = Math.max(0.04, Math.min(0.96, (innerHeight * 0.55 - r.top) / (r.height + innerHeight * 0.3)));
            goal = clampX(r.left + p * r.width - W / 2);
          } else goal = clampX(r.left + (a.frac ?? .5) * r.width - W / 2);
          ty = r.top - (innerHeight - 34);
        }
      }
    }
    if (!perch) {
      if (now - lastMove < 3500 && cx > 0) goal = clampX(cx - W / 2 + (cx > x ? -70 : 70));
      else if (now > wander) { goal = minX() + Math.random() * (maxX() - minX()); wander = now + 4000 + Math.random() * 4000; }
    }
    const d = goal - x, walking = Math.abs(d) > 6;
    if (walking) { x += Math.sign(d) * Math.min(Math.abs(d), (now - lastMove < 3500 && !perch ? (Math.abs(d) > 380 ? 6.2 : 3.4) : (perch ? 3.2 : 1.7)) * dt); facing = d > 0 ? 1 : -1; }
    y += (ty - y) * 0.12;
    const settled = !!perch && !walking && Math.abs(ty - y) < 3;
    if (settled && !perched && a && !seen.has(a.id)) { seen.add(a.id); say(a.say, 4200); }
    perched = settled;
    el.classList.toggle("sit", settled);
    el.classList.toggle("walk", walking);
    el.classList.toggle("left", facing < 0);
    el.classList.toggle("fxon", settled && !!(a && a.fx) && !el.classList.contains("sleep"));
    if (!walking && now - lastMove > 12000) el.classList.add("sleep");
    // lean the head toward the cursor
    if (cx > 0 && !el.classList.contains("sleep")) {
      const r = btn.getBoundingClientRect(), dx = cx - (r.left + r.width / 2);
      img.style.setProperty("--lean", Math.max(-7, Math.min(7, dx / 70)).toFixed(1) + "deg");
    }
    const cyb = innerHeight - 34 + y - W / 2;
    el.classList.toggle("ondark", $$("#top,.sec.dark").some((s) => { const r = s.getBoundingClientRect(); return r.top < cyb && r.bottom > cyb; }));
    el.style.transform = `translate3d(${x}px,${y}px,0)`;
    requestAnimationFrame(loop);
  })(last);
})();

/* ---------- process: one product gets built as you scroll ---------- */
(function flow() {
  const sec = $("#process"), box = $(".build", sec || document);
  if (!sec || !box) return;
  const pin = $(".build-pin", box), steps = $$(".step", box), btns = $$("[data-go]", box);
  const items = steps.map((s) => $$("[data-at]", s));
  // pin only where the whole stage fits on screen; elsewhere the four steps simply stack
  const room = matchMedia("(min-width: 901px) and (min-height: 680px) and (prefers-reduced-motion: no-preference)");
  const range = () => box.offsetHeight - pin.offsetHeight;
  const update = () => {
    if (!room.matches) return;
    const p = Math.max(0, Math.min(0.9999, (parseFloat(getComputedStyle(pin).top) - box.getBoundingClientRect().top) / range()));
    const i = Math.floor(p * steps.length), t = p * steps.length - i;
    steps.forEach((s, n) => s.classList.toggle("on", n === i));
    btns.forEach((b, n) => {
      b.classList.toggle("on", n === i);
      b.style.setProperty("--f", n < i ? 1 : n > i ? 0 : t.toFixed(3));
    });
    // everything finishes a little before the stage changes, so it can be read
    items[i].forEach((el) => el.classList.toggle("in", t * 1.25 >= +el.dataset.at));
  };
  const mode = () => { sec.classList.toggle("scrub", room.matches); update(); };
  btns.forEach((b) => b.addEventListener("click", () => {
    const top = box.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(pin).top);
    scrollTo({ top: top + ((+b.dataset.go + 0.82) / steps.length) * range(), behavior: "smooth" });
  }));
  room.addEventListener("change", mode);
  addEventListener("scroll", update, { passive: true });
  addEventListener("resize", update);
  mode();
})();

/* ---------- hero: the portrait rises a little slower than the page ---------- */
(function heroParallax() {
  const stage = $(".art-stage");
  if (!stage || reduced || !finePointer) return;
  addEventListener("scroll", () => {
    const y = Math.min(scrollY, innerHeight);
    stage.parentElement.style.translate = `0 ${y * 0.12}px`;
  }, { passive: true });
})();

/* ---------- hero name: each letter gets heavier near the cursor ---------- */
(function nameWeight() {
  const el = $("[data-name]");
  if (!el) return;
  const text = el.textContent;
  el.textContent = "";
  const letters = [...text].map((ch) => {
    const s = document.createElement("span");
    if (ch === " ") { s.className = "sp"; } else { s.className = "l"; s.textContent = ch; }
    el.append(s);
    return s;
  });
  if (reduced || !finePointer) return;
  const hero = $("#top");
  hero.addEventListener("pointermove", (e) => {
    for (const s of letters) {
      if (s.className !== "l") continue;
      const r = s.getBoundingClientRect();
      const d = Math.hypot(e.clientX - (r.left + r.width / 2), (e.clientY - (r.top + r.height / 2)) * 0.6);
      s.style.setProperty("--w", Math.round(800 - Math.min(d, 420) / 420 * 380));
    }
  }, { passive: true });
  hero.addEventListener("pointerleave", () => letters.forEach((s) => s.style.removeProperty("--w")));
})();

/* ---------- highlights count up once when they scroll into view ---------- */
(function countUp() {
  const nums = $$("[data-count]");
  if (!nums.length) return;
  const render = (el, p) => {
    el.textContent = el.dataset.count.replace(/\d[\d,]*/g, (m) => {
      const v = Math.round(parseInt(m.replace(/,/g, ""), 10) * p);
      return m.includes(",") ? v.toLocaleString("en-US") : String(v);
    });
  };
  if (reduced || !("IntersectionObserver" in window)) return;
  nums.forEach((n) => render(n, 0));
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    const t0 = performance.now();
    (function tick(now) {
      const p = Math.min(1, (now - t0) / 1400);
      render(e.target, 1 - Math.pow(1 - p, 3));
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
  }), { threshold: 0.8 });
  nums.forEach((n) => io.observe(n));
})();

/* ---------- about: the portrait stays put while the story scrolls past ---------- */
(function aboutStory() {
  const beats = $$(".beat"), fig = $(".story .about-ph"), tag = $(".st-tag");
  if (!beats.length || !fig || !("IntersectionObserver" in window)) return;
  const show = (i) => {
    beats.forEach((b, n) => b.classList.toggle("on", n === i));
    fig.dataset.beat = i;
    tag.textContent = beats[i].dataset.tag;
  };
  document.documentElement.classList.add("story-js");
  // a thin band across the middle of the screen decides which beat is being read
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) show(beats.indexOf(e.target)); }), { rootMargin: "-48% 0px -48% 0px" });
  beats.forEach((b) => io.observe(b));
  show(0);
})();
