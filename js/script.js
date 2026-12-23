const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const make = (tag, cls, html) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (tag === "button") e.type = "button";
  e.innerHTML = html || "";
  return e;
};
const paras = list => list.map(t => `<p>${t}</p>`).join("");

/* ---------- jendela cerita ---------- */
const dlg = $("#dlg");
function openStory(title, html) {
  $("#dtitle").textContent = title;
  $("#dbody").innerHTML = html;
  dlg.showModal();
  dlg.scrollTop = 0;
}
$("#close").onclick = () => dlg.close();
dlg.onclick = e => { if (e.target === dlg) dlg.close(); };

/* ---------- isi halaman ---------- */
if ($("#letters")) aboutSections.forEach(a => {
  const b = make("button", "letter reveal", `<b>${a.title}</b><small>${a.category}</small>`);
  b.onclick = () => openStory(a.title, paras(a.paragraphs) + `<p><i>“${a.quote}”</i></p>`);
  $("#letters").append(b);
});

if ($("#stops")) journeySections.forEach(j => {
  const s = make("div", "stop", `<div class="card reveal"><span>${j.period}</span><h3>${j.title}</h3><p>${j.subtitle}</p><button type="button" class="more">Baca ceritanya</button></div>`);
  s.querySelector("button").onclick = () => openStory(j.title, paras(j.paragraphs));
  $("#stops").append(s);
});

if ($("#flips")) experiences.forEach(x => {
  const b = make("button", "flip", `<span>${x.title}</span><span>${x.paragraphs[0]}</span>`);
  b.onclick = () => b.classList.toggle("on");
  $("#flips").append(b);
});

if ($("#lanterns")) organizationSections.forEach(o => {
  const b = make("button", "lantern", `<i class="lamp"></i><b>${o.name}</b>${o.position}`);
  b.onclick = () => {
    b.classList.add("on");
    openStory(`${o.name}: ${o.position}`, paras(o.paragraphs) + `<ul>${o.lessons.map(l => `<li>${l}</li>`).join("")}</ul>`);
  };
  $("#lanterns").append(b);
});

const colors = ["#e98aa9", "#b9a6e0", "#ff9f80", "#7fbcd2", "#d97ab5"];
if ($("#flowers")) skills.forEach(([name, status, used], i) => {
  const petals = [0, 60, 120, 180, 240, 300].map(d => `<i style="transform:rotate(${d}deg)"></i>`).join("");
  $(used ? "#flowers" : "#buds").append(make("div", used ? "flower reveal" : "flower bud reveal",
    `<div class="plant"><div class="stem"></div><div class="bloom" style="--c:${colors[i % 5]}">${petals}</div></div><b>${name}</b><small>${status}</small>`));
});

if ($("#line")) photos.forEach(p => {
  const d = make("div", "polaroid", `<div class="photo">${p.src ? `<img src="${p.src}" alt="${p.judul}">` : "✿"}</div>${p.judul}`);
  d.tabIndex = 0;
  if (p.src) d.onclick = () => openStory(p.judul, `<img src="${p.src}" alt="${p.judul}" style="width:100%">`);
  $("#line").append(d);
});

