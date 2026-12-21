/* =========================================================
   John Vincent C. Casia - Portfolio
   Plain JavaScript, no libraries.
   ========================================================= */

/* ---------- CONFIG: edit these ---------- */
const CONFIG = {
  age: 20,
  languages: "English, Tagalog, Bisaya",
  // Hire requests and feedback are sent to this address, which is the serverless function in /api/send.js (emails you with Resend).
  // Set it to "" to turn sending off (the form then just shows the success screen).
  formEndpoint: "/api/send"
};
// The contact email is read from the mailto link already in the page footer.
const OWNER_EMAIL = (() => {
  const a = document.querySelector('a[href^="mailto:"]');
  return a ? a.getAttribute("href").replace("mailto:", "") : "";
})();

const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
// Set to true if you want the site to switch its animations off for visitors who have
// "reduce motion" enabled on their device. It is false so the Doom Mode show always plays.
const RESPECT_REDUCED_MOTION = false;
const reduceMotion = RESPECT_REDUCED_MOTION && matchMedia("(prefers-reduced-motion: reduce)").matches;
const rand = (a, b) => a + Math.random() * (b - a);
const safe = {
  get(k){ try { return localStorage.getItem(k); } catch(e){ return null; } },
  set(k,v){ try { localStorage.setItem(k,v); } catch(e){} }
};

/* Tries several file names/locations for an image before giving up. */
function imgChain(img, list, fail){
  const tried = new Set([img.getAttribute("src")]);
  const next = () => {
    const c = list.find(x => !tried.has(x));
    if (c) { tried.add(c); img.src = c; } else fail();
  };
  img.addEventListener("error", next);
  if (img.complete && img.naturalWidth === 0) next();
}

/* ---------- Config text ---------- */
$$('[data-cfg="age"]').forEach(e => e.textContent = CONFIG.age);
$$('[data-cfg="languages"]').forEach(e => e.textContent = CONFIG.languages);
const yr = $("#year"); if (yr) yr.textContent = new Date().getFullYear();

/* ---------- Toast ---------- */
let toastTimer;
function toast(msg){
  const t = $("#toast"); if (!t) return;
  t.textContent = msg; t.classList.add("show");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
}

/* ---------- Nav ---------- */
const page = document.body.dataset.page;
$$(".links > a").forEach(a => { if (a.dataset.p === page) { a.classList.add("active"); a.setAttribute("aria-current","page"); } });
const burger = $("#burger"), links = $("#links");
burger.addEventListener("click", () => {
  const open = links.classList.toggle("open");
  burger.setAttribute("aria-expanded", open);
});
document.addEventListener("keydown", e => { if (e.key === "Escape") { links.classList.remove("open"); burger.setAttribute("aria-expanded", false); } });

/* page-leave transition */
$$("a[href]").forEach(a => {
  a.addEventListener("click", e => {
    const url = a.getAttribute("href");
    if (e.metaKey || e.ctrlKey || a.target === "_blank" || !url || url.startsWith("#") || url.startsWith("mailto:") || url.startsWith("tel:") || /^https?:/.test(url)) return;
    e.preventDefault();
    document.body.classList.add("leaving");
    setTimeout(() => location.href = url, 230);
  });
});
addEventListener("pageshow", e => { if (e.persisted) document.body.classList.remove("leaving"); });

/* ---------- Scroll reveal, skill meters, counters ---------- */
function countUp(el){
  const target = +el.dataset.count, pre = el.dataset.prefix || "", suf = el.dataset.suffix || "";
  const dur = 1400, t0 = performance.now();
  (function tick(t){
    const p = Math.min((t - t0) / dur, 1), v = Math.round(target * (1 - Math.pow(1 - p, 3)));
    el.innerHTML = pre + v + suf;
    if (p < 1) requestAnimationFrame(tick);
  })(t0);
}
const io = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (!en.isIntersecting) return;
    en.target.classList.add("in");
    setTimeout(() => en.target.classList.add("settled"), 1500);   // after the reveal, switch to snappy hover timings
    $$("[data-count]", en.target).forEach(countUp);
    io.unobserve(en.target);
  });
}, { threshold: .15, rootMargin: "0px 0px -6% 0px" });
$$(".reveal").forEach(el => io.observe(el));

/* ---------- Role rotator ---------- */
const rot = $("#roleRotator");
if (rot) {
  const roles = ["Web Developer", "Shopify Builder", "Square \u00b7 GCash \u00b7 Bank checkout", "Front-end \u0026 Back-end"];
  const doomRoles = ["Ruler of Latveria", "Sorcerer of CSS", "Bug Slayer", "Doom has deployed", "Shopify Overlord"];
  let i = 0;
  setInterval(() => {
    rot.classList.add("out");
    setTimeout(() => { const list = document.body.classList.contains("doom") ? doomRoles : roles; i = (i + 1) % list.length; rot.textContent = list[i]; rot.classList.remove("out"); }, 350);
  }, 2600);
}

/* ---------- Profile picture fallback ---------- */
const pfp = $("#pfp");
if (pfp) {
  const fallback = () => {
    pfp.src = "data:image/svg+xml;utf8," + encodeURIComponent(
      "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#6a4cff'/><stop offset='.6' stop-color='#ff4fa3'/><stop offset='1' stop-color='#ffb347'/></linearGradient></defs><rect width='200' height='200' fill='url(#g)'/><text x='100' y='122' font-family='Arial' font-weight='800' font-size='78' text-anchor='middle' fill='white'>JV</text></svg>");
  };
  imgChain(pfp, ["images/profile.jpg", "profile.jpg", "images/profile.png", "images/profile.jpeg", "profile.png"], fallback);
}

/* ---------- Live website previews (scaled iframes) ---------- */
function fitPreviews(){
  $$(".shot").forEach(box => {
    const f = $("iframe", box); if (!f) return;
    f.style.transform = `scale(${box.clientWidth / 1280})`;
  });
}
const loader = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (!en.isIntersecting) return;
    const f = en.target;
    f.src = f.dataset.src;
    f.addEventListener("load", () => f.classList.add("ready"), { once: true });
    loader.unobserve(f);
  });
}, { rootMargin: "300px" });
$$(".shot iframe").forEach(f => loader.observe(f));
fitPreviews(); addEventListener("resize", fitPreviews);

