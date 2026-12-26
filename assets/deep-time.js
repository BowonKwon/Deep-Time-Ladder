/* Deep time ladder: figure renderer. No library; draws SVG from window.DT (data.js, built by src/build_site.py).
   Times are years before 2026 throughout (larger = older). A page holds any number of <div class="fig" data-fig="id">;
   the id is looked up in DT.figs. Titles, explanations and tables are static HTML from the generator. */
(function () {
  "use strict";
  const DT = window.DT, NS = "http://www.w3.org/2000/svg", NOW = 2026;
  const KO = document.documentElement.lang !== "en", LI = KO ? 0 : 1;
  const S = KO ? {
    now: "현재", unchecked: "확인 전", hyp: "근거", alt: "다른 견해", src: "출처", other: "다른 표기",
    older: "← 오래전", axYears: "몇 년 전(2026년에서 거꾸로 센 햇수)", axCe: "서력 연도", axLog: "몇 년 전(2026년 기준, 로그 눈금: 한 칸이 10배)",
    rt: "범위 통과 속", sib: "구간 안 표본 속", cr: "피복도 0.8에서 추정한 속", occ: "산출 기록", stage: "",
    yRaw: "센 속의 수 (위로 갈수록 많음)", yCr: "표본 피복도 0.8에서 추정한 속의 수 (위로 갈수록 많음)", yT: "지구 평균 기온 °C (위로 갈수록 따뜻함)",
    yCo2: "이산화탄소 ppm (위로 갈수록 짙음, 로그 눈금)", yPop: "세계 인구, 억 명 (위로 갈수록 많음)", yPopM: "세계 인구, 억 명 (위로 갈수록 많음)",
    early: "지구가 생기기 전", site: "이 사이트 계산", keys: " 화살표 키로 옮긴다.",
    chapters: ["우주", "태양계·지구", "미생물", "동물", "포유류", "사람", "농경", "근대"],
    ladder: ["우주", "지구", "동물의 시대", "포유류의 시대", "제4기", "홀로세"],
    lastPct: p => `앞 단의 마지막 ${p}%`, from: y => `${y} 전부터 지금까지`,
    ext: { ext_ordovician: "오르도비스기 말", ext_devonian: "데본기 후기", ext_permian: "페름기 말", ext_triassic: "트라이아스기 말", ext_cretaceous: "백악기 말" },
    proxy: { boron: "붕소 동위원소", phytoplankton: "식물플랑크톤", paleosol: "옛 토양", leaf: "화석 잎의 기공·성분", liverwort: "우산이끼류" },
  } : {
    now: "now", unchecked: "unchecked", hyp: "Basis", alt: "another view", src: "Source", other: "",
    older: "← older", axYears: "years before 2026", axCe: "calendar year", axLog: "years before 2026, log scale (each step ×10)",
    rt: "Range-through genera", sib: "Sampled-in-bin genera", cr: "Genera estimated at coverage 0.8", occ: "Fossil records", stage: "",
    yRaw: "Number of genera counted (higher = more)", yCr: "Number of genera estimated at coverage 0.8 (higher = more)", yT: "Global mean temperature, °C (higher = warmer)",
    yCo2: "Carbon dioxide, ppm (higher = more; log scale)", yPop: "World population, billions (higher = more)", yPopM: "World population, millions (higher = more)",
    early: "Before Earth formed", site: "computed by this site", keys: " Use the arrow keys to move.",
    chapters: ["Cosmos", "Solar System", "Microbes", "Animals", "Mammals", "Humans", "Farming", "Modern"],
    ladder: ["Universe", "Earth", "Age of animals", "Age of mammals", "Quaternary", "Holocene"],
    lastPct: p => `the last ${p}% of the rung above`, from: y => `${y} ago to now`,
    ext: { ext_ordovician: "End-Ordovician", ext_devonian: "Late Devonian", ext_permian: "End-Permian", ext_triassic: "End-Triassic", ext_cretaceous: "End-Cretaceous" },
    proxy: { boron: "boron isotopes", phytoplankton: "phytoplankton", paleosol: "ancient soil", leaf: "stomata and chemistry of fossil leaves", liverwort: "liverworts" },
  };
  const nf = (x, d) => Number(x).toLocaleString("en-US", { maximumFractionDigits: d || 0 });
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const name = e => KO ? e.ko : e.en, hyp = e => e.hyp ? (KO ? e.hko : e.hyp) : "";

  // ── measuring and SVG helpers ───────────────
  const cx2d = document.createElement("canvas").getContext("2d"), FONT = getComputedStyle(document.body).fontFamily;
  const tw = (s, fs, w) => { cx2d.font = `${w || 400} ${fs}px ${FONT}`; return cx2d.measureText(s).width * 1.03; }; // canvas runs 1-2% narrower than SVG text
  function wrap(s, fs, max) {
    const out = []; let cur = "";
    for (const w of s.split(" ")) { const t = cur ? cur + " " + w : w; if (cur && tw(t, fs) > max) { out.push(cur); cur = w; } else cur = t; }
    return out.concat(cur);
  }
  function el(tag, attrs, parent, text) {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs || {}) if (attrs[k] != null) n.setAttribute(k, attrs[k]);
    if (text != null) n.textContent = text;
    if (parent) parent.appendChild(n);
    return n;
  }
  function lum(hex) {
    const v = parseInt(hex.slice(1), 16), f = c => c <= .03928 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4);
    return .2126 * f((v >> 16) / 255) + .7152 * f((v >> 8 & 255) / 255) + .0722 * f((v & 255) / 255);
  }
  const inkOn = hex => lum(hex) > 0.17 ? "#0d0f12" : "#ffffff";
  function linAxis(t0, t1, p0, p1) { const f = t => p0 + (t0 - t) / (t0 - t1) * (p1 - p0); return Object.assign(f, { t0, t1, p0, p1 }); }
  function logAxis(t0, t1, p0, p1) { const a = Math.log10(t0), b = Math.log10(t1), f = t => p0 + (a - Math.log10(Math.max(t, t1))) / (a - b) * (p1 - p0); return Object.assign(f, { t0, t1, p0, p1 }); }
  function niceTicks(lo, hi, n) {
    const span = hi - lo, raw = span / n, p = Math.pow(10, Math.floor(Math.log10(raw)));
    const step = [1, 2, 5, 10].map(m => m * p).find(s => s >= raw), out = [];
    for (let t = Math.ceil(lo / step) * step; t <= hi + 1e-9 * span; t += step) out.push(+t.toPrecision(12));
    return out;
  }
  function tick(t) {
    if (t === 0) return S.now;
    if (KO) return t >= 1e8 ? `${nf(t / 1e8, 2)}억` : t >= 1e4 ? `${nf(t / 1e4, 2)}만` : nf(t);
    return t >= 1e9 ? `${nf(t / 1e9, 3)} Ga` : t >= 1e6 ? `${nf(t / 1e6, 2)} Ma` : t >= 1e4 ? `${nf(t / 1e3, 2)} ka` : nf(t);
  }
  function done(svg, W, h) { svg.setAttribute("viewBox", `0 0 ${W} ${h}`); svg.setAttribute("width", W); svg.setAttribute("height", h); }

  // ── tooltip and keyboard ────────────────────
  const tip = document.createElement("div"); tip.className = "tip"; tip.setAttribute("role", "status"); document.body.appendChild(tip);
  function showTip(h, x, y) {
    tip.innerHTML = h; tip.style.display = "block";
    const r = tip.getBoundingClientRect(); let L = x + 14, T = y + 14;
    if (L + r.width > innerWidth - 6) L = Math.max(6, x - r.width - 14);
    if (T + r.height > innerHeight - 6) T = Math.max(6, y - r.height - 14);
    tip.style.left = L + "px"; tip.style.top = T + "px";
  }
  const hideTip = () => { tip.style.display = "none"; };
  addEventListener("keydown", ev => { if (ev.key === "Escape") hideTip(); });
  addEventListener("scroll", () => { if (!document.activeElement || !document.activeElement.closest("svg")) hideTip(); }, { passive: true });
  // one tab stop per group; arrows, Home and End move inside it
  function rove(items) {
    items.forEach(([n, fn], i) => {
      n.setAttribute("tabindex", i ? "-1" : "0"); n.setAttribute("role", "img");
      n.addEventListener("pointermove", ev => showTip(fn(), ev.clientX, ev.clientY));
      n.addEventListener("pointerleave", hideTip);
      n.addEventListener("click", ev => showTip(fn(), ev.clientX, ev.clientY));
      n.addEventListener("focus", () => { const r = n.getBoundingClientRect(); showTip(fn(), r.left + Math.min(r.width / 2, 120), r.bottom); });
      n.addEventListener("blur", hideTip);
      n.addEventListener("keydown", ev => {
        const k = { ArrowLeft: i - 1, ArrowUp: i - 1, ArrowRight: i + 1, ArrowDown: i + 1, Home: 0, End: items.length - 1 }[ev.key];
        if (k == null) return;
        ev.preventDefault();
        const j = Math.max(0, Math.min(items.length - 1, k)); n.setAttribute("tabindex", "-1"); items[j][0].setAttribute("tabindex", "0"); items[j][0].focus();
      });
    });
  }
  const evHtml = e => `<b>${esc(name(e))}</b>` + (hyp(e) ? `<br><span class="m">${S.hyp}: ${esc(hyp(e))}</span>` : "") + `<br>${esc(e.raw[LI])}<br><span class="m">${esc(e.ago[LI])}</span>` +
    (e.cal ? `<br><span class="m">${esc(e.cal[LI])}</span>` : "") + `<br><span class="m">${S.src}: ${esc(e.src)}</span>` + (e.flag ? `<br><b>${esc(e.ft[LI])}</b>: ${esc(KO ? e.fko : e.fen)}` : "");
  const pm = (v, x) => v + (x != null ? ` ± ${x}` : "");
  const bandHtml = b => `<b>${esc(KO ? b.ko : b.en)}</b>${KO ? ` <span class="m">${esc(b.en)}</span>` : ""}<br>${pm(b.b, b.be)} ~ ${pm(b.t, b.te)} Ma` + (KO && b.ko_alt ? `<br><span class="m">${S.other}: ${esc(b.ko_alt)}</span>` : "");

  // ── shared parts ────────────────────────────
  function bands(svg, list, ax, y0, h, fs, items) {
    for (const b of list) {
      const bb = b.b * 1e6, tt = Math.max(b.t * 1e6, ax.t1);
      if (bb <= ax.t1 || tt >= ax.t0) continue;
      const pa = ax(Math.min(bb, ax.t0)), pb = ax(tt), w = pb - pa, lab = KO ? b.ko : b.en;
      const r = el("rect", { x: pa, y: y0, width: Math.max(w, 0.5), height: h, fill: b.c, stroke: "var(--card)", "stroke-width": 1, class: "band", "aria-label": `${lab}, ${b.b}–${b.t} Ma` }, svg);
      items.push([r, () => bandHtml(b)]);
      if (w >= tw(lab, fs) + 6) { const t = el("text", { x: (pa + pb) / 2, y: y0 + h / 2 + fs * 0.36, "text-anchor": "middle", "font-size": fs }, svg, lab); t.style.fill = inkOn(b.c); t.style.pointerEvents = "none"; }
    }
  }
  function bandRows(svg, ranks, ax, y) {
    const items = [];
    for (const rk of ranks) { bands(svg, DT.ics[rk], ax, y, 21, 11, items); y += 23; }
    if (items.length) rove(items);
    return y;
  }
  // ticks: [[t, label]]; a label that would touch the one before it is left out
  function axisX(svg, ax, y, ticks, title, W) {
    el("line", { x1: ax.p0, x2: ax.p1, y1: y, y2: y, class: "ax" }, svg);
    let right = -1e9;
    const pts = ticks.map(([t, l]) => ({ x: ax(t), l, w: tw(l, 11) })).sort((a, b) => a.x - b.x);
    const box = p => { const a = p.x + p.w / 2 > W ? "end" : p.x - p.w / 2 < 0 ? "start" : "middle"; return { a, l: a === "end" ? p.x - p.w : a === "start" ? p.x : p.x - p.w / 2 }; };
    const lastBox = pts.length ? box(pts[pts.length - 1]).l : 0;
    pts.forEach((p, i) => {
      const b = box(p), last = i === pts.length - 1;
      el("line", { x1: p.x, x2: p.x, y1: y, y2: y + 5, class: "ax" }, svg);
      if (b.l < right + 8 || (!last && b.l + p.w > lastBox - 8)) return;
      right = b.l + p.w;
      el("text", { x: p.x, y: y + 17, "font-size": 11, "text-anchor": b.a, class: "muted" }, svg, p.l);
    });
    y += 33;
    const full = `${S.older} · ${title}`;
    for (const ln of wrap(full, 11, W - 4)) { el("text", { x: 0, y, "font-size": 11, class: "muted" }, svg, ln); y += 15; }
    return y;
  }
  const timeTicks = (ax, n) => niceTicks(ax.t1, ax.t0, n).map(t => [t, tick(t)]);
  const ceTicks = (ax, n) => niceTicks(NOW - ax.t0, NOW - ax.t1, n).map(y => [NOW - y, String(y)]);
  const xTitle = ax => KO ? S.axYears : S.axYears + (ax.t0 >= 1e4 ? " (" + [[1e9, "Ga = billion"], [1e6, "Ma = million"], [1e3, "ka = thousand"]].filter(([v]) => ax.t0 >= v && ax.t0 / 40 < v * 1000 && niceTicks(ax.t1, ax.t0, 6).some(t => t >= v && (v === 1e9 || t < v * 1000))).map(x => x[1]).join(", ") + " years)" : "");
  function marker(g, e, x, y, open) {
    const cls = open ? "mkopen" : "mk";
    if (e.kind === "extinction") return el("path", { d: `M${x - 5.5},${y - 4.5} L${x + 5.5},${y - 4.5} L${x},${y + 5.5} Z`, class: cls }, g);
    if (e.kind === "boundary") return el("path", { d: `M${x},${y - 5.5} L${x + 5.5},${y} L${x},${y + 5.5} L${x - 5.5},${y} Z`, class: cls }, g);
    if (e.kind === "threshold") { el("circle", { cx: x, cy: y, r: 6, class: cls }, g); return el("circle", { cx: x, cy: y, r: 2.2, fill: open ? "var(--fg)" : "var(--card)" }, g); }
    return el("circle", { cx: x, cy: y, r: 4.5, class: cls }, g);
  }
  function groupsFor(rows) {
    const by = new Map();
    for (const e of rows) { if (!by.has(e.id)) by.set(e.id, []); by.get(e.id).push(e); }
    const gs = [...by.values()].map(g => g.sort((a, b) => (a.hyp === "") === (b.hyp === "") ? b.y - a.y : a.hyp === "" ? -1 : 1));
    return gs.sort((a, b) => Math.max(...b.map(e => e.y)) - Math.max(...a.map(e => e.y)));
  }
  function rangeRows(svg, rows, ax, y, W, cal) {
    const fs = 12, items = [];
    for (const grp of groupsFor(rows)) {
      const yg = y;
      for (const e of grp) {
        const lab = name(e) + (cal && e.cal ? ` · ${e.cal[LI]}` : "") + (e.hyp ? ` (${S.alt})` : "") + (e.flag === "pending" ? ` (${S.unchecked})` : "");
        const lines = wrap(lab, fs, W - 14), by = y + lines.length * 15 + 7, pend = e.flag === "pending";
        const hiC = e.hi > ax.t0, loC = e.lo < ax.t1, xa = ax(Math.min(e.hi, ax.t0)), xb = ax(Math.max(e.lo, ax.t1));
        if (xb - xa >= 2) {
          el("line", { x1: xa, x2: xb, y1: by, y2: by, class: "unc" + (pend ? " pending" : "") }, svg);
          if (!hiC) el("line", { x1: xa, x2: xa, y1: by - 4, y2: by + 4, class: "cap" }, svg);
          if (!loC) el("line", { x1: xb, x2: xb, y1: by - 4, y2: by + 4, class: "cap" }, svg);
        } else if (!e.cg) el("line", { x1: xa, x2: xa, y1: by - 5, y2: by + 5, class: "unc" }, svg);
        if (hiC) el("path", { d: `M${ax.p0 - 5},${by - 4} l-4,4 l4,4`, class: "more" }, svg);
        if (loC) el("path", { d: `M${ax.p1 + 5},${by - 4} l4,4 l-4,4`, class: "more" }, svg);
        if (e.cg) marker(svg, e, ax(Math.max(Math.min(e.y, ax.t0), ax.t1)), by, e.hyp !== "");
        lines.forEach((ln, i) => {
          const w = tw(ln, fs); let lx = Math.max(ax.p0, xa);
          if (lx + w > W - 3) lx = Math.max(10, W - 3 - w);
          el("text", { x: lx, y: y + 12 + i * 15, "font-size": fs, class: e.hyp ? "muted" : null }, svg, ln);
        });
        const h = lines.length * 15 + 15;
        const hit = el("rect", { x: 8, y, width: W - 9, height: h, class: "hit", "aria-label": `${name(e)}${hyp(e) ? " (" + hyp(e) + ")" : ""}: ${e.raw[LI]}${e.flag ? ", " + e.ft[LI] : ""}` }, svg);
        items.push([hit, () => evHtml(e)]);
        y += h;
      }
      if (grp.length > 1) el("line", { x1: 3, x2: 3, y1: yg + 4, y2: y - 4, class: "grp" }, svg);
      y += 5;
    }
    rove(items);
    return y;
  }
  // value panel with y grid, title above, and arrow-key/pointer cross-hair over data sorted old → young
  function plot(svg, ax, y, h, o) {
    for (const ln of wrap(o.title, 11.5, ax.p1)) { el("text", { x: 0, y: y + 12, "font-size": 11.5, "font-weight": 600 }, svg, ln); y += 15; }
    y += o.ext ? 24 : 9;
    const y0 = y, y1 = y + h, f = o.log ? Math.log10 : v => v, a = f(o.vmin), b = f(o.vmax), v2y = v => y1 - (f(Math.max(v, o.vmin)) - a) / (b - a) * h;
    for (const v of o.ticks) {
      el("line", { x1: ax.p0, x2: ax.p1, y1: v2y(v), y2: v2y(v), class: v === o.vmin ? "ax" : "grid" }, svg);
      el("text", { x: ax.p0 - 5, y: v2y(v) + 4, "font-size": 11, "text-anchor": "end", class: "muted" }, svg, nf(v));
    }
    if (o.ext) for (const e of DT.events.filter(e => e.kind === "extinction" && !e.hyp && e.y <= ax.t0 && e.y >= ax.t1)) {
      const x = ax(e.y); el("line", { x1: x, x2: x, y1: y0, y2: y1, class: "xline" }, svg); marker(svg, e, x, y0 - 5, false);
      if (ax.p1 > 640 && o.extNames) { const t = S.ext[e.id], w = tw(t, 11); el("text", { x: Math.min(x, ax.p1 - w / 2), y: y0 - 14, "font-size": 11, "text-anchor": "middle", class: "muted" }, svg, t); }
    }
    o.draw(v2y);
    const cross = el("line", { class: "cross", visibility: "hidden", y1: y0, y2: y1 }, svg), data = o.data;
    const hit = el("rect", { x: ax.p0, y: y0, width: ax.p1 - ax.p0, height: h, class: "hit", tabindex: 0, role: "img", "aria-label": o.title + "." + S.keys }, svg);
    let idx = data.length - 1;
    const at = (i, cx, cy) => { idx = Math.max(0, Math.min(data.length - 1, i)); const x = ax(data[idx].t); cross.setAttribute("x1", x); cross.setAttribute("x2", x); cross.setAttribute("visibility", "visible"); const r = hit.getBoundingClientRect(); showTip(o.tip(data[idx]), cx == null ? r.left + (x - ax.p0) / (ax.p1 - ax.p0) * r.width : cx, cy == null ? r.top + 10 : cy); };
    const off = () => { cross.setAttribute("visibility", "hidden"); hideTip(); };
    const near = ev => { const r = hit.getBoundingClientRect(), lx = ax.p0 + (ev.clientX - r.left) / r.width * (ax.p1 - ax.p0), ly = y0 + (ev.clientY - r.top) / r.height * h; let k = 0, bd = 1e18; data.forEach((d, i) => { const q = (ax(d.t) - lx) ** 2 + (o.y2d ? (v2y(d.v) - ly) ** 2 : 0); if (q < bd) { bd = q; k = i; } }); return k; };
    hit.addEventListener("pointermove", ev => at(near(ev), ev.clientX, ev.clientY));
    hit.addEventListener("click", ev => at(near(ev), ev.clientX, ev.clientY));
    hit.addEventListener("pointerleave", off); hit.addEventListener("blur", off); hit.addEventListener("focus", () => { if (hit.matches(":focus-visible")) at(idx); });
    hit.addEventListener("keydown", ev => { const k = { ArrowLeft: idx - 1, ArrowRight: idx + 1, Home: 0, End: data.length - 1 }[ev.key]; if (k == null) return; ev.preventDefault(); at(k); });
    return y1 + 12;
  }
  function line(svg, ax, v2y, data, get, cls) {
    let seg = []; const flush = () => { if (seg.length > 1) el("polyline", { points: seg.join(" "), class: cls }, svg); else if (seg.length) { const [x, y] = seg[0].split(","); el("circle", { cx: x, cy: y, r: 2, class: cls + " dot" }, svg); } seg = []; };
    for (const d of data) { const v = get(d); if (v == null) flush(); else seg.push(`${ax(d.t).toFixed(1)},${v2y(v).toFixed(1)}`); }
    flush();
  }

  // ── figure types ────────────────────────────
  const inFig = (e, f) => {
    if (e.ch !== f.ch || e.table_only) return false;
    const ref = Math.max(...DT.events.filter(x => x.id === e.id && !x.table_only).map(x => x.y));
    return !(f.min_central != null && ref < f.min_central) && !(f.max_central != null && ref >= f.max_central);
  };
  const within = (list, ma, ax) => list.map(d => Object.assign({ t: d[ma] * 1e6 }, d)).filter(d => d.t <= ax.t0 && d.t >= ax.t1).sort((a, b) => b.t - a.t);
  const TYPE = {
    events(svg, f, W, n) {
      const ax = linAxis(f.t0, f.t1, 46, W - 14); let y = 4;
      if (f.rows.length) y = bandRows(svg, f.rows, ax, y) + 6;
      y = rangeRows(svg, DT.events.filter(e => inFig(e, f)), ax, y, W);
      return axisX(svg, ax, y + 3, f.calendar ? ceTicks(ax, n) : timeTicks(ax, n), f.calendar ? S.axCe : xTitle(ax), W);
    },
    div(svg, f, W, n) {
      const ax = linAxis(f.t0, f.t1, 46, W - 14), data = within(DT.div, "mid", ax); let y = bandRows(svg, f.rows, ax, 4) + 6;
      const tipf = d => `<b>${esc(KO ? d.ko : d.name)}</b>${KO ? ` <span class="m">${esc(d.name)}</span>` : ""}<br>${d.max} ~ ${d.min} Ma<br>${S.rt} ${nf(d.rt)}<br>${S.sib} ${nf(d.sib)}<br>${S.cr} ${d.cr == null ? "—" : nf(d.cr, 1)}<br><span class="m">${S.occ} ${nf(d.occ)}</span>`;
      y = plot(svg, ax, y, W < 640 ? 150 : 190, { title: S.yRaw, vmin: 0, vmax: 4000, ticks: [0, 1000, 2000, 3000, 4000], ext: true, extNames: true, data, tip: tipf, draw: q => { line(svg, ax, q, data, d => d.sib, "s2"); line(svg, ax, q, data, d => d.rt, "s1"); } });
      y = plot(svg, ax, y + 6, W < 640 ? 100 : 120, { title: S.yCr, vmin: 0, vmax: 1500, ticks: [0, 500, 1000, 1500], ext: true, data, tip: tipf, draw: q => line(svg, ax, q, data, d => d.cr, "s3") });
      return axisX(svg, ax, y, timeTicks(ax, n), xTitle(ax), W);
    },
    gmst(svg, f, W, n) {
      const ax = linAxis(f.t0, f.t1, 46, W - 14), data = within(DT.gmst, "ma", ax).map(d => Object.assign(d, { v: d.c })); let y = bandRows(svg, f.rows, ax, 4) + 6;
      y = plot(svg, ax, y, W < 640 ? 150 : 180, { title: S.yT, vmin: 5, vmax: 35, ticks: [5, 15, 25, 35], data,
        tip: d => `<b>${nf(d.c, 1)} °C</b><br>${d.ma ? (KO ? `${tick(d.t)} 년 전` : `${d.ma} million years ago`) : S.now}` + (d.ma === 65 ? `<br><b>${S.unchecked}</b>` : "") + `<br><span class="m">Scotese 2021 · ${S.site}</span>`,
        draw: q => {
          line(svg, ax, q, data, d => d.ma === 65 ? null : d.c, "s1"); // the unchecked map is not joined to its neighbors
          for (const d of data) if (d.ma !== 65) el("circle", { cx: ax(d.t), cy: q(d.c), r: 2.3, class: "s1pt" }, svg);
          const o = data.find(d => d.ma === 65);
          if (o) { const x = ax(o.t), w = tw(S.unchecked, 11.5), left = x + w + 14 > ax.p1; el("circle", { cx: x, cy: q(o.c), r: 5, class: "ring" }, svg); el("text", { x: x + (left ? -9 : 9), y: q(o.c) + 4, "font-size": 11.5, "text-anchor": left ? "end" : "start" }, svg, S.unchecked); }
        } });
      return axisX(svg, ax, y, timeTicks(ax, n), xTitle(ax), W);
    },
    co2(svg, f, W, n) {
      const ax = linAxis(f.t0, f.t1, 46, W - 14), data = within(DT.co2, "ma", ax); let y = bandRows(svg, f.rows, ax, 4) + 6;
      y = plot(svg, ax, y, W < 640 ? 220 : 280, { title: S.yCo2, log: true, vmin: 10, vmax: 5000, ticks: [10, 50, 100, 200, 500, 1000, 2000, 5000], data, y2d: true,
        tip: d => `<b>${nf(d.v)} ppm</b> (${nf(d.lo)}–${nf(d.hi)})<br>${KO ? `${tick(d.t)} 년 전` : `${nf(d.ma, 3)} million years ago`}<br><span class="m">${S.proxy[d.p]}<br>${S.src}: ${esc(d.s)}</span>`,
        draw: q => { for (const d of data) { const x = ax(d.t).toFixed(1); el("line", { x1: x, x2: x, y1: q(d.lo).toFixed(1), y2: q(d.hi).toFixed(1), class: "err" }, svg); } for (const d of data) el("circle", { cx: ax(d.t).toFixed(1), cy: q(d.v).toFixed(1), r: 2.4, class: "copt" }, svg); } });
      return axisX(svg, ax, y, timeTicks(ax, n), xTitle(ax), W);
    },
    pop(svg, f, W, n) {
      // HYDE (dashed) and UN (solid) are two series; they are never joined
      const un = f.un, ax = linAxis(f.t0, f.t1, 46, W - 14), k = un ? (KO ? 1e5 : 1e6) : (KO ? 1e5 : 1e3), top = un ? (KO ? 100 : 10) : (KO ? 6 : 600);
      const hy = DT.hyde.filter(d => (f.from == null || d.y >= f.from) && (f.to == null || d.y <= f.to)).map(d => ({ t: d.y > 0 ? NOW - d.y : NOW - 1 - d.y, y: d.y, v: d.n / k, h: 1 }));
      const wp = un ? DT.pop.map(d => ({ t: NOW - d.y - 0.5, y: d.y, v: d.n / k })) : [], data = hy.concat(wp).sort((a, b) => b.t - a.t);
      const yr = d => d.h ? (d.y < 0 ? (KO ? `기원전 ${d.y > -1e4 ? -d.y : nf(-d.y)}년` : `${d.y > -1e4 ? -d.y : nf(-d.y)} BCE`) : d.y ? (KO ? `${d.y}년` : `${d.y} CE`) : KO ? "기원 원년 무렵" : "around 1 CE") : `${d.y}${KO ? "년 7월 1일" : ", July 1"}`;
      let y = f.rows ? bandRows(svg, f.rows, ax, 4) + 6 : 4;
      y = plot(svg, ax, y, W < 640 ? 180 : 220, { title: un ? S.yPop : S.yPopM, vmin: 0, vmax: top, ticks: [0, 1, 2, 3, 4, 5, 6].map(i => i * top / (un ? 5 : 6)).filter(v => v <= top), data,
        tip: d => `<b>${yr(d)}</b><br>${KO ? nf(d.v, d.v < 1 ? 3 : un ? 1 : 2) + "억 명" : un ? nf(d.v, 2) + " billion" : nf(d.v, d.v < 10 ? 1 : 0) + " million"}<br><span class="m">${d.h ? "HYDE 3.3" : "UN WPP 2024"}</span>`,
        draw: q => { line(svg, ax, q, hy, d => d.v, "s2"); line(svg, ax, q, wp, d => d.v, "s1"); } });
      return axisX(svg, ax, y, un ? ceTicks(ax, n) : timeTicks(ax, n), un ? S.axCe : xTitle(ax), W);
    },
    calendar(svg, f, W) {
      const ax = linAxis(f.t0, 0, 46, W - 14), box = f.next ? ax(f.next) : null, y0 = 4; let y = y0;
      if (f.first) { const xe = ax(4.5673e9); el("rect", { x: ax.p0, y, width: xe - ax.p0, height: 21, class: "pre" }, svg); el("text", { x: (ax.p0 + xe) / 2, y: y + 14.5, "font-size": 11, "text-anchor": "middle", class: "muted" }, svg, S.early); }
      y = bandRows(svg, f.rows, ax, y);
      if (box) el("rect", { x: Math.min(box, ax.p1 - 4), y: y0 - 2, width: Math.max(ax.p1 - box, 4), height: y - y0 + 2, class: "hl", "pointer-events": "none" }, svg);
      y += 8;
      y = rangeRows(svg, DT.events.filter(e => e.cl === f.level), ax, y, W, true);
      return axisX(svg, ax, y + 3, f.ticks.map(([t, ko, en]) => [t, KO ? ko : en]), f.axis[LI], W);
    },
    logmap(svg, f, W) {
      const L = 6, R = W - 10, ax = logAxis(13.82e9, 10, L, R); let y = 4;
      f.spans.forEach(([a, b], i) => {
        const xa = ax(a), w = ax(b) - xa, full = `${i + 1} ${S.chapters[i]}`, txt = w > tw(full, 11.5) + 6 ? full : `${i + 1}`;
        const a2 = el("a", { href: `ch${i + 1}.html`, "aria-label": `${i + 1}. ${S.chapters[i]}` }, svg);
        el("rect", { x: xa, y, width: w, height: 30, class: "chseg" + (i % 2 ? " alt" : "") }, a2);
        el("text", { x: xa + w / 2, y: y + 19, "font-size": 11.5, "text-anchor": "middle" }, a2, txt);
      });
      y += 38;
      const items = [];
      for (const e of core()) { const x = ax(e.y); marker(svg, e, x, y + 8, false); const hit = el("circle", { cx: x, cy: y + 8, r: 10, class: "hit", "aria-label": `${name(e)}: ${e.raw[LI]}` }, svg); items.push([hit, () => evHtml(e)]); }
      rove(items);
      return axisX(svg, ax, y + 22, [10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map(k => [10 ** k, KO ? (k >= 8 ? `${10 ** (k - 8)}억` : k >= 4 ? (k === 7 ? "1천만" : k === 4 ? "1만" : `${10 ** (k - 4)}만`) : k === 3 ? "1천" : String(10 ** k)) : (k >= 9 ? `${10 ** (k - 9)} Ga` : k >= 6 ? `${10 ** (k - 6)} Ma` : nf(10 ** k))]), S.axLog + (KO ? "" : " (Ga = billion, Ma = million years)"), W);
    },
    ladder(svg, f, W, n) {
      const L = 6, R = W - 10; let y = 4, prev = null;
      f.rungs.forEach(([t0, ranks], i) => {
        const next = f.rungs[i + 1], ax = linAxis(t0, 0, L, R), pct = prev ? t0 / prev.t0 * 100 : null, items = [];
        const head = `${i + 1}. ${S.ladder[i]}`, sub = wrap(S.from(f.names[i][LI]) + (pct ? ` · ${S.lastPct(nf(pct, pct < 1 ? 2 : 1))}` : ""), 11.5, W - 4), y00 = y;
        el("text", { x: 0, y: y + 14, "font-size": 14, "font-weight": 600 }, svg, head);
        sub.forEach((s, k) => el("text", { x: 0, y: y + 31 + k * 15, "font-size": 11.5, class: "muted" }, svg, s));
        y += 25 + sub.length * 15;
        const yTop = y;
        if (prev) { const p = el("polygon", { points: `${Math.min(prev.ax(t0), R - 3)},${prev.yb} ${R},${prev.yb} ${R},${y00 - 2} ${L},${y00 - 2}`, class: "conn" }, svg); svg.insertBefore(p, svg.firstChild); }
        if (i === 0) { const xe = ax(4.5673e9); el("rect", { x: L, y, width: xe - L, height: 21, class: "pre" }, svg); el("text", { x: (L + xe) / 2, y: y + 14.5, "font-size": 11, "text-anchor": "middle", class: "muted" }, svg, S.early); }
        for (const rk of ranks) { bands(svg, DT.ics[rk], ax, y, 21, 11, items); y += 23; }
        y += 6;
        for (const e of core().filter(e => e.y <= t0)) {
          const x = ax(e.y);
          if (e.hi > e.lo) el("line", { x1: ax(Math.min(e.hi, t0)), x2: ax(e.lo), y1: y + 6, y2: y + 6, class: "unc" + (e.flag === "pending" ? " pending" : "") }, svg);
          marker(svg, e, x, y + 6, false);
          items.push([el("circle", { cx: x, cy: y + 6, r: 9, class: "hit", "aria-label": `${name(e)}: ${e.raw[LI]}` }, svg), () => evHtml(e)]);
        }
        rove(items);
        y += 17;
        const yAx = y;
        if (next) { const xa = ax(next[0]); el("rect", { x: Math.min(xa, R - 3), y: yTop - 3, width: Math.max(R - xa, 3), height: yAx - yTop + 6, class: "hl", rx: 2, "pointer-events": "none" }, svg); }
        y = axisX(svg, ax, yAx, timeTicks(ax, n), xTitle(ax), W) + (next ? 18 : 0);
        prev = { t0, ax, yb: yAx + 3 };
      });
      return y;
    },
  };
  let CORE; const core = () => CORE || (CORE = DT.events.filter(e => e.tier === 1 && !e.hyp && !e.table_only));

  function draw(host) {
    const f = DT.figs[host.dataset.fig]; host.textContent = "";
    const W = Math.floor(host.clientWidth), svg = el("svg", { role: "group", "aria-label": host.dataset.title }, host);
    done(svg, W, TYPE[f.type](svg, f, W, W < 640 ? 5 : 7));
  }

  // ── theme and layout ────────────────────────
  const root = document.documentElement, btn = document.querySelector("button.theme");
  if (btn) {   // three states: follow the device (◑), light (☀), dark (☾)
    let cur = root.dataset.theme === "light" || root.dataset.theme === "dark" ? root.dataset.theme : "";
    const show = () => { btn.textContent = cur === "dark" ? "\u263e" : cur === "light" ? "\u2600" : "\u25d1"; };
    show();
    btn.addEventListener("click", () => {
      cur = cur === "" ? "light" : cur === "light" ? "dark" : "";
      if (cur) root.dataset.theme = cur; else delete root.dataset.theme;
      try { if (cur) localStorage.setItem("dtl-theme", cur); else localStorage.removeItem("dtl-theme"); } catch (e) { /* private mode */ }
      show();
    });
  }
  const figs = [...document.querySelectorAll(".fig")];
  let lastW = 0, tmr;
  const run = () => { const w = document.querySelector("main").clientWidth; if (w !== lastW) { lastW = w; figs.forEach(draw); } };
  addEventListener("resize", () => { clearTimeout(tmr); tmr = setTimeout(run, 120); });
  window.__redraw = () => { lastW = 0; run(); };
  if (figs.length) run();
})();