/* ---------- halaman prestasi: piagam berputar ---------- */
if ($("#stage")) {
  const root = document.body.dataset.root;
  const face = i => `<span class="paper"><em>✦</em>Piagam<small>foto ${i + 1}.jpg</small><img src="${root}assets/images/sertifikat/${i + 1}.jpg" alt="" onerror="this.remove()"></span>`;
  const detail = i => {
    const a = achievements[i];
    openStory(a.title, face(i) + `<p><b>${a.group}</b></p><p>${a.description}</p>`);
  };
  let list = achievements.map((_, i) => i), at = 0;
  const cards = achievements.map((a, i) => {
    const b = make("button", "cert", face(i) + `<b>${a.title}</b>`);
    b.onclick = () => {
      const k = list.indexOf(i);
      if (k === at) detail(i); else { at = k; turn(); }
    };
    $("#stage").append(b);
    const row = make("button", "award reveal", `<span>${i + 1}</span><b>${a.title}</b><small>${a.group}</small>`);
    row.dataset.g = a.group;
    row.onclick = () => detail(i);
    $("#awards").append(row);
    return b;
  });
  function turn() {
    cards.forEach((c, i) => {
      const k = list.indexOf(i), d = k - at, near = k >= 0 && Math.abs(d) <= 2;
      c.style.visibility = near ? "visible" : "hidden";
      c.style.opacity = near ? 1 - Math.abs(d) * .3 : 0;
      c.style.zIndex = 5 - Math.abs(d);
      c.style.transform = `translateX(${d * 62}%) scale(${1 - Math.abs(d) * .18}) rotateY(${d * -28}deg)`;
      c.tabIndex = d === 0 ? 0 : -1;
    });
    $("#count").textContent = `${at + 1} / ${list.length}`;
  }
  const move = n => { at = (at + n + list.length) % list.length; turn(); };
  $("#prev").onclick = () => move(-1);
  $("#next").onclick = () => move(1);
  let x0 = null;
  $("#stage").addEventListener("pointerdown", e => x0 = e.clientX);
  $("#stage").addEventListener("pointerup", e => {
    if (x0 !== null && Math.abs(e.clientX - x0) > 40) move(e.clientX < x0 ? 1 : -1);
    x0 = null;
  });
  $$("[data-f]").forEach(btn => btn.onclick = () => {
    const f = btn.dataset.f;
    $$("[data-f]").forEach(x => x.classList.toggle("on", x === btn));
    list = achievements.map((_, i) => i).filter(i => f === "all" || achievements[i].group === f);
    $$(".award").forEach(r => r.hidden = f !== "all" && r.dataset.g !== f);
    at = 0;
    turn();
  });
  turn();
}

/* ---------- pembuka & judul ---------- */
let n = 0;
$$(".split").forEach(el => {
  el.innerHTML = [...el.textContent].map(c => `<i style="transition-delay:${n++ * 60}ms">${c}</i>`).join("");
});
function start() {
  if (document.body.classList.contains("ready")) return;
  $("#intro")?.classList.add("done");
  document.body.classList.add("ready");
}
if ($("#intro button")) $("#intro button").onclick = start;
setTimeout(start, calm || !$("#intro") ? 50 : 2900);

const words = ["Bertumbuh.", "Belajar.", "Terus berkarya."];
let w = 0, c = 0, back = false;
(function type() {
  if (!$("#type")) return;
  $("#type").textContent = words[w].slice(0, c);
  if (calm) { $("#type").textContent = words.join(" "); return; }
  let wait = back ? 45 : 95;
  if (!back && c === words[w].length) { back = true; wait = 1400; }
  else if (back && c === 0) { back = false; w = (w + 1) % words.length; }
  else c += back ? -1 : 1;
  setTimeout(type, wait);
})();

/* ---------- muncul saat digulir ---------- */
const seen = new IntersectionObserver(list => list.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); }
}), { threshold: .15 });
$$(".reveal").forEach(e => seen.observe(e));

/* ---------- jalan cahaya ---------- */
const lit = $("#roadlit"), road = $("#road"), walker = $("#walker");
let length = 0;
function drawRoad() {
  if (!road) return;
  const W = road.offsetWidth, H = road.offsetHeight, small = innerWidth <= 860;
  const step = H / journeySections.length;
  const at = i => small ? W * (i % 2 ? .1 : .02) : W * (i % 2 ? .46 : .54);
  let d = `M ${at(0)} 0`;
  journeySections.forEach((_, i) => {
    d += ` C ${at(i)} ${i * step + step / 2}, ${at(i + 1)} ${i * step + step / 2}, ${at(i + 1)} ${(i + 1) * step}`;
  });
  $("#roadbg").setAttribute("d", d);
  lit.setAttribute("d", d);
  length = lit.getTotalLength();
  lit.style.strokeDasharray = length;
  onScroll();
}

/* ---------- gulir: matahari & jalan ---------- */
function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  $("#daysun").style.left = (max ? scrollY / max * 100 : 0) + "%";
  if (!road || !length) return;
  const r = road.getBoundingClientRect();
  const p = Math.min(1, Math.max(0, (innerHeight * .6 - r.top) / r.height));
  lit.style.strokeDashoffset = length * (1 - p);
  const pt = lit.getPointAtLength(length * p);
  walker.setAttribute("cx", pt.x);
  walker.setAttribute("cy", pt.y);
}
addEventListener("scroll", onScroll, { passive: true });
if (road) new ResizeObserver(drawRoad).observe(road);
onScroll();