/* ---------- 3D tilt + magnetic buttons + cursor spotlight ---------- */
const canHover = matchMedia("(hover: hover) and (pointer: fine)").matches;
/* Phones and tablets (touch, no mouse): they get a Doom Mode switch instead of typing "doom". */
const IS_MOBILE = matchMedia("(hover: none) and (pointer: coarse)").matches;
if (canHover && !reduceMotion) {
  $$("[data-tilt]").forEach(el => {
    el.addEventListener("pointermove", e => {
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      el.style.transform = `perspective(900px) rotateX(${-y * 7}deg) rotateY(${x * 9}deg) translateY(-4px)`;
    });
    el.addEventListener("pointerleave", () => el.style.transform = "");
  });
  $$(".magnetic").forEach(el => {
    el.addEventListener("pointermove", e => {
      const r = el.getBoundingClientRect();
      el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .18}px, ${(e.clientY - r.top - r.height / 2) * .28 - 3}px)`;
    });
    el.addEventListener("pointerleave", () => el.style.transform = "");
  });
  const cover = $("[data-parallax]");
  if (cover) addEventListener("scroll", () => { cover.style.backgroundPositionY = (scrollY * .25) + "px"; }, { passive: true });
}
const spotEl = $(".spot");
let spotX = innerWidth / 2, spotY = innerHeight * .4, spotQ = false;
function moveSpot(){ spotQ = false; if (spotEl) spotEl.style.transform = `translate3d(${spotX}px,${spotY}px,0)`; }
moveSpot();
addEventListener("pointermove", e => { spotX = e.clientX; spotY = e.clientY; if (!spotQ) { spotQ = true; requestAnimationFrame(moveSpot); } }, { passive: true });

/* ---------- Home: focus-on-hover cards ----------
   When the cursor gets near a card it grows so it is easier to read, and the other
   cards in the same group shrink and slide away. Works on the Intro + service cards,
   and on the sample website previews. */
(function focusCards(){
  if (!canHover || reduceMotion) return;
  const NEAR = 60, PUSH = 16;                 // NEAR: how close (px) counts as "near". PUSH: how far others slide away.
  const groups = [{ g: ".split", items: ".intro, .service" }, { g: ".shots", items: ".browser" }];
  const center = el => { let x = 0, y = 0, n = el; while (n) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; } return [x + el.offsetWidth / 2, y + el.offsetHeight / 2]; };
  groups.forEach(({ g: sel, items }) => {
    const g = $(sel); if (!g) return;
    const cards = $$(items, g); if (cards.length < 2) return;
    g.classList.add("fgroup"); cards.forEach(c => c.classList.add("fcard"));
    let cur = null, px = -9999, py = -9999, queued = false;
    const gap = r => Math.hypot(Math.max(r.left - px, 0, px - r.right), Math.max(r.top - py, 0, py - r.bottom));
    function clear(){ cur = null; g.classList.remove("has-focus"); cards.forEach(c => c.classList.remove("is-focus")); }
    function update(){
      queued = false;
      if (innerWidth < 720) return clear();
      const gr = g.getBoundingClientRect();
      if (px < gr.left - NEAR || px > gr.right + NEAR || py < gr.top - NEAR || py > gr.bottom + NEAR) return clear();
      let best = null, bd = Infinity;
      cards.forEach(c => { const d = gap(c.getBoundingClientRect()) - (c === cur ? 14 : 0); if (d < bd) { bd = d; best = c; } });
      if (!best || bd > NEAR) return clear();
      if (best === cur) return;
      cur = best; g.classList.add("has-focus");
      const [bx, by] = center(best);
      cards.forEach(c => {
        c.classList.toggle("is-focus", c === best);
        if (c === best) return;
        const [cx, cy] = center(c), dx = cx - bx, dy = cy - by, len = Math.hypot(dx, dy) || 1;
        c.style.setProperty("--tx", (dx / len * PUSH).toFixed(1) + "px");
        c.style.setProperty("--ty", (dy / len * PUSH).toFixed(1) + "px");
      });
    }
    const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
    addEventListener("pointermove", e => { px = e.clientX; py = e.clientY; queue(); }, { passive: true });
    addEventListener("scroll", () => { if (px > -9999) queue(); }, { passive: true });
    document.documentElement.addEventListener("mouseleave", clear);
  });
})();

/* =========================================================
   DOOM MODE
   ========================================================= */
const body = document.body;
if (IS_MOBILE) {
  /* The switch: on the home page it sits just below the profile picture, on other pages inside the menu. */
  const l = document.createElement("label"); l.className = "doom-switch"; l.title = "Toggle Doom Mode";
  l.innerHTML = '<input type="checkbox" class="doom-input" aria-label="Doom Mode"><span class="track"><i></i></span><b>Doom Mode</b>';
  const av = $("#avatar"), row = $(".profile-row"), nav = $("#links");
  if (av && row) {
    const wrap = document.createElement("div"); wrap.className = "doom-below"; wrap.appendChild(l);
    av.after(wrap); row.classList.add("has-doom-below");
  } else if (nav) nav.appendChild(l);
}
const doomInputs = $$(".doom-input");
const cv = $("#fx"), ctx = cv.getContext("2d");
let W, H, DPR, embers = [], bolts = [], running = false, boltTimer, pool = [];

function sizeCanvas(){
  DPR = Math.min(devicePixelRatio || 1, 1.5); pool.length = 0;
  W = innerWidth; H = innerHeight;
  cv.width = W * DPR; cv.height = H * DPR;
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
}
sizeCanvas(); addEventListener("resize", sizeCanvas);

function glowSprite(rgb){
  const c = document.createElement("canvas"); c.width = c.height = 48; const g = c.getContext("2d");
  const gr = g.createRadialGradient(24, 24, 0, 24, 24, 24);
  gr.addColorStop(0, `rgba(${rgb},1)`); gr.addColorStop(.18, `rgba(${rgb},.85)`); gr.addColorStop(.45, `rgba(${rgb},.25)`); gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr; g.fillRect(0, 0, 48, 48); return c;
}
const EMBER_G = glowSprite("60,255,150"), EMBER_Y = glowSprite("220,255,140");
function spawnEmber(){
  const gold = Math.random() < .2;
  embers.push({ x: rand(0, W), y: H + 12, vx: rand(-.25, .25), vy: -rand(.5, 1.7), r: rand(.8, 2.8), life: 1, sway: rand(0, 6.28), gold });
}
/* Lightning: each bolt is generated once (midpoint displacement = realistic jagged shape),
   baked into a small canvas ahead of time, then just faded/revealed every frame. */
const SPR_W = 640;
function jag(x1, y1, x2, y2, disp, iters){
  let pts = [[x1, y1], [x2, y2]], d = disp;
  for (let i = 0; i < iters; i++) {
    const np = [pts[0]];
    for (let j = 0; j < pts.length - 1; j++) {
      const [ax, ay] = pts[j], [bx, by] = pts[j + 1], dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy) || 1, off = rand(-d, d);
      np.push([(ax + bx) / 2 - dy / len * off, (ay + by) / 2 + dx / len * off], pts[j + 1]);
    }
    pts = np; d *= .55;
  }
  return pts;
}
function bakeBolt(){
  const sc = DPR, hgt = Math.round(H * rand(.62, .95)), cx = SPR_W / 2;
  const main = jag(cx, -20, cx + rand(-110, 110), hgt, hgt * .14, 6);
  const lines = [{ p: main, k: 1 }];
  const twig = (from, dir, depth, k) => {
    const ex = from[0] + dir * rand(70, 190), ey = from[1] + rand(110, 300);
    const p = jag(from[0], from[1], ex, ey, 34, 5); lines.push({ p, k });
    if (depth < 1 && Math.random() < .7) twig(p[Math.floor(rand(p.length * .35, p.length * .7))], -dir, depth + 1, k * .6);
  };
  for (let n = 0; n < 5; n++) twig(main[Math.floor(rand(10, main.length * .75))], Math.random() < .5 ? -1 : 1, 0, .55);
  const off = document.createElement("canvas"); off.width = SPR_W * sc; off.height = (hgt + 140) * sc;
  const o = off.getContext("2d"); o.scale(sc, sc); o.lineJoin = o.lineCap = "round";
  const hit = main[main.length - 1];
  const gl = o.createRadialGradient(hit[0], hit[1], 0, hit[0], hit[1], 130);
  gl.addColorStop(0, "rgba(200,255,225,.55)"); gl.addColorStop(.35, "rgba(49,255,138,.18)"); gl.addColorStop(1, "rgba(49,255,138,0)");
  o.fillStyle = gl; o.fillRect(hit[0] - 130, hit[1] - 130, 260, 260);
  const layers = [[22, "rgba(49,255,138,.09)"], [10, "rgba(70,255,150,.2)"], [4.2, "rgba(150,255,200,.5)"], [1.7, "#ffffff"]];
  layers.forEach(([lw, col]) => lines.forEach(({ p, k }) => {
    o.beginPath(); p.forEach((q, j) => j ? o.lineTo(q[0], q[1]) : o.moveTo(q[0], q[1]));
    o.lineWidth = lw * k; o.strokeStyle = col; o.stroke();
  }));
  return { img: off, w: SPR_W, h: hgt + 140, hx: hit[0], hy: hit[1] };
}
function refillPool(){
  if (pool.length >= 5) return;
  (window.requestIdleCallback || (f => setTimeout(f, 60)))(() => { pool.push(bakeBolt()); refillPool(); }, { timeout: 400 });
}
function makeBolt(big){
  const spr = pool.length ? pool.splice(Math.floor(Math.random() * pool.length), 1)[0] : bakeBolt();
  const sc = big ? 1 : rand(.62, .85), flip = Math.random() < .5 ? -1 : 1;
  const cx = rand(W * .08, W * .92);
  bolts.push({ spr, sc, flip, cx, t0: performance.now(), life: big ? 1400 : 950, big });
  refillPool();
}
function strokePath(p, w, alpha, color){
  ctx.beginPath(); p.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]));
  ctx.lineWidth = w; ctx.strokeStyle = color.replace("A", alpha); ctx.stroke();
}
function frame(){
  ctx.clearRect(0, 0, W, H);
  const doom = body.classList.contains("doom");
  if (doom && !reduceMotion) {
    if (embers.length < (W < 700 ? 40 : 90) && Math.random() < .6) spawnEmber();
  }
  embers = embers.filter(p => p.life > 0 && p.y > -20);
  for (const p of embers) {
    p.sway += .02; p.x += p.vx + Math.sin(p.sway) * .35; p.y += p.vy; p.life -= p.fast ? .045 : (doom ? .0035 : .03);
    const a = Math.max(p.life, 0) * .85;
    const sz = p.r * 7;
    ctx.globalAlpha = a; ctx.drawImage(p.gold ? EMBER_Y : EMBER_G, p.x - sz / 2, p.y - sz / 2, sz, sz);
  }
  ctx.globalAlpha = 1;
  const now = performance.now();
  bolts = bolts.filter(b => now - b.t0 < b.life);
  for (const b of bolts) {
    const el = now - b.t0, t = el / b.life, S = b.spr;
    const al = (b.big ? 1 : .8) * Math.min(1, Math.pow(1 - t, 1.7) + Math.max(0, 1 - Math.abs(t - .24) / .06) * .6 * (1 - t) + Math.max(0, 1 - Math.abs(t - .4) / .04) * .35 * (1 - t));
    const grow = Math.min(1, el / 120), hh = S.h * grow;              // the bolt "strikes" downward in ~0.12s
    ctx.save(); ctx.globalAlpha = al; ctx.translate(b.cx, 0); ctx.scale(b.flip * b.sc, b.sc); ctx.translate(-S.w / 2, 0);
    ctx.drawImage(S.img, 0, 0, S.img.width, S.img.height * grow, 0, 0, S.w, hh);
    ctx.restore();
    if (b.big && el > 110 && el < 750) {                                // ground shockwave ring
      const k = (el - 110) / 640, gx = b.cx + b.flip * b.sc * (S.hx - S.w / 2), gy = S.hy * b.sc;
      ctx.globalAlpha = (1 - k) * .45; ctx.strokeStyle = "rgba(170,255,210,1)"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(gx, gy, 20 + k * 190, (20 + k * 190) * .3, 0, 0, 6.283); ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
  if (doom || embers.length || bolts.length) requestAnimationFrame(frame); else running = false;
}
function startFx(){ if (!running) { running = true; requestAnimationFrame(frame); } }

let stormOn = false;
function skyGlow(){
  const g = document.createElement("div"); g.className = "skyglow";
  g.style.setProperty("--gx", rand(15, 85) + "%"); document.body.appendChild(g); setTimeout(() => g.remove(), 2400);
}
function lightning(count, span){
  if (reduceMotion) return;
  const n = count || 2 + Math.floor(Math.random() * 2), sp = span || 1000;
  const times = Array.from({ length: n }, (_, i) => i === 0 ? 0 : rand(150, sp)).sort((x, y) => x - y);
  times.forEach((t, i) => {
    const big = i === 0;
    setTimeout(() => {
      makeBolt(big); startFx();
      if (big) { const f = $("#flash"); f.className = "flash green storm"; void f.offsetWidth; f.classList.add("go"); }
    }, t);
  });
}
function scheduleStorm(){
  clearTimeout(boltTimer);
  if (!stormOn) return;
  boltTimer = setTimeout(() => { lightning(); scheduleStorm(); }, 5000);
}
function shake(){
  if (reduceMotion) return;
  const pg = $(".page"); pg.animate(
    [{transform:"translate(0,0)"},{transform:"translate(-9px,4px)"},{transform:"translate(8px,-5px)"},{transform:"translate(-6px,-3px)"},{transform:"translate(5px,3px)"},{transform:"translate(0,0)"}],
    { duration: 520, easing: "ease-out" });
}
function syncSwitches(on){ doomInputs.forEach(i => i.checked = on); }

/* ---- Magic circle (inline SVG, drawn with code) ---- */
function spellSVG(){
  const P = (r, deg) => { const a = deg * Math.PI / 180; return [100 + r * Math.cos(a), 100 + r * Math.sin(a)]; };
  const f = n => n.toFixed(2);
  const pt = (r, d) => P(r, d).map(f).join(" ");
  const poly = (r, n, rot) => Array.from({ length: n }, (_, k) => pt(r, rot + k * 360 / n)).join(" ");
  let ticks = "", glyphs = "", nodes = "";
  for (let k = 0; k < 90; k++) ticks += `M${pt(91, k * 4)}L${pt(k % 5 === 0 ? 86 : 88.5, k * 4)}`;
  for (let k = 0; k < 24; k++) {
    const a = k * 15, t = k % 3;
    if (t === 0) glyphs += `M${pt(75, a)}L${pt(83, a)}M${pt(79, a - 4)}L${pt(79, a + 4)}`;
    else if (t === 1) glyphs += `M${pt(75, a)}L${pt(83, a)}M${pt(83, a)}L${pt(78, a + 5)}`;
    else glyphs += `M${pt(75, a - 3)}L${pt(83, a)}L${pt(75, a + 3)}Z`;
  }
  for (let k = 0; k < 6; k++) { const [x, y] = P(66, -90 + k * 60); nodes += `<circle class="draw mid" pathLength="1" cx="${f(x)}" cy="${f(y)}" r="4.2" style="--i:${8 + k}"/>`; }
  return `<svg viewBox="0 0 200 200" aria-hidden="true">
    <g class="g1">
      <circle class="draw thick" pathLength="1" cx="100" cy="100" r="97" style="--i:0"/>
      <circle class="draw thin" pathLength="1" cx="100" cy="100" r="94" style="--i:1"/>
      <path class="thin" d="${ticks}"/>
    </g>
    <g class="g2">
      <circle class="draw mid" pathLength="1" cx="100" cy="100" r="85" style="--i:2"/>
      <circle class="draw thin" pathLength="1" cx="100" cy="100" r="72" style="--i:3"/>
      <path class="mid" d="${glyphs}"/>
    </g>
    <g class="g3">
      <polygon class="draw mid" pathLength="1" points="${poly(66, 3, -90)}" style="--i:5"/>
      <polygon class="draw mid" pathLength="1" points="${poly(66, 3, 90)}" style="--i:6"/>
      <circle class="draw thin" pathLength="1" cx="100" cy="100" r="66" style="--i:7"/>
      ${nodes}
    </g>
    <g class="g4">
      <circle class="draw thick" pathLength="1" cx="100" cy="100" r="46" style="--i:9"/>
      <polygon class="draw mid" pathLength="1" points="${poly(40, 4, 45)}" style="--i:10"/>
      <polygon class="draw thin" pathLength="1" points="${poly(40, 4, 0)}" style="--i:11"/>
      <circle class="draw mid" pathLength="1" cx="100" cy="100" r="12" style="--i:12"/>
    </g>
  </svg>`;
}
const homeSpell = $("#spell");
if (homeSpell) homeSpell.innerHTML = spellSVG();
const GREEN = "#31ff8a", VIOLET = "#a283ff";

function fadeSpell(){
  if (homeSpell) homeSpell.classList.remove("idle", "cast");
  $$(".spell.fixed").forEach(e => e.remove());
}
function castSpell(on, origin){
  const av = $("#avatar");
  let el = homeSpell, host = null;
  if (!el) {
    el = document.createElement("div"); el.className = "spell fixed"; el.innerHTML = spellSVG();
    el.style.left = origin.x + "px"; el.style.top = origin.y + "px"; document.body.appendChild(el);
  } else host = av;
  el.style.setProperty("--spell", GREEN);
  el.style.setProperty("--end-op", homeSpell ? ".34" : "0");
  el.classList.remove("idle", "cast"); void el.offsetWidth; el.classList.add("cast");
  if (host) host.classList.add("hot");
  setTimeout(() => {
    el.classList.remove("cast");
    if (host) { host.classList.remove("hot"); el.classList.toggle("idle", on); } else el.remove();
  }, 2150);
}

/* ---- Smooth theme change: the dark/light spreads outward as a circle ---- */
function applyTheme(on, origin){
  const run = () => body.classList.toggle("doom", on);
  const html = document.documentElement;
  if (reduceMotion || !document.startViewTransition) {
    body.classList.add("theme-fading"); run();
    setTimeout(() => body.classList.remove("theme-fading"), 1400);
    return;
  }
  html.classList.add("vt");
  const t = document.startViewTransition(run);
  t.ready.then(() => {
    const r = Math.hypot(Math.max(origin.x, innerWidth - origin.x), Math.max(origin.y, innerHeight - origin.y));
    html.animate(
      { clipPath: [`circle(0px at ${origin.x}px ${origin.y}px)`, `circle(${r}px at ${origin.x}px ${origin.y}px)`] },
      { duration: 1300, easing: "cubic-bezier(.65,0,.15,1)", pseudoElement: "::view-transition-new(root)" });
  }).catch(() => {});
  t.finished.finally(() => html.classList.remove("vt"));
}

let casting = false;
function setDoom(on, animate, srcEl){
  syncSwitches(on);
  safe.set("doom", on ? "1" : "0");
  if (!animate) {
    body.classList.toggle("doom", on);
    if (homeSpell) { homeSpell.style.setProperty("--spell", GREEN); homeSpell.classList.toggle("idle", on); }
    stormOn = on;
    if (on) { startFx(); scheduleStorm(); refillPool(); }
    return;
  }
  casting = true;
  const av = $("#avatar");
  const rect = (av || srcEl || document.body).getBoundingClientRect();
  const origin = av ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
                    : srcEl ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 } : { x: innerWidth / 2, y: innerHeight / 3 };
  if (on) { auraHook("unlock"); if (!reduceMotion) castSpell(true, origin); } else fadeSpell();
  clearTimeout(boltTimer); stormOn = false;
  const RELEASE = reduceMotion ? 0 : 1000;       // the circle charges, then the spell fires
  setTimeout(() => {
    const f = $("#flash");
    f.className = "flash" + (on ? " green" : ""); void f.offsetWidth; f.classList.add("go");
    applyTheme(on, origin);
    if (av && !reduceMotion) { av.classList.remove("morph"); void av.offsetWidth; av.classList.add("morph"); }
    auraHook(on ? "doomOn" : "doomOff", origin);
    if (reduceMotion && homeSpell) homeSpell.classList.toggle("idle", on);
    stormOn = on;
    if (on) {
      shake(); lightning(4 + Math.floor(Math.random() * 2), 1800); startFx();
      for (let n = 0; n < 40; n++) setTimeout(spawnEmber, n * 18);
      scheduleStorm();
    }
    toast(on ? "Doom Mode on" : "Back to light");
  }, RELEASE);
  setTimeout(() => { casting = false; }, RELEASE + 1300);
}
doomInputs.forEach(i => i.addEventListener("change", () => {
  if (casting) { i.checked = !i.checked; return; }     // ignore clicks while the spell is running
  setDoom(i.checked, true, i.closest(".doom-switch"));
}));
setDoom(safe.get("doom") === "1", false);

/* profile image fallbacks: professional photo + doom picture */
const doomImg = $("#doomPfp");
if (doomImg) {
  imgChain(doomImg, ["images/doom.jpg", "doom.jpg", "images/doom.png", "doom.png", "images/doom.jpeg"], () => doomImg.classList.add("missing"));
}

/* =========================================================
   PROJECTS: Yes / No game + modal
   ========================================================= */
const arena = $("#arena");
if (arena) {
  const yes = $("#yesBtn"), no = $("#noBtn"), hint = $("#arenaHint"), modal = $("#yesModal");
  const lines = ["No", "Doom says no.", "No. Bow.", "No. Doom decrees.", "No. I am Doom.", "No. Kneel.", "Never. Doom wills it.", "No. Doom has spoken.", "Latveria says no.", "No. Inevitable."];
  let dodges = 0;

  function dodge(px, py){
    dodges++; no.textContent = lines[dodges % lines.length];
    const a = arena.getBoundingClientRect(), b = no.getBoundingClientRect(), y = yes.getBoundingClientRect();
    const maxX = a.width - b.width, maxY = a.height - b.height;
    const yRect = { l: y.left - a.left - 24, r: y.right - a.left + 24, t: y.top - a.top - 24, b: y.bottom - a.top + 24 };
    const minDist = Math.min(220, a.width * .35);
    let best = null, bestD = -1;
    for (let i = 0; i < 60; i++) {
      const x = rand(0, maxX), yy = rand(0, maxY), cx = x + b.width / 2, cy = yy + b.height / 2;
      const overlapsYes = x + b.width > yRect.l && x < yRect.r && yy + b.height > yRect.t && yy < yRect.b;
      if (overlapsYes) continue;
      const d = (px == null) ? 999 : Math.hypot(cx - (px - a.left), cy - (py - a.top));
      if (d > bestD) { bestD = d; best = [x, yy]; }
      if (d > minDist) break;
    }
    if (!best) best = [rand(0, maxX), rand(0, maxY)];
    no.style.left = best[0] + "px"; no.style.top = best[1] + "px";
    if (dodges === 5) hint.textContent = "Doom is not amused.";
    if (dodges === 12) hint.textContent = "Doom has decided. Press Yes.";
  }
  arena.addEventListener("pointermove", e => {
    const b = no.getBoundingClientRect();
    if (Math.hypot(e.clientX - (b.left + b.width / 2), e.clientY - (b.top + b.height / 2)) < 120) dodge(e.clientX, e.clientY);
  });
  ["pointerdown", "touchstart"].forEach(ev => no.addEventListener(ev, e => { e.preventDefault(); const p = e.touches ? e.touches[0] : e; dodge(p.clientX, p.clientY); }, { passive: false }));
  no.addEventListener("focus", () => dodge(null, null));
  no.addEventListener("click", e => { e.preventDefault(); dodge(null, null); });

  function confetti(){
    if (reduceMotion) return;
    const colors = ["#6a4cff", "#ff4fa3", "#ffb347", "#19c3ff", "#31ff8a"];
    for (let i = 0; i < 70; i++) {
      const c = document.createElement("i"); c.className = "confetti";
      c.style.left = rand(0, 100) + "vw"; c.style.background = colors[i % colors.length];
      c.style.setProperty("--dx", rand(-120, 120) + "px"); c.style.setProperty("--rot", rand(200, 900) + "deg");
      c.style.animationDuration = rand(1.6, 3.2) + "s"; c.style.animationDelay = rand(0, .5) + "s";
      document.body.appendChild(c); setTimeout(() => c.remove(), 4200);
    }
  }
  yes.addEventListener("click", () => { modal.showModal(); confetti(); });
  $("#closeModal").addEventListener("click", () => modal.close());
  modal.addEventListener("click", e => { if (e.target === modal) modal.close(); });
}

/* =========================================================
   FORMS
   ========================================================= */
function copyText(text, msg){
  const done = () => toast(msg || "Copied");
  if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, () => fallbackCopy(text, done));
  else fallbackCopy(text, done);
}
function fallbackCopy(text, cb){
  const t = document.createElement("textarea"); t.value = text; t.style.position = "fixed"; t.style.opacity = "0";
  document.body.appendChild(t); t.select(); try { document.execCommand("copy"); cb(); } catch(e) { toast("Press Ctrl+C to copy"); } t.remove();
}
$$("[data-copy]").forEach(b => b.addEventListener("click", () => copyText(b.dataset.copy, "Copied to clipboard")));

function setErr(form, id, msg){
  const out = $(`.err[data-for="${id}"]`, form); if (out) out.textContent = msg || "";
  const el = document.getElementById(id); if (el) el.setAttribute("aria-invalid", msg ? "true" : "false");
}

/* Sends via Formspree if configured, otherwise opens the visitor's email app. */
async function deliver(subject, fields){
  const text = fields.map(([k, v]) => `${k}: ${v}`).join("\n");
  if (CONFIG.formEndpoint) {
    const type = /^Hire/i.test(subject) ? "hire" : "feedback";
    const res = await fetch(CONFIG.formEndpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type, fields }) });
    if (!res.ok) {
      let detail = ""; try { detail = (await res.json()).error || ""; } catch (e) {}
      const err = new Error("Send failed"); err.status = res.status; err.detail = detail; throw err;
    }
    return { mode: "sent", text };
  }
  /* Portfolio project: nothing is actually sent anywhere. Just show the success screen. */
  return { mode: "manual", text };
}
/* A failed send stays on screen (with the error code) so it is not missed. */
function showSendError(form, err){
  console.error("Send failed:", err && err.status, err && err.detail, err);
  let box = form.querySelector(".send-err");
  if (!box) { box = document.createElement("p"); box.className = "err send-err"; box.setAttribute("role", "alert"); form.appendChild(box); }
  const code = err && err.status ? ` (error ${err.status}${err.detail ? ": " + err.detail : ""})` : " (no connection)";
  box.textContent = "Couldn't send your message" + code + ". Please try again.";
  toast("Couldn't send. Please try again.");
}
function busy(btn, on){ if (on && btn.form) { const o = btn.form.querySelector(".send-err"); if (o) o.remove(); } btn.disabled = on; btn.classList.toggle("loading", on); btn.firstElementChild.textContent = on ? "Sending..." : btn.dataset.label; }

/* ---- Hire form ---- */
const hireForm = $("#hireForm");
if (hireForm) {
  const submit = $(".submit", hireForm); submit.dataset.label = submit.textContent;
  let lastText = "";
  hireForm.addEventListener("submit", async e => {
    e.preventDefault();
    const name = $("#hName").value.trim(), task = $("#hTask").value.trim(), pay = $("#hPay").value, rate = $("#hRate").value;
    const type = (hireForm.querySelector('input[name="type"]:checked') || {}).value, reach = $("#hReach").value.trim();
    let ok = true;
    const bad = (id, m) => { setErr(hireForm, id, m); ok = false; };
    setErr(hireForm, "hName"); setErr(hireForm, "hTask"); setErr(hireForm, "hPay"); setErr(hireForm, "type");
    if (name.length < 2) bad("hName", "Please enter your name.");
    if (task.length < 10) bad("hTask", "Please describe the task (at least 10 characters).");
    if (!pay || +pay < 1) bad("hPay", "Enter the amount you are offering.");
    if (!type) bad("type", "Choose full time or part time.");
    if (!ok) { const f = hireForm.querySelector('[aria-invalid="true"]'); if (f) f.focus(); return; }
    busy(submit, true);
    const fields = [["Name", name], ["Task", task], ["Pay", `\u20b1${Number(pay).toLocaleString("en-PH")} ${rate}`], ["Work type", type], ["Contact", reach || "(not given)"]];
    try {
      const r = await deliver(`Hire request from ${name}`, fields);
      lastText = r.text;
      $("#doneMsg").textContent = r.mode === "sent" ? "Your request was sent. I will get back to you soon." : "Your request is ready. Press Copy details if you want to keep a copy.";
      const sum = $("#doneSummary"); sum.innerHTML = "";
      fields.forEach(([k, v]) => { const d = document.createElement("div"); const b = document.createElement("b"); b.textContent = k; const s = document.createElement("span"); s.textContent = v; d.append(b, s); sum.append(d); });
      hireForm.hidden = true; $("#hireDone").hidden = false; $(".form-head").hidden = true;
      $("#hireCard").scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (err) { showSendError(hireForm, err); }
    busy(submit, false);
  });
  $("#copyReq").addEventListener("click", () => copyText(lastText, "Request copied"));
  $("#again").addEventListener("click", () => { hireForm.reset(); hireForm.hidden = false; $("#hireDone").hidden = true; $(".form-head").hidden = false; });
  $$("input,textarea", hireForm).forEach(el => el.addEventListener("input", () => { if (el.id) setErr(hireForm, el.id); if (el.name === "type") setErr(hireForm, "type"); }));

  if (location.hash === "#hire") {
    setTimeout(() => {
      $("#hire").scrollIntoView({ behavior: "smooth", block: "center" });
      $("#hireCard").classList.add("pulse");
      setTimeout(() => $("#hName").focus({ preventScroll: true }), 700);
    }, 450);
  }
}

/* ---- Feedback form ---- */
const fbForm = $("#fbForm");
if (fbForm) {
  const submit = $(".submit", fbForm); submit.dataset.label = submit.textContent;
  const anon = $("#anon"), nameEl = $("#fName"), text = $("#fText");
  let lastText = "";
  anon.addEventListener("change", () => {
    nameEl.disabled = anon.checked; nameEl.required = !anon.checked;
    if (anon.checked) { nameEl.value = ""; nameEl.placeholder = "Posting as Anonymous"; setErr(fbForm, "fName"); } else nameEl.placeholder = "Your name";
  });
  text.addEventListener("input", () => { $("#cnt").textContent = text.value.length; setErr(fbForm, "fText"); });
  nameEl.addEventListener("input", () => setErr(fbForm, "fName"));
  fbForm.addEventListener("submit", async e => {
    e.preventDefault();
    const name = anon.checked ? "Anonymous" : nameEl.value.trim(), msg = text.value.trim();
    let ok = true; setErr(fbForm, "fName"); setErr(fbForm, "fText");
    if (!anon.checked && name.length < 2) { setErr(fbForm, "fName", "Enter your name or turn on Anonymous."); ok = false; }
    if (msg.length < 5) { setErr(fbForm, "fText", "Please write a little feedback."); ok = false; }
    if (!ok) { const f = fbForm.querySelector('[aria-invalid="true"]'); if (f) f.focus(); return; }
    busy(submit, true);
    try {
      const r = await deliver("Portfolio feedback", [["From", name], ["Feedback", msg]]);
      lastText = r.text;
      $("#fbMsg").textContent = r.mode === "sent" ? "Your feedback was sent. It really helps me improve." : "Thank you for your feedback. It really helps me improve.";
      fbForm.hidden = true; $("#fbDone").hidden = false;
    } catch (err) { showSendError(fbForm, err); }
    busy(submit, false);
  });
  $("#fbCopy").addEventListener("click", () => copyText(lastText, "Feedback copied"));
  $("#fbAgain").addEventListener("click", () => { fbForm.reset(); nameEl.disabled = false; $("#cnt").textContent = 0; fbForm.hidden = false; $("#fbDone").hidden = true; });
}


/* =========================================================
   AURA: meter, sound, cursor sparks, easter eggs
   ========================================================= */
const RANKS = [[0, "NPC"], [100, "Side Character"], [500, "Main Character"], [1500, "Sigma"], [4000, "Aura God"], [9000, "Doctor Doom"]];
const rankIdx = v => RANKS.reduce((r, [min], k) => v >= min ? k : r, 0);
let aura = parseInt(safe.get("aura") || "0", 10) || 0;
const auraSeen = new Set();

const pill = document.createElement("div");
pill.className = "aura";
pill.innerHTML = '<span class="aura-star">\u2726</span><div class="aura-txt"><small id="auraRank"></small><b id="auraNum">0</b></div><button type="button" class="aura-snd" id="auraSnd" aria-label="Toggle sound"></button>';
document.body.appendChild(pill);
const barEl = document.createElement("div"); barEl.className = "scrollbar"; barEl.setAttribute("aria-hidden", "true"); document.body.appendChild(barEl);

function renderAura(bump){
  $("#auraNum").textContent = aura.toLocaleString("en-US");
  $("#auraRank").textContent = RANKS[rankIdx(aura)][1];
  if (bump && !reduceMotion) { pill.classList.remove("bump"); void pill.offsetWidth; pill.classList.add("bump"); }
}
function floatText(txt, x, y){
  if (reduceMotion) return;
  const f = document.createElement("div"); f.className = "aura-float"; f.textContent = txt;
  f.style.left = x + "px"; f.style.top = y + "px"; document.body.appendChild(f);
  setTimeout(() => f.remove(), 1300);
}
function gain(n, x, y, key){
  if (key) { if (auraSeen.has(key)) return; auraSeen.add(key); }
  const before = rankIdx(aura);
  aura += n; safe.set("aura", String(aura)); renderAura(true);
  floatText("+" + n + " aura", x == null ? innerWidth / 2 : x, y == null ? innerHeight / 2 : y);
  const after = rankIdx(aura);
  if (after > before) {
    toast("Rank up: " + RANKS[after][1]);
    pill.classList.add("rankup"); setTimeout(() => pill.classList.remove("rankup"), 1800);
    chime();
    if (body.classList.contains("doom")) { lightning(); shake(); }
  }
}

/* ---- sound (synthesised, no files) ---- */
let AC = null, soundOn = safe.get("snd") !== "0";
function unlockAudio(){
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} }
  if (AC && AC.state === "suspended") AC.resume();
}
function noiseBuf(sec){
  const n = AC.sampleRate * sec, b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 1.6);
  return b;
}
function thunder(force){
  if (!AC || !soundOn) return;
  if (!force && !body.classList.contains("doom")) return;
  const t = AC.currentTime;
  // sharp crack
  const c = AC.createBufferSource(); c.buffer = noiseBuf(.35);
  const hp = AC.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 900;
  const cg = AC.createGain(); cg.gain.setValueAtTime(.9, t); cg.gain.exponentialRampToValueAtTime(.0001, t + .3);
  c.connect(hp); hp.connect(cg); cg.connect(AC.destination); c.start(t);
  // rolling rumble
  const src = AC.createBufferSource(); src.buffer = noiseBuf(3.2);
  const f = AC.createBiquadFilter(); f.type = "lowpass"; f.frequency.setValueAtTime(1100, t); f.frequency.exponentialRampToValueAtTime(55, t + 2.8);
  const g = AC.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.85, t + .06); g.gain.exponentialRampToValueAtTime(.0001, t + 3);
  src.connect(f); f.connect(g); g.connect(AC.destination); src.start(t);
  // sub boom
  const o = AC.createOscillator(), og = AC.createGain(); o.type = "sine";
  o.frequency.setValueAtTime(80, t); o.frequency.exponentialRampToValueAtTime(26, t + 2);
  og.gain.setValueAtTime(.0001, t); og.gain.exponentialRampToValueAtTime(.7, t + .08); og.gain.exponentialRampToValueAtTime(.0001, t + 2.2);
  o.connect(og); og.connect(AC.destination); o.start(t); o.stop(t + 2.3);
}
function chargeSound(){
  if (!AC || !soundOn) return;
  const t = AC.currentTime, o = AC.createOscillator(), o2 = AC.createOscillator(), g = AC.createGain(), f = AC.createBiquadFilter();
  o.type = "sawtooth"; o2.type = "square";
  o.frequency.setValueAtTime(55, t); o.frequency.exponentialRampToValueAtTime(880, t + .98);
  o2.frequency.setValueAtTime(110, t); o2.frequency.exponentialRampToValueAtTime(1320, t + .98);
  f.type = "lowpass"; f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(5000, t + .98);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.22, t + .9); g.gain.exponentialRampToValueAtTime(.0001, t + 1.02);
  o.connect(f); o2.connect(f); f.connect(g); g.connect(AC.destination);
  o.start(t); o2.start(t); o.stop(t + 1.05); o2.stop(t + 1.05);
}
function chime(){
  if (!AC || !soundOn) return;
  const t = AC.currentTime;
  [660, 990, 1320].forEach((fr, k) => {
    const o = AC.createOscillator(), g = AC.createGain(); o.type = "triangle"; o.frequency.value = fr;
    g.gain.setValueAtTime(.0001, t + k * .08); g.gain.exponentialRampToValueAtTime(.12, t + k * .08 + .02); g.gain.exponentialRampToValueAtTime(.0001, t + k * .08 + .5);
    o.connect(g); g.connect(AC.destination); o.start(t + k * .08); o.stop(t + k * .08 + .55);
  });
}
const sndBtn = $("#auraSnd");
function renderSnd(){ sndBtn.textContent = soundOn ? "\uD83D\uDD0A" : "\uD83D\uDD07"; sndBtn.setAttribute("aria-pressed", soundOn); }
sndBtn.addEventListener("click", () => { unlockAudio(); soundOn = !soundOn; safe.set("snd", soundOn ? "1" : "0"); renderSnd(); if (soundOn) chime(); });
renderSnd(); renderAura(false);

/* ---- cinematic title when Doom Mode fires ---- */
function doomTitle(){
  if (reduceMotion) return;
  const d = document.createElement("div"); d.className = "doomtitle";
  d.innerHTML = "<span>DOOM</span><small>Latveria welcomes you</small>";
  document.documentElement.appendChild(d); setTimeout(() => d.remove(), 2800);   // on <html>, so it is always centered on the visible screen
}

/* ---- hooks called from the Doom Mode code above ---- */
function auraHook(name, origin){
  if (name === "unlock") { unlockAudio(); chargeSound(); refillPool(); startMusic(false); }
  else if (name === "doomOn") { thunder(true); setTimeout(doomTitle, 1100); gain(666, origin && origin.x, origin && origin.y, "doomOn"); }
  else if (name === "doomOff") { toast("Back to light"); stopMusic(); }
}

/* ---- scroll progress ---- */
function onScroll(){
  const max = document.documentElement.scrollHeight - innerHeight;
  barEl.style.transform = "scaleX(" + (max > 0 ? Math.min(scrollY / max, 1) : 0) + ")";
}
addEventListener("scroll", onScroll, { passive: true }); onScroll();

/* ---- aura sources ---- */
$$(".card, .browser, .proj, .chip, .btn").forEach((el, k) => {
  el.addEventListener("pointerenter", e => gain(5, e.clientX, e.clientY, "hover" + k), { passive: true });
});
const avatarEl = $("#avatar");
if (avatarEl) {
  let combo = 0, lastClick = 0;
  avatarEl.addEventListener("click", e => {
    unlockAudio();
    const now = performance.now(); combo = now - lastClick < 900 ? combo + 1 : 1; lastClick = now;
    if (!reduceMotion) avatarEl.animate([{ scale: 1 }, { scale: 1.09 }, { scale: 1 }], { duration: 260, easing: "ease-out" });
    gain(10 * Math.min(combo, 10), e.clientX, e.clientY);
    if (combo === 5) toast("Combo x5. Keep going.");
    if (combo === 10) { toast("MAX COMBO"); gain(300, e.clientX, e.clientY - 40); if (!reduceMotion) { lightning(); shake(); } combo = 0; }
  });
}
const yesB = $("#yesBtn"); if (yesB) yesB.addEventListener("click", e => gain(500, e.clientX, e.clientY, "yes"));

/* ---- easter eggs: type "doom", or the Konami code ---- */
const KONAMI = ["ArrowUp","ArrowUp","ArrowDown","ArrowDown","ArrowLeft","ArrowRight","ArrowLeft","ArrowRight","b","a"];
let kBuf = [], tBuf = "";
function stormNow(){ thunder(true); if (reduceMotion) { toast("Storm summoned"); return; } for (let i = 0; i < 2; i++) setTimeout(lightning, i * 700); shake(); }
addEventListener("keydown", e => {
  const tag = (e.target.tagName || "").toLowerCase();
  if (tag === "input" || tag === "textarea" || tag === "select" || e.target.isContentEditable) return;
  const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  kBuf.push(key); kBuf = kBuf.slice(-KONAMI.length);
  if (kBuf.join() === KONAMI.join()) {
    kBuf = []; unlockAudio();
    if (!body.classList.contains("doom") && !casting) setDoom(true, true, null);
    else { stormNow(); }
    toast("Secret unlocked: ULTRA AURA"); gain(9999, innerWidth / 2, innerHeight / 3, "konami");
  }
  /* type "doom" then press Enter: turns Doom Mode on, and off again the same way */
  if (e.key.length === 1) tBuf = (tBuf + key).slice(-4);
  else if (e.key === "Backspace") tBuf = tBuf.slice(0, -1);
  else if (e.key === "Enter") {
    if (tBuf === "doom") { unlockAudio(); if (!casting) setDoom(!body.classList.contains("doom"), true, null); }
    tBuf = "";
  }
});

/* the thought cloud on the profile: click / tap it to do the same (handy on phones) */
const thoughtEl = $("#thought");
if (thoughtEl && IS_MOBILE) thoughtEl.setAttribute("aria-label", "Secret: turn on Doom Mode");
if (thoughtEl) {
  const fire = () => { unlockAudio(); if (!casting) setDoom(!body.classList.contains("doom"), true, null); };
  thoughtEl.addEventListener("click", e => { e.stopPropagation(); fire(); });
  thoughtEl.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); fire(); } });

  /* The cloud pops up every 3 seconds. Before Doom Mode it shows the hint. In Doom Mode it
     speaks Doom-style lines, and every 4th line also says how to go back to normal. */
  const textEl = $("#thoughtText");
  const HINT = IS_MOBILE ? "Turn on Doom Mode for magic!" : "Type \u201cdoom\u201d and enter!";
  const DOOM_LINES = ["I am Doom.", "Doom is not amused.", "Bow before Doom.", "Doom will not be denied.", "Latveria answers to Doom.", "Doom has foreseen this.", "Doom does not ask twice.", "Kneel before Doom."];
  const BACK_LINES = IS_MOBILE
    ? ["Doom is not amused. Turn off Doom Mode to return to normal.", "Bow before Doom, or turn off Doom Mode to go back to normal.", "Doom grows tired. Turn off Doom Mode to return to normal."]
    : ["Doom is not amused. Type \u201cdoom\u201d and enter to return to normal.", "Bow before Doom, or type \u201cdoom\u201d and enter to go back to normal.", "Doom grows tired. Type \u201cdoom\u201d and enter again to return to normal."];
  let n = 0, lastQ = -1, lastB = -1;
  const pick = (arr, last) => { let i; do { i = Math.floor(Math.random() * arr.length); } while (i === last && arr.length > 1); return i; };
  function setText(){
    if (!textEl) return;
    let msg, long = false;
    if (!body.classList.contains("doom")) msg = HINT;
    else if (++n % 4 === 0) { lastB = pick(BACK_LINES, lastB); msg = BACK_LINES[lastB]; long = true; }
    else { lastQ = pick(DOOM_LINES, lastQ); msg = DOOM_LINES[lastQ]; }
    textEl.textContent = msg; textEl.classList.toggle("long", long);
  }
  thoughtEl.addEventListener("animationiteration", setText);          // new line each time it pops up
  let wasDoom = body.classList.contains("doom");
  setText();
  new MutationObserver(() => {                                         // mode just changed: restart with a fresh pop
    const isDoom = body.classList.contains("doom"); if (isDoom === wasDoom) return; wasDoom = isDoom;
    n = 0; setText();
    thoughtEl.style.animation = "none"; void thoughtEl.offsetWidth; thoughtEl.style.animation = "";
  }).observe(body, { attributes: true, attributeFilter: ["class"] });
}

/* =========================================================
   DOOM MUSIC (a different song on each page, only while Doom Mode is on)
   ========================================================= */
/* One song per page. Put the files in a folder named "audio" next to your html files. */
const MUSIC_BY_PAGE = {
  index:    "audio/doom.mp3",         // home page (add your own file, or change the name)
  projects: "audio/revenge.mp3",      // View My Projects
  contact:  "audio/lonown.mp3",       // Contact
  about:    "audio/mvsterious.mp3",   // About Me
  feedback: "audio/empire.mp3"        // Feedback
};
const MUSIC_SRC = MUSIC_BY_PAGE[document.body.dataset.page], MUSIC_VOL = 0.5, MUSIC_ON = !!MUSIC_SRC;
const music = MUSIC_ON ? new Audio(MUSIC_SRC) : null;
if (music) { music.loop = true; music.preload = "auto"; music.volume = 0; }
let musicWanted = false, fadeT;
function fadeMusic(to, ms, done){
  clearInterval(fadeT);
  const from = music.volume, t0 = performance.now();
  fadeT = setInterval(() => {
    const p = Math.min((performance.now() - t0) / ms, 1);
    music.volume = from + (to - from) * p;
    if (p >= 1) { clearInterval(fadeT); if (done) done(); }
  }, 50);
}
function startMusic(){
  if (!music) return;
  musicWanted = true; music.muted = !soundOn;
  const go = () => fadeMusic(MUSIC_VOL, 2500);
  const p = music.play();
  if (p && p.then) p.then(go).catch(() => {
    // The browser wants a click or key press first (for example after a page reload). Start on the next one.
    let done = false;
    const kick = () => { if (done) return; done = true; if (musicWanted) music.play().then(go).catch(() => {}); };
    ["pointerdown", "keydown", "touchstart"].forEach(ev => addEventListener(ev, kick, { once: true }));
  });
}
function stopMusic(){
  if (!music) return;
  musicWanted = false;
  fadeMusic(0, 800, () => { if (!musicWanted) { music.pause(); music.currentTime = 0; } });
}
if (music) {
  sndBtn.addEventListener("click", () => { music.muted = !soundOn; });   // the speaker button also mutes the music
  if (safe.get("doom") === "1") startMusic();                            // Doom Mode already on when the page loads
}
