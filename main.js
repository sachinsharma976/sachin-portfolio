const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const desktop = () => innerWidth > 900;

/* ---------- headings: split into words so each rises in its own mask ---------- */
$$(".ln").forEach((ln) => {
  let d = 0;
  const walk = (node) => {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) return frag.append(" ");
          const wm = document.createElement("span"), wd = document.createElement("span");
          wm.className = "wm"; wd.className = "wd"; wd.style.setProperty("--d", d++);
          wd.textContent = part; wm.append(wd); frag.append(wm);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && n.tagName !== "SUP") walk(n);
    });
  };
  walk(ln);
});

/* ---------- scroll reveal ---------- */
const io = new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
}), { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
$$(".rv, .h2, .stmt, .b2").forEach((el) => io.observe(el));

/* ---------- hero: fit the big name beside the panel, then animate in ---------- */
const ahw = $("[data-ahw]"), hero = $("[data-hero]"), box = $("[data-box]"), panel = $("[data-panel]");
const nameEl = $("[data-name]"), cut = $("[data-cut]"), tagO = $("[data-tag-o]"), tagC = $("[data-tag-c]");
const logo = $(".ah-logo");

function fitName() {
  const left = parseFloat(getComputedStyle(logo).left);
  const gap = parseFloat(getComputedStyle(panel).right) || 12;
  const avail = desktop() ? hero.clientWidth - panel.offsetWidth - gap * 2 - left * 0.6 : box.clientWidth;
  nameEl.style.fontSize = "100px";
  const r = nameEl.getBoundingClientRect();
  const top = desktop() ? left + 92 : 84;
  const maxH = desktop() ? hero.clientHeight - top - 230 : 1e4;
  const targetH = desktop() ? Math.min(hero.clientHeight * 0.5, maxH) : box.clientHeight * 0.26;
  nameEl.style.fontSize = Math.min(100 * (avail - 2 * left) / r.width, 100 * targetH / r.height) + "px";
  nameEl.style.left = left + "px";
  nameEl.style.top = top + "px";
  const n = nameEl.getBoundingClientRect(), b = box.getBoundingClientRect();
  tagO.style.left = left + "px"; tagO.style.top = top - 17 + "px";
  tagC.style.left = n.right - b.left - 34 + "px"; tagC.style.top = n.bottom - b.top + 9 + "px";
}
addEventListener("resize", fitName);
// Reveal as soon as the display font is ready, but never wait more than 1.5s for it.
let revealed = false;
const reveal = () => {
  if (revealed) return;
  revealed = true;
  fitName();
  requestAnimationFrame(() => ahw.classList.add("is-in"));
};
Promise.race([document.fonts ? document.fonts.ready : 0, new Promise((r) => setTimeout(r, 1500))]).then(reveal);
setTimeout(reveal, 2000);
document.fonts?.ready.then(fitName);
fitName();

// portrait follows the cursor: drift, tilt and a counter-moving name + glow
if (cut && !reduced) {
  const nm = $("[data-name]"), glow = $(".ah-glow");
  let tx = 0, ty = 0, cx = 0, cy = 0;
  addEventListener("pointermove", (e) => {
    tx = e.clientX / innerWidth - 0.5;
    ty = e.clientY / innerHeight - 0.5;
  });
  document.addEventListener("pointerleave", () => { tx = ty = 0; });
  (function loop() {
    cx += (tx - cx) * 0.07;
    cy += (ty - cy) * 0.07;
    if (desktop() && cut.isConnected) {
      cut.style.transform = `translate3d(${cx * 26}px,${cy * 10}px,0) rotate(${cx * 1.4}deg)`;
      if (nm) nm.style.transform = `translate3d(${cx * -14}px,${cy * -6}px,0)`;
      if (glow) glow.style.translate = `${cx * 60}px ${cy * 40}px`;
    }
    requestAnimationFrame(loop);
  })();
}

/* ---------- custom cursor (mouse only) ---------- */
if (matchMedia("(hover:hover) and (pointer:fine)").matches && !reduced) {
  const dot = document.createElement("i"), ring = document.createElement("i");
  dot.className = "cur-dot"; ring.className = "cur-ring";
  document.body.append(ring, dot);
  document.documentElement.classList.add("has-cursor");
  let mx = -100, my = -100, rx = -100, ry = -100;
  addEventListener("pointermove", (e) => {
    mx = e.clientX; my = e.clientY;
    dot.style.transform = `translate3d(${mx}px,${my}px,0)`;
    ring.classList.toggle("on-link", !!e.target.closest?.("a,button,summary,[data-hover],.ix .row"));
    ring.classList.add("show"); dot.classList.add("show");
  }, { passive: true });
  document.addEventListener("pointerleave", () => { ring.classList.remove("show"); dot.classList.remove("show"); });
  addEventListener("pointerdown", () => ring.classList.add("down"));
  addEventListener("pointerup", () => ring.classList.remove("down"));
  (function follow() {
    rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
    ring.style.transform = `translate3d(${rx}px,${ry}px,0)`;
    requestAnimationFrame(follow);
  })();
}

/* ---------- header: appears once the hero is behind you ---------- */
const hd = $("#hd");
function onScroll() {
  document.body.classList.toggle("ah-past", hero.getBoundingClientRect().bottom < 90);
  hd.classList.toggle("solid", scrollY > 40);
  document.body.classList.toggle("over-ft", $("[data-ft]").getBoundingClientRect().top < innerHeight * 0.5);
  stackCards();
}

/* ---------- full-screen menu ---------- */
const burger = $(".burger"), mnav = $("#mnav");
function setMenu(open) {
  mnav.classList.toggle("open", open);
  mnav.setAttribute("aria-hidden", !open);
  burger.setAttribute("aria-expanded", open);
  $("span", burger).textContent = open ? "Close" : "Menu";
  document.body.classList.toggle("menu-open", open);
  document.body.style.overflow = open ? "hidden" : "";
}
burger.addEventListener("click", () => setMenu(!mnav.classList.contains("open")));
$$("[data-ah-burger]").forEach((b) => b.addEventListener("click", () => burger.click()));
mnav.addEventListener("click", (e) => e.target.closest("a") && setMenu(false));
addEventListener("keydown", (e) => e.key === "Escape" && setMenu(false));

/* ---------- project cards pin and stack: the card underneath shrinks and dims ---------- */
const cards = $$(".wkc");
function stackCards() {
  if (innerWidth <= 1000) { cards.forEach((c) => { $(".wkc-in", c).style.transform = ""; $(".wkc-dim", c).style.opacity = 0; }); return; }
  cards.forEach((c, i) => {
    const next = cards[i + 1];
    if (!next) return;
    const top = next.getBoundingClientRect().top;
    const p = Math.min(1, Math.max(0, (innerHeight - top) / (innerHeight - 96)));
    $(".wkc-in", c).style.transform = `scale(${1 - 0.07 * p})`;
    $(".wkc-dim", c).style.opacity = 0.55 * p;
  });
}
addEventListener("scroll", onScroll, { passive: true });
addEventListener("resize", onScroll);
onScroll();

/* ---------- services index: a highlight bar and a docked panel follow the hovered row ---------- */
const ix = $("[data-ix]");
if (ix) {
  const hl = $(".ix-hl", ix), rows = $$(".ix-r", ix), dock = $(".dock"), pnls = $$(".pnl", dock), count = $("[data-dock-n]");
  let shown = false, cur = 0;
  hl.style.transition = "opacity .35s var(--ease)";
  const focusRow = (i) => {
    const r = rows[i];
    cur = i;
    rows.forEach((x, j) => x.classList.toggle("act", j === i));
    hl.style.transition = shown ? "transform .55s var(--ease), height .55s var(--ease), opacity .35s var(--ease)" : "opacity .35s var(--ease)";
    hl.style.transform = `translateY(${r.offsetTop}px)`;
    hl.style.height = r.offsetHeight + "px";
    hl.style.opacity = 1;
    shown = true;
    pnls.forEach((p, j) => p.classList.toggle("on", j === i));
    count.textContent = `${String(i + 1).padStart(2, "0")} / ${String(rows.length).padStart(2, "0")}`;
  };
  rows.forEach((r, i) => {
    r.addEventListener("pointerenter", () => desktop() && focusRow(i));
    r.addEventListener("focus", () => focusRow(i));
  });
  ix.addEventListener("pointerleave", () => {
    shown = false;
    rows.forEach((x) => x.classList.remove("act"));
    hl.style.opacity = 0;
  });
  addEventListener("resize", () => shown && focusRow(cur));
}

/* ---------- FAQ accordion ---------- */
$$("[data-acc] .acc-i").forEach((item, _, all) => {
  const btn = $("button", item);
  btn.addEventListener("click", () => {
    const open = !item.classList.contains("open");
    all.forEach((x) => { x.classList.remove("open"); $("button", x).setAttribute("aria-expanded", "false"); });
    item.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", open);
  });
});
$("[data-acc] .acc-b")?.click();

/* ---------- footer: back to top, and a big name that thickens under the cursor ---------- */
$("[data-top]")?.addEventListener("click", () => scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" }));
const word = $("[data-word]");
// size the footer name so it spans the content width exactly, whatever the name or screen
function fitWord() {
  const wrap = word.parentElement, w = wrap.clientWidth - parseFloat(getComputedStyle(wrap).paddingInline) * 2;
  word.style.setProperty("--fw", "100px");
  word.style.fontSize = "100px";
  const natural = word.getBoundingClientRect().width;
  word.style.fontSize = "";
  word.style.setProperty("--fw", (100 * w / natural) * 0.995 + "px");
}
if (word) { fitWord(); addEventListener("resize", fitWord); document.fonts?.ready.then(fitWord); }
if (word && !reduced) {
  const letters = $$(".fwc > span", word);
  word.addEventListener("pointermove", (e) => {
    letters.forEach((l) => {
      const r = l.getBoundingClientRect();
      const dist = Math.abs(e.clientX - (r.left + r.width / 2)) / r.width;
      l.style.fontVariationSettings = `"wght" ${Math.round(500 + 300 * Math.max(0, 1 - dist / 2.2))}`;
    });
  });
  word.addEventListener("pointerleave", () => letters.forEach((l) => (l.style.fontVariationSettings = "")));
}