/* ---------- menu HP ---------- */
$("#menu").onclick = () => $("#menu").setAttribute("aria-expanded", $("#nav").classList.toggle("open"));
$$("#nav a").forEach(a => a.onclick = () => $("#nav").classList.remove("open"));

/* ---------- percikan cahaya ---------- */
const cv = $("#fx"), ctx = cv.getContext("2d");
let bits = [];
function size() { cv.width = innerWidth; cv.height = innerHeight; }
size();
addEventListener("resize", size);
function burst(x, y, count, power = 5) {
  if (calm) return;
  for (let i = 0; i < count; i++) bits.push({
    x, y, vx: (Math.random() - .5) * power, vy: (Math.random() - .5) * power,
    life: 1, r: 2 + Math.random() * 4, color: ["#ffd77a", "#ff9fbd", "#c9b6ff"][i % 3]
  });
}
addEventListener("pointermove", e => {
  $("#glow").style.left = e.clientX + "px";
  $("#glow").style.top = e.clientY + "px";
  if (Math.random() < .35) burst(e.clientX, e.clientY, 1, 1.5);
  const box = $("#window");
  if (box && !calm && scrollY < innerHeight) box.style.transform =
    `perspective(900px) rotateY(${(e.clientX / innerWidth - .5) * 14}deg) rotateX(${(.5 - e.clientY / innerHeight) * 10}deg)`;
});
addEventListener("pointerdown", e => burst(e.clientX, e.clientY, 18));
(function draw() {
  ctx.clearRect(0, 0, cv.width, cv.height);
  bits = bits.filter(b => b.life > 0);
  bits.forEach(b => {
    b.x += b.vx; b.y += b.vy; b.vy += .03; b.life -= .018;
    ctx.globalAlpha = Math.max(0, b.life);
    ctx.fillStyle = b.color;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const R = i % 2 ? b.r * .35 : b.r * 1.4, t = i * Math.PI / 4;
      ctx.lineTo(b.x + Math.cos(t) * R, b.y + Math.sin(t) * R);
    }
    ctx.fill();
  });
  requestAnimationFrame(draw);
})();

if ($("#window")) $("#window").onclick = () => $("#window").classList.toggle("up");
if ($("#release")) $("#release").onclick = () => {
  for (let i = 0; i < 9; i++) {
    const l = make("span", "sky-lantern");
    l.style.left = 8 + Math.random() * 84 + "%";
    l.style.animationDelay = i * .25 + "s";
    l.style.setProperty("--x", (Math.random() - .5) * 200 + "px");
    $("#penutup").append(l);
    setTimeout(() => l.remove(), 10000);
  }
};
/* Matahari geser: ganti warna langit beranda */
(() => {
  const hero = document.querySelector(".hero"), text = document.querySelector(".hero-text");
  if (!hero || !text) return;
  const skies = [
    ["Selamat pagi ☀️", "#2b1c47,#6d3b6e 45%,#d97a98 75%,#ffc2a1 90%"],
    ["Selamat siang 🌤️", "#1f4e7a,#2f6f9f 45%,#5b93b8 75%,#bfe0ee 90%"],
    ["Selamat sore 🌇", "#3d1f47,#8a3b5e 45%,#c9605a 75%,#f3a63b 90%"],
    ["Selamat malam 🌙", "#0b0720,#150d2b 45%,#2b1c47 75%,#6d4a86 90%"]
  ];
  const box = document.createElement("label");
  box.style.cssText = "display:block;margin-top:26px;max-width:320px;text-align:left";
  box.innerHTML = '<span aria-live="polite"></span><input type="range" min="0" max="3" step="1" aria-label="Geser waktu" style="display:block;width:100%;accent-color:#ffd77a;cursor:pointer"><small>Geser mataharinya</small>';
  text.append(box);
  const slider = box.querySelector("input"), hello = box.querySelector("span");
  const paint = () => {
    const [say, colors] = skies[slider.value];
    hello.textContent = say;
    hero.style.background = `linear-gradient(${colors},var(--cream))`;
  };
  const h = new Date().getHours();
  slider.value = h >= 4 && h < 11 ? 0 : h >= 11 && h < 15 ? 1 : h >= 15 && h < 18 ? 2 : 3;
  slider.oninput = paint;
  paint();
})();
