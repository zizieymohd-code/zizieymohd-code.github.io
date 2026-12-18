/* Muhammad Azizi — e-Portfolio interactions (vanilla JS) */
(() => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  const yr = $("#year"); if (yr) yr.textContent = new Date().getFullYear();

  /* Hero words */
  $$(".hero h1 .w").forEach((w, i) => { w.style.transitionDelay = `${120 + i * 70}ms`; });
  requestAnimationFrame(() => setTimeout(() => $(".hero")?.classList.add("in"), 60));

  /* Reveal */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target, sib = $$(":scope > .rv", el.parentElement);
    el.style.transitionDelay = `${Math.min(Math.max(sib.indexOf(el), 0), 6) * 70}ms`;
    el.classList.add("in"); io.unobserve(el);
  }), { threshold: 0.1, rootMargin: "0px 0px -40px 0px" });
  $$(".rv").forEach(el => io.observe(el));

  /* Card spotlight follows the mouse */
  document.addEventListener("pointermove", e => {
    const c = e.target.closest?.(".card"); if (!c) return;
    const r = c.getBoundingClientRect();
    c.style.setProperty("--mx", `${e.clientX - r.left}px`);
    c.style.setProperty("--my", `${e.clientY - r.top}px`);
  }, { passive: true });

  /* Count-up */
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target, to = +el.dataset.to; cio.unobserve(el);
    if (reduce) { el.textContent = to; return; }
    const t0 = performance.now();
    const step = t => { const k = Math.min((t - t0) / 1300, 1); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 4))); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }), { threshold: 0.6 });
  $$(".count").forEach(el => cio.observe(el));

  /* Uptime ticker in the rack */
  const up = $("#uptime");
  if (up) { let s = 183 * 86400 + 7 * 3600; const fmt = () => { const d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; up.textContent = `${d}d ${String(h).padStart(2,"0")}:${String(m).padStart(2,"0")}:${String(x).padStart(2,"0")}`; }; fmt(); if (!reduce) setInterval(() => { s++; fmt(); }, 1000); }

  /* Career tabs */
  $$(".ctabs button").forEach(b => b.addEventListener("click", () => {
    $$(".ctabs button").forEach(x => x.classList.toggle("on", x === b));
    $$(".cpanel").forEach(p => p.classList.toggle("on", p.id === b.dataset.p));
  }));

  /* Radar chart */
  const svg = $("#radar");
  if (svg) {
    const data = JSON.parse(svg.dataset.skills);
    const cx = 210, cy = 200, R = 140, n = data.length, NS = "http://www.w3.org/2000/svg";
    const pt = (i, v) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return [cx + Math.cos(a) * R * v, cy + Math.sin(a) * R * v]; };
    const mk = (tag, attrs) => { const el = document.createElementNS(NS, tag); for (const k in attrs) el.setAttribute(k, attrs[k]); svg.appendChild(el); return el; };
    [0.25, 0.5, 0.75, 1].forEach(l => mk("polygon", { class: "grid-l", points: data.map((_, i) => pt(i, l).join(",")).join(" ") }));
    data.forEach((d, i) => {
      const [x, y] = pt(i, 1); mk("line", { class: "axis", x1: cx, y1: cy, x2: x, y2: y });
      const [tx, ty] = pt(i, 1.17);
      const t = mk("text", { x: tx, y: ty, "text-anchor": Math.abs(tx - cx) < 8 ? "middle" : tx > cx ? "start" : "end", "dominant-baseline": "middle" });
      t.textContent = d[0];
    });
    mk("polygon", { class: "need", points: data.map((d, i) => pt(i, d[2]).join(",")).join(" ") });
    const have = mk("polygon", { class: "have", points: data.map((d, i) => pt(i, d[1]).join(",")).join(" ") });
    have.style.transformOrigin = `${cx}px ${cy}px`;
    const rio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { svg.classList.add("in"); rio.disconnect(); } }), { threshold: 0.3 });
    rio.observe(svg);
  }

  /* Active tab in top nav */
  const links = $$(".tabs a");
  const sio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    links.forEach(l => {
      const on = l.getAttribute("href") === `#${e.target.id}`;
      l.classList.toggle("active", on);
      if (on) { const bar = l.parentElement; bar.scrollTo({ left: l.offsetLeft - bar.clientWidth / 2 + l.clientWidth / 2, behavior: reduce ? "auto" : "smooth" }); }
    });
  }), { rootMargin: "-45% 0px -50% 0px" });
  $$("section[id]").forEach(s => sio.observe(s));
})();
