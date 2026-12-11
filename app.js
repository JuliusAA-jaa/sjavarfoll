"use strict";
// Sjávarföll við Ísland. Data: window.LHG from data.js (LHG Sjávarfallatöflur, Tafla I and II).
// All times are GMT, which is Icelandic time all year, so everything is shown in UTC.

const DAY = 86400000, MIN = 60000;
const FROM = { reykjavik: "Reykjavík", isafjordur: "Ísafirði", siglufjordur: "Siglufirði", djupivogur: "Djúpavogi", thorlakshofn: "Þorlákshöfn" };
const MAIN_NAMES = { reykjavik: "Reykjavík", isafjordur: "Ísafjörður", siglufjordur: "Siglufjörður", djupivogur: "Djúpivogur", thorlakshofn: "Þorlákshöfn" };
const ON = { // "á/í X" forms for headings
  "Reykjavík": "í Reykjavík", "Vestmannaeyjar": "í Vestmannaeyjum", "Grindavík": "í Grindavík", "Sandgerði": "í Sandgerði",
  "Keflavík": "í Keflavík", "Hafnarfjörður": "í Hafnarfirði", "Grundartangi": "á Grundartanga", "Akranes": "á Akranesi",
  "Borgarnes": "í Borgarnesi", "Rif": "á Rifi", "Ólafsvík": "í Ólafsvík", "Grundarfjörður": "í Grundarfirði",
  "Stykkishólmur": "í Stykkishólmi", "Hvammsfjarðarröst": "í Hvammsfjarðarröst", "Reykhólar": "á Reykhólum", "Flatey": "í Flatey",
  "Brjánslækur": "á Brjánslæk", "Ísafjörður": "á Ísafirði", "Patreksfjörður": "á Patreksfirði", "Tálknafjörður": "á Tálknafirði",
  "Bíldudalur": "á Bíldudal", "Þingeyri": "á Þingeyri", "Flateyri": "á Flateyri", "Súgandafjörður": "í Súgandafirði",
  "Bolungarvík": "í Bolungarvík", "Súðavík": "í Súðavík", "Siglufjörður": "á Siglufirði", "Hólmavík": "á Hólmavík",
  "Hrútafjörður": "í Hrútafirði", "Hvammstangi": "á Hvammstanga", "Skagaströnd": "á Skagaströnd", "Sauðárkrókur": "á Sauðárkróki",
  "Ólafsfjörður": "á Ólafsfirði", "Akureyri": "á Akureyri", "Grímsey": "í Grímsey", "Húsavík": "á Húsavík", "Kópasker": "á Kópaskeri",
  "Raufarhöfn": "á Raufarhöfn", "Þórshöfn": "á Þórshöfn", "Djúpivogur": "á Djúpavogi", "Vopnafjörður": "á Vopnafirði",
  "Borgarfjörður-eystri": "á Borgarfirði eystra", "Seyðisfjörður": "á Seyðisfirði", "Norðfjörður": "á Norðfirði",
  "Eskifjörður": "á Eskifirði", "Fáskrúðsfjörður": "á Fáskrúðsfirði", "Stöðvarfjörður": "á Stöðvarfirði",
  "Höfn Hornafirði": "á Höfn í Hornafirði", "Höfn – utan Hvanneyjar": "utan Hvanneyjar við Höfn", "Þorlákshöfn": "í Þorlákshöfn"
};

const slug = s => s.toLowerCase().replace(/þ/g, "th").replace(/æ/g, "ae").replace(/ð/g, "d")
  .normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
// Current language, chosen in applyLang(). T holds its texts (i18n.js).
let LANG = "is", T = I18N.is;
const num = (v, d = 1) => { let s = v.toFixed(d).replace(/^-(0\.0+)$/, "$1"); if (T.decimal === ",") s = s.replace(".", ","); return s.replace(/^-/, "−"); };
// Round to 0.1 m, halves away from zero (as in printed tables), robust to float noise like 1.15.
const round1 = v => Math.sign(v) * Math.round(Math.abs(v) * 10 + 1e-9) / 10;
const signed = v => { const r = round1(v); return (r > 0 ? "+" : r < 0 ? "−" : "") + num(Math.abs(r)); };
const hm = t => { const d = new Date(t); return String(d.getUTCHours()).padStart(2, "0") + (T.timeSep || ":") + String(d.getUTCMinutes()).padStart(2, "0"); };
const ymd = t => new Date(t).toISOString().slice(0, 10);
const dayStart = t => Date.parse(ymd(t) + "T00:00:00Z");
const longDay = t => T.longDay(t);
const relDay = t => {
  const n = dayStart(Date.now()), s = dayStart(t);
  return s === n ? T.today : s === n + DAY ? T.tomorrow : s === n - DAY ? T.yesterday : longDay(t);
};
const at = t => T.at + hm(t);
const el = (tag, props = {}, ...kids) => { const e = document.createElement(tag); Object.assign(e, props); e.append(...kids); return e; };

// ---------- Data ----------
// Main port events from Tafla I: [{t, hi, h}] sorted by time.
const MAIN_EVENTS = {};
for (const [id, months] of Object.entries(LHG.tables)) {
  const ev = [];
  for (const [ym, s] of Object.entries(months)) {
    const [y, m] = ym.split("-").map(Number);
    for (const part of s.split("|")) {
      const [d, list] = part.split(":");
      for (const tok of list.split(" ")) {
        ev.push({ t: Date.UTC(y, m - 1, +d, +tok.slice(0, 2), +tok.slice(2, 4)), hi: tok[4] === "H", h: parseFloat(tok.slice(5)) });
      }
    }
  }
  MAIN_EVENTS[id] = ev.sort((a, b) => a.t - b.t);
}
const DATA_START = Math.min(...Object.values(MAIN_EVENTS).map(e => e[0].t));
const DATA_END = Math.max(...Object.values(MAIN_EVENTS).map(e => e[e.length - 1].t));

// Ports: Tafla II rows plus Þorlákshöfn (a main port with no secondary ports).
const mainIdByName = Object.fromEntries(Object.entries(MAIN_NAMES).map(([k, v]) => [v, k]));
const PORTS = [];
let refMain = null, refRow = null;
for (const r of LHG.ports) {
  if (r.main) { refMain = mainIdByName[r.name]; refRow = r; }
  PORTS.push({
    id: slug(r.name), name: r.name, on: ON[r.name] || "– " + r.name, lat: r.lat, lon: r.lon, main: !!r.main,
    ref: refMain, refName: MAIN_NAMES[refMain], refFrom: FROM[refMain], refOn: ON[MAIN_NAMES[refMain]], refMeans: refRow.d, min: r.min,
    d: r.main ? [0, 0, 0, 0] : r.d, timeOnly: r.d.every(v => v == null)
  });
}
{
  const m = LHG.main.thorlakshofn;
  PORTS.push({ id: "thorlakshofn", name: "Þorlákshöfn", on: ON["Þorlákshöfn"], lat: m.lat, lon: m.lon, main: true,
               ref: "thorlakshofn", refName: "Þorlákshöfn", refMeans: null, min: 0, d: [0, 0, 0, 0], timeOnly: false });
}
// Use the more exact positions from Tafla I for the main ports.
for (const p of PORTS) if (p.main && LHG.main[p.ref]) { p.lat = LHG.main[p.ref].lat; p.lon = LHG.main[p.ref].lon; }
const GROUPS = ["reykjavik", "thorlakshofn", "isafjordur", "siglufjordur", "djupivogur"];

const H9 = 9 * 3600000;
const isGap = (a, b) => a.hi === b.hi || b.t - a.t > H9;
// Height correction (Tafla II): interpolate between the neap and spring differences by the tidal range
// at the main port (mean rise/fall to the neighbouring events). LHG gives no rule for this; the final answers
// of its worked examples come out the same (one intermediate low water differs by 0.1 m).
function correction(p, me, i) {
  if (p.main) return 0;
  const [sf, nf, nl, sl] = p.refMeans, d = p.d, e = me[i];
  const r = [me[i - 1], me[i + 1]].filter(n => n && !isGap(...(n.t < e.t ? [n, e] : [e, n]))).map(n => Math.abs(n.h - e.h));
  const neap = nf - nl, spring = sf - sl;
  const range = r.length ? r.reduce((a, b) => a + b) / r.length : (neap + spring) / 2;
  const f = Math.min(1, Math.max(0, (range - neap) / (spring - neap)));
  const mix = (y0, y1) => y0 == null || y1 == null ? y0 ?? y1 ?? 0 : y0 + f * (y1 - y0);
  return e.hi ? mix(d[1], d[0]) : mix(d[2], d[3]);
}
const evCache = {};
function eventsFor(p) {
  if (evCache[p.id]) return evCache[p.id];
  const me = MAIN_EVENTS[p.ref];
  const ev = me.map((e, i) => ({
    t: e.t + p.min * MIN, hi: e.hi,
    h: p.timeOnly ? null : round1(e.h + correction(p, me, i))
  }));
  // At extreme neaps the Tafla II differences can put a high water below the next low (e.g. Höfn).
  // Never show a high water lower than the low waters beside it.
  if (!p.timeOnly && !p.main) ev.forEach((e, i) => {
    if (e.hi) for (const n of [ev[i - 1], ev[i + 1]]) if (n && !n.hi && n.h > e.h) e.h = n.h;
  });
  return evCache[p.id] = ev;
}
// Index of the first event after time t (binary search).
function nextIndex(ev, t) {
  let lo = 0, hi = ev.length;
  while (lo < hi) { const m = (lo + hi) >> 1; if (ev[m].t > t) hi = m; else lo = m + 1; }
  return lo;
}
// Water level at time t: half cosine between a high and a low. null where unknown.
function levelAt(ev, t, k = nextIndex(ev, t)) {
  if (k <= 0 || k >= ev.length) return null;
  const a = ev[k - 1], b = ev[k];
  if (isGap(a, b) || a.h == null) return null;
  const f = (t - a.t) / (b.t - a.t);
  return a.h + (b.h - a.h) * (1 - Math.cos(Math.PI * f)) / 2;
}
// rising: true/false, or null when unknown (outside the data, or in a gap in the tables).
// nextHi/nextLo stop at a gap: an event past a missing one is not the "next" one. gapAhead tells why one is missing.
function stateAt(p, t) {
  const ev = eventsFor(p), k = nextIndex(ev, t);
  const gap = k > 0 && k < ev.length && isGap(ev[k - 1], ev[k]);
  let nextHi = null, nextLo = null, gapAhead = gap;
  for (let i = k; i < ev.length && !(nextHi && nextLo); i++) {
    if (i > k && isGap(ev[i - 1], ev[i])) { gapAhead = true; break; }
    if (ev[i].hi) nextHi ??= ev[i]; else nextLo ??= ev[i];
    if (gap) break; // inside the gap only the first event after it is sure to be the next of its kind
  }
  return { rising: k > 0 && k < ev.length && !gap ? ev[k].hi : null, gap, gapAhead, level: levelAt(ev, t, k), nextHi, nextLo };
}

// ---------- State ----------
const S = { port: null, start: dayStart(Date.now()), days: 2, month: null, followToday: true, followMonth: true };
const byId = Object.fromEntries(PORTS.map(p => [p.id, p]));
const isPort = id => typeof id === "string" && Object.hasOwn(byId, id);
const YEARS = [...new Set(Object.values(LHG.tables).flatMap(m => Object.keys(m).map(k => k.slice(0, 4))))].sort();

// ---------- Port picker ----------
const sel = document.getElementById("port");
function fillPortPicker() {
  sel.textContent = "";
  for (const ref of GROUPS) {
    const g = el("optgroup", { label: T.groups[ref] });
    for (const p of PORTS.filter(p => p.ref === ref)) g.append(el("option", { value: p.id, textContent: p.name }));
    sel.append(g);
  }
  if (S.port) sel.value = S.port.id;
}
sel.addEventListener("change", () => selectPort(sel.value, true));

function selectPort(id, fromUser) {
  const p = isPort(id) ? byId[id] : byId.reykjavik;
  S.port = p;
  sel.value = p.id;
  try { localStorage.setItem("port", p.id); } catch (e) {}
  if (fromUser) history.replaceState(null, "", location.search + "#" + p.id);
  for (const a of langNav.children) a.href = "?lang=" + a.lang + "#" + p.id; // keep the port when a link opens in a new tab
  renderDetail();
  highlightMarker();
  for (const tr of document.querySelectorAll("#all tbody tr[data-id]")) tr.classList.toggle("sel", tr.dataset.id === p.id);
}

// ---------- Detail ----------
// keepChart: the minute refresh leaves the chart alone while the pointer reads it.
function renderDetail(keepChart = false) {
  const p = S.port, now = Date.now();
  // Before a place is picked (as search engines see the page) the title names the whole site.
  document.title = location.hash ? T.docTitle(p) : T.homeTitle(PORTS.length);
  document.getElementById("p-title").textContent = T.portTitle(p);
  const pos = `${Math.floor(p.lat)}°${String(Math.round(p.lat % 1 * 60)).padStart(2, "0")}′N, ${Math.floor(-p.lon)}°${String(Math.round(-p.lon % 1 * 60)).padStart(2, "0")}′${T.W}`;
  let ref = (p.main ? T.refMain : T.refSecondary(p, T.offset(p.min))) + " ";
  if (p.timeOnly) ref += T.timeOnly + " ";
  document.getElementById("p-ref").textContent = ref + pos;

  const st = stateAt(p, now);
  const nowEl = document.getElementById("p-now");
  nowEl.textContent = "";
  if (st.rising != null) {
    const [pre, word, rest] = T.nowLine(st.rising, st.level == null ? null : num(st.level));
    nowEl.append(pre, el("b", { className: st.rising ? "r" : "f", textContent: word }), rest);
  } else nowEl.textContent = st.gap ? T.gap : T.noToday;

  const cards = document.getElementById("p-next");
  cards.textContent = "";
  for (const e of [st.nextHi, st.nextLo].filter(Boolean).sort((a, b) => a.t - b.t)) {
    cards.append(el("div", { className: "card" },
      el("div", { className: "k", textContent: e.hi ? T.nextHigh : T.nextLow }),
      el("div", { className: "t", textContent: at(e.t) }),
      el("div", { className: "d", textContent: relDay(e.t) + (e.h != null ? " · " + num(e.h) + " m" : "") })));
  }
  if (st.gapAhead) for (const hi of [true, false]) if (!(hi ? st.nextHi : st.nextLo)) {
    cards.append(el("div", { className: "card" },
      el("div", { className: "k", textContent: hi ? T.nextHigh : T.nextLow }),
      el("div", { className: "t", textContent: "–" }),
      el("div", { className: "d", textContent: T.gapShort })));
  }
  renderRange(keepChart);
  renderMonth();
  renderDiff();
}

// Date controls
const dateIn = document.getElementById("date");
dateIn.min = ymd(DATA_START); dateIn.max = ymd(DATA_END);
const clampStart = t => Math.max(dayStart(DATA_START), Math.min(dayStart(DATA_END) - (S.days - 1) * DAY, t));
const setStart = t => {
  S.start = clampStart(t);
  S.followToday = S.start === clampStart(dayStart(Date.now()));
  renderRange();
};
dateIn.addEventListener("change", () => { const t = Date.parse(dateIn.value + "T00:00:00Z"); if (!isNaN(t)) setStart(t); });
dateIn.addEventListener("blur", () => { dateIn.value = ymd(S.start); });
// Step a day; if the button becomes disabled, keep keyboard focus on something usable.
const stepDay = (k, btn) => { setStart(S.start + k * DAY); if (btn.disabled) dateIn.focus(); };
document.getElementById("prev").onclick = ev => stepDay(-1, ev.currentTarget);
document.getElementById("next").onclick = ev => stepDay(1, ev.currentTarget);
document.getElementById("today").onclick = () => setStart(dayStart(Date.now()));
for (const b of document.querySelectorAll(".seg button")) b.onclick = () => {
  const follow = S.followToday; // a clamp near the end of the data must not switch following on or off
  S.days = +b.dataset.days; setStart(follow ? dayStart(Date.now()) : S.start); S.followToday = follow;
};

function renderRange(keepChart = false) {
  if (document.activeElement !== dateIn) dateIn.value = ymd(S.start);
  document.getElementById("prev").disabled = S.start <= dayStart(DATA_START);
  document.getElementById("next").disabled = S.start >= clampStart(Infinity);
  for (const b of document.querySelectorAll(".seg button")) b.setAttribute("aria-pressed", String(+b.dataset.days === S.days));
  // The hint about reading the curve only makes sense where there is a curve.
  document.getElementById("chart-note-hint").hidden = S.port.timeOnly;
  if (!keepChart) drawChart(S.port, S.start, S.start + S.days * DAY, S.days);
}

// ---------- Chart ----------
const NS = "http://www.w3.org/2000/svg";
// The hover readout lives outside the scrolling chart box so it stays in view on phones.
const chartTip = el("div", { className: "tip", hidden: true });
document.getElementById("chart").parentElement.append(chartTip);
let chartHover = false, chartLeave = null;
// A touch readout stays after the finger lifts; a tap anywhere else hides it.
document.addEventListener("pointerdown", ev => { if (chartLeave && !ev.target.closest?.("#chart")) chartLeave(); });
const sv = (name, attrs, text) => { const n = document.createElementNS(NS, name); for (const k in attrs) n.setAttribute(k, attrs[k]); if (text != null) n.textContent = text; return n; };

function drawChart(p, t0, t1, days) {
  const box = document.getElementById("chart");
  box.textContent = "";
  chartTip.hidden = true;
  chartHover = false; chartLeave = null;
  const all = eventsFor(p), now = Date.now();
  const ev = all.filter(e => e.t >= t0 - 8 * 3600000 && e.t <= t1 + 8 * 3600000);
  const inside = ev.filter(e => e.t >= t0 && e.t < t1);
  if (!inside.length) { box.append(el("p", { textContent: T.noTables })); return; }

  const W = 780, H = 310, L = 52, R = 14, TOP = 46, B = 36, pw = W - L - R, ph = H - TOP - B;
  const timeOnly = p.timeOnly;
  const hs = timeOnly ? [0, 1] : ev.map(e => e.h);
  const lo = timeOnly ? 0 : Math.floor(Math.min(0, ...hs) * 2) / 2;
  const hiV = timeOnly ? 1 : Math.ceil(Math.max(...hs) * 2) / 2 + 0.5;
  const x = t => L + (t - t0) / (t1 - t0) * pw;
  const y = v => TOP + (hiV - v) / (hiV - lo) * (ph - 30);
  const svg = sv("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": T.chartAria(p, t0, days) });

  const gstep = hiV - lo > 4 ? 1 : 0.5;
  if (!timeOnly) for (let v = Math.ceil(lo / gstep) * gstep; v <= hiV + 1e-9; v += gstep) {
    svg.append(sv("line", { x1: L, x2: W - R, y1: y(v), y2: y(v), class: "grid" }),
               sv("text", { x: L - 8, y: y(v) + 4, class: "axis", "text-anchor": "end" }, num(v) + " m"));
  }
  const hourStep = days <= 2 ? 6 : days === 3 ? 12 : 0;
  for (let d = 0; d < days; d++) {
    const t = t0 + d * DAY, dt = new Date(t);
    if (d) svg.append(sv("line", { x1: x(t), x2: x(t), y1: TOP - 28, y2: TOP + ph, class: "dayline" }));
    svg.append(sv("text", { x: x(t) + 6, y: TOP - 16, class: "dayname" }, days <= 2 ? longDay(t) : T.shortDay(t)));
  }
  if (hourStep) for (let t = t0; t <= t1; t += hourStep * 3600000) {
    svg.append(sv("text", { x: x(t), y: TOP + ph + 22, class: "axis", "text-anchor": t === t0 ? "start" : t === t1 ? "end" : "middle" },
                  String(new Date(t).getUTCHours()).padStart(2, "0")));
  }

  // Curve, broken where the level is unknown.
  if (!timeOnly) {
    const step = Math.max(5, days * 5) * MIN;
    let path = "", seg = [];
    const flush = () => {
      if (seg.length > 1) {
        const d = seg.map((q, i) => (i ? "L" : "M") + q[0].toFixed(1) + " " + q[1].toFixed(1)).join(" ");
        svg.append(sv("path", { d: d + ` L${seg.at(-1)[0].toFixed(1)} ${TOP + ph} L${seg[0][0].toFixed(1)} ${TOP + ph} Z`, class: "area" }));
        path += d + " ";
      }
      seg = [];
    };
    for (let t = t0; t <= t1; t += step) { const v = levelAt(all, t); if (v == null) flush(); else seg.push([x(t), y(v)]); }
    flush();
    svg.append(sv("path", { d: path, class: "line" }));
  }

  if (now >= t0 && now <= t1) {
    const nx = x(now), v = timeOnly ? null : levelAt(all, now);
    svg.append(sv("line", { x1: nx, x2: nx, y1: TOP, y2: TOP + ph, class: "nowline" }));
    if (v != null) svg.append(sv("circle", { cx: nx, cy: y(v), r: 6, class: "now" }));
    const right = nx > W - R - 60;
    // Put the label at the bottom when a high-water label is close by at the top.
    // First height where the label's box does not hit a high/low water label (time + height, about ±28 px wide).
    const w = T.now.length * 8.5, [a, b] = right ? [nx - 8 - w, nx - 8] : [nx + 8, nx + 8 + w];
    const boxes = days > 3 ? [] : inside.map(e => {
      const cx = x(e.t), cy = timeOnly ? y(e.hi ? 0.8 : 0.2) : y(e.h), ty = e.hi ? cy - 24 : cy + 22;
      return [cx - 28, cx + 28, ty - 14, ty + 19];
    });
    const free = ly => !boxes.some(([x0, x1, y0, y1]) => x1 > a && x0 < b && y1 > ly - 14 && y0 < ly + 4);
    const ly = [TOP + 12, TOP + ph - 8, TOP + ph / 2, TOP + ph / 4, TOP + ph * 3 / 4].find(free) ?? TOP + 12;
    svg.append(sv("text", { x: nx + (right ? -8 : 8), y: ly, class: "lbl", "text-anchor": right ? "end" : "start" }, T.now));
  }

  for (const e of inside) {
    const cx = x(e.t), cy = timeOnly ? y(e.hi ? 0.8 : 0.2) : y(e.h);
    svg.append(sv("circle", { cx, cy, r: days > 3 ? 4 : 5, class: "dot" + (e.t < now ? " past" : "") }));
    if (days > 3) continue;
    const anchor = cx < L + 40 ? "start" : cx > W - R - 40 ? "end" : "middle";
    const ty = e.hi ? cy - 24 : cy + 22;
    svg.append(sv("text", { x: cx, y: ty, class: "lbl", "text-anchor": anchor }, hm(e.t)));
    svg.append(sv("text", { x: cx, y: ty + 15, class: "sub", "text-anchor": anchor }, timeOnly ? (e.hi ? T.hw : T.lw) : num(e.h) + " m"));
  }

  // Hover readout
  if (!timeOnly) {
    const cross = sv("line", { y1: TOP, y2: TOP + ph, class: "cross", visibility: "hidden" });
    const dot = sv("circle", { r: 5, class: "dot", visibility: "hidden" });
    const hit = sv("rect", { x: L, y: TOP - 30, width: pw, height: ph + 30, fill: "transparent" });
    svg.append(cross, dot, hit);
    const tip = chartTip;
    const leave = () => { cross.setAttribute("visibility", "hidden"); dot.setAttribute("visibility", "hidden"); tip.hidden = true; };
    const move = ev2 => {
      const pt = svg.createSVGPoint(); pt.x = ev2.clientX; pt.y = ev2.clientY;
      const sp = pt.matrixTransform(svg.getScreenCTM().inverse());
      const t = Math.round((t0 + (sp.x - L) / pw * (t1 - t0)) / (5 * MIN)) * 5 * MIN;
      const v = levelAt(all, t);
      if (v == null || t < t0 || t > t1) return leave();
      cross.setAttribute("x1", x(t)); cross.setAttribute("x2", x(t)); cross.setAttribute("visibility", "visible");
      dot.setAttribute("cx", x(t)); dot.setAttribute("cy", y(v)); dot.setAttribute("visibility", "visible");
      tip.textContent = `${T.wd(t)} ${at(t)} · ${num(v)} m`;
      tip.hidden = false;
    };
    chartLeave = () => { leave(); chartHover = false; };
    hit.addEventListener("pointermove", move);
    hit.addEventListener("pointerdown", ev2 => { chartHover = true; move(ev2); });
    hit.addEventListener("pointerenter", () => { chartHover = true; });
    hit.addEventListener("pointerleave", ev2 => { if (ev2.pointerType !== "touch") chartLeave(); });
    hit.addEventListener("pointercancel", () => chartLeave()); // a swipe that scrolls is not a reading
  }
  box.append(svg);
}

// ---------- Month table ----------
const monthSel = document.getElementById("month");
const monthKeys = [];
for (let t = Date.UTC(new Date(DATA_START).getUTCFullYear(), new Date(DATA_START).getUTCMonth(), 1); t <= DATA_END; ) {
  const d = new Date(t); monthKeys.push(t);
  t = Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1);
}
function fillMonthPicker() {
  monthSel.textContent = "";
  for (const t of monthKeys) { const m = T.monthYear(t); monthSel.append(el("option", { value: t, textContent: m[0].toUpperCase() + m.slice(1) })); }
}
// The month of today, within the data. The table follows it until the user picks another month.
const thisMonth = () => {
  const n = new Date(), m = Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), 1);
  return monthKeys.includes(m) ? m : m > monthKeys.at(-1) ? monthKeys.at(-1) : monthKeys[0];
};
S.month = thisMonth();
const setMonth = m => { S.month = m; S.followMonth = m === thisMonth(); renderMonth(); };
monthSel.onchange = () => setMonth(+monthSel.value);
const stepMonth = k => { const i = monthKeys.indexOf(S.month) + k; if (i >= 0 && i < monthKeys.length) setMonth(monthKeys[i]); };
document.getElementById("m-prev").onclick = ev => { stepMonth(-1); if (ev.currentTarget.disabled) monthSel.focus(); };
document.getElementById("m-next").onclick = ev => { stepMonth(1); if (ev.currentTarget.disabled) monthSel.focus(); };

function renderMonth() {
  const p = S.port, m0 = S.month, d0 = new Date(m0);
  document.getElementById("m-prev").disabled = m0 === monthKeys[0];
  document.getElementById("m-next").disabled = m0 === monthKeys.at(-1);
  const m1 = Date.UTC(d0.getUTCFullYear(), d0.getUTCMonth() + 1, 1);
  monthSel.value = m0;
  document.getElementById("m-title").textContent = T.monthTitle(p, T.monthYear(m0));
  const ev = eventsFor(p).filter(e => e.t >= m0 && e.t < m1);
  const tbl = document.getElementById("m-table");
  tbl.textContent = "";
  const maxPerDay = 4;
  tbl.append(el("thead", {}, el("tr", {}, el("th", { textContent: T.dayCol }),
    ...Array.from({ length: maxPerDay }, () => el("th", { textContent: T.evCol })))));
  const body = el("tbody");
  const today = dayStart(Date.now());
  for (let t = m0; t < m1; t += DAY) {
    const d = new Date(t), list = ev.filter(e => e.t >= t && e.t < t + DAY);
    const tr = el("tr", { className: t === today ? "today" : t < today ? "past" : "" });
    tr.append(el("th", { scope: "row", textContent: T.shortDay(t) }));
    for (let i = 0; i < maxPerDay; i++) {
      const e = list[i];
      const td = el("td", { className: "ev" + (e?.hi ? " hi" : ""), title: e ? (e.hi ? T.HW : T.LW) : "" });
      if (e) td.append(el("span", { className: "mk", textContent: e.hi ? "▲ " : "▼ " }),
                       el("span", { className: "sr", textContent: (e.hi ? T.HW : T.LW) + " " }),
                       hm(e.t) + " " + (e.h != null ? num(e.h) : e.hi ? T.hw : T.lw));
      tr.append(td);
    }
    body.append(tr);
  }
  tbl.append(body);
  tbl.setAttribute("aria-label", T.monthAria(p));
}

// ---------- Tafla II details ----------
function renderDiff() {
  const p = S.port, t = document.getElementById("p-diff");
  t.textContent = "";
  t.append(el("thead", {}, el("tr", {}, el("th", { textContent: "" }), ...T.diffCols.map((c, i) => el("th", { textContent: c, title: T.diffColsTitle[i] })))));
  const tb = el("tbody");
  const row = (label, vals, fmt) => tb.append(el("tr", {}, el("th", { textContent: label }), ...vals.map(v => el("td", { textContent: v == null ? "–" : fmt(v) + " m" }))));
  if (p.main && p.refMeans) row(T.meanAt(p), p.refMeans, num);
  else if (p.main) tb.append(el("tr", {}, el("td", { colSpan: 5, textContent: T.thorNote })));
  else {
    row(T.diffFrom(p), p.d, signed);
    row(T.meanAt(p, true), p.refMeans, num);
    if (!p.timeOnly) row(T.meanAt(p), p.refMeans.map((v, i) => v + p.d[i]), num);
    tb.append(el("tr", {}, el("th", { textContent: T.timeDiff }), el("td", { colSpan: 4, textContent: T.timeDiffText(p, T.offset(p.min)) })));
  }
  t.append(tb);
}

// ---------- All ports, now ----------
function renderAll() {
  const now = Date.now(), tb = document.querySelector("#all tbody");
  document.getElementById("all-time").textContent = T.allTime(now, hm(now));
  const focusId = document.activeElement?.closest?.("#all") ? document.activeElement.dataset.id : null;
  tb.textContent = "";
  for (const ref of GROUPS) {
    tb.append(el("tr", { className: "grp" }, el("td", { colSpan: 4, textContent: T.groups[ref] })));
    for (const p of PORTS.filter(p => p.ref === ref)) {
      const st = stateAt(p, now);
      const when = t => { const d = (dayStart(t) - dayStart(now)) / DAY; return d === 0 ? "" : " (" + (d === 1 ? T.tomorrow.toLowerCase() : T.shortDay(t)) + ")"; };
      const cell = e => e ? `${hm(e.t)}${e.h != null ? " · " + num(e.h) + " m" : ""}${when(e.t)}` : "–";
      const link = el("a", { href: "#" + p.id, textContent: p.name + (p.main ? " ●" : "") });
      link.dataset.id = p.id;
      const tr = el("tr", { className: p === S.port ? "sel" : "" },
        el("th", { scope: "row" }, link),
        el("td", { className: st.rising == null ? "st" : "st " + (st.rising ? "r" : "f"),
          title: st.rising == null ? (st.gap ? T.gap : "") : st.rising ? T.risingLong : T.fallingLong,
          textContent: st.rising == null ? "–" : (st.rising ? "↑ " : "↓ ") + (st.level != null ? num(st.level) + " m" : st.rising ? T.rising : T.falling) }),
        ...[st.nextHi, st.nextLo].map(e => el("td", { textContent: cell(e), title: !e && st.gapAhead ? T.gapShort : "" })));
      tr.dataset.id = p.id;
      // Ctrl/Cmd/Shift-click on the link opens a new tab as usual.
      tr.onclick = ev => { if (ev.button || ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey) return; ev.preventDefault(); showPort(p.id); };
      tb.append(tr);
    }
  }
  if (focusId) tb.querySelector(`a[data-id="${focusId}"]`)?.focus({ preventScroll: true });
}
// Select a port from the table or the map, and bring its details into view.
function showPort(id) {
  selectPort(id, true);
  document.getElementById("detail").scrollIntoView({ behavior: "smooth" });
  document.getElementById("p-title").focus({ preventScroll: true });
}

// ---------- Map ----------
let map = null, mapAttr = "";
const markers = {};
function initMap() {
  if (!window.L) { document.getElementById("map").textContent = T.mapFail; return; }
  map = L.map("map", { scrollWheelZoom: false, zoomSnap: 0.25 });
  // Fit all of Iceland, and fit again when the map box changes size (two-column layout, rotated tablet),
  // until the user has moved or zoomed the map themselves.
  let userMoved = false, fitting = false;
  const fit = () => { fitting = true; map.fitBounds([[63.3, -24.6], [66.6, -13.4]], { animate: false }); fitting = false; };
  fit();
  map.on("dragstart zoomstart", () => { if (!fitting) userMoved = true; });
  if (window.ResizeObserver) new ResizeObserver(() => { map.invalidateSize({ animate: false }); if (!userMoved) fit(); }).observe(map.getContainer());
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 13 }).addTo(map);
  for (const p of PORTS) {
    const m = L.circleMarker([p.lat, p.lon], { radius: p.main ? 9 : 6.5, weight: 2, fillOpacity: .9 }).addTo(map);
    // On a single-column layout the details are below the map, so scroll to them.
    m.on("click", () => matchMedia("(min-width: 1150px)").matches ? selectPort(p.id, true) : showPort(p.id));
    m.bindTooltip("", { direction: "top" });
    markers[p.id] = m;
  }
  langMap();
  updateMarkers();
}
// Map texts that Leaflet keeps in English: attribution and zoom buttons.
function langMap() {
  if (!map) return;
  if (mapAttr) map.attributionControl.removeAttribution(mapAttr);
  map.attributionControl.addAttribution(mapAttr = T.osm);
  const zi = document.querySelector(".leaflet-control-zoom-in"), zo = document.querySelector(".leaflet-control-zoom-out");
  for (const [b, s] of [[zi, T.zoomIn], [zo, T.zoomOut]]) if (b) { b.title = s; b.setAttribute("aria-label", s); }
}
function updateMarkers() {
  if (!map) return;
  const now = Date.now(), css = getComputedStyle(document.documentElement);
  const rise = css.getPropertyValue("--rise").trim(), fall = css.getPropertyValue("--fall").trim();
  for (const p of PORTS) {
    const st = stateAt(p, now), m = markers[p.id];
    m.setStyle({ fillColor: st.rising == null ? "#8a969e" : st.rising ? rise : fall, color: p === S.port ? "#111" : "#fff" });
    const nx = [st.nextHi, st.nextLo].filter(Boolean).sort((a, b) => a.t - b.t)[0];
    m.setTooltipContent(`<b>${p.name}</b><br>${st.rising == null ? (st.gap ? T.gap : "–") : st.rising ? T.risingLong : T.fallingLong}${st.level != null ? ", " + num(st.level) + " m" : ""}` +
      (nx ? `<br>${nx.hi ? T.HW : T.LW} ${at(nx.t)}${dayStart(nx.t) !== dayStart(now) ? " (" + (dayStart(nx.t) === dayStart(now) + DAY ? T.tomorrow.toLowerCase() : T.shortDay(nx.t)) + ")" : ""}` : "") +
      (st.gapAhead && !(st.nextHi && st.nextLo) ? `<br>${st.nextHi ? T.LW : T.HW}: ${T.gapShort.toLowerCase()}` : ""));
  }
}
function highlightMarker() {
  if (!map) return;
  for (const p of PORTS) { markers[p.id].setStyle({ color: p === S.port ? "#111" : "#fff", weight: p === S.port ? 3 : 2 }); }
  markers[S.port.id].bringToFront();
}

// ---------- Start ----------
// ---------- Language ----------
const langNav = document.getElementById("langs");
// Flags as small inline SVGs (flag emoji show as plain letters on Windows). English uses the UK flag.
const nordic = (w, h, bg, cross, inner, x) => `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true"><rect width="${w}" height="${h}" fill="${bg}"/>` +
  `<path d="M${x + 2} 0v${h}M0 ${h / 2}h${w}" stroke="${cross}" stroke-width="4"/><path d="M${x + 2} 0v${h}M0 ${h / 2}h${w}" stroke="${inner}" stroke-width="2"/></svg>`;
const FLAGS = {
  is: nordic(25, 18, "#02529c", "#fff", "#dc1e35", 7),
  nb: nordic(22, 16, "#ba0c2f", "#fff", "#00205b", 6),
  en: `<svg viewBox="0 0 60 30" aria-hidden="true"><rect width="60" height="30" fill="#012169"/><path d="M0 0L60 30M60 0L0 30" stroke="#fff" stroke-width="6"/>` +
      `<path d="M0 0L60 30M60 0L0 30" stroke="#c8102e" stroke-width="2"/><path d="M30 0v30M0 15h60" stroke="#fff" stroke-width="10"/><path d="M30 0v30M0 15h60" stroke="#c8102e" stroke-width="6"/></svg>`,
  de: `<svg viewBox="0 0 5 3" aria-hidden="true"><rect width="5" height="1" fill="#000"/><rect y="1" width="5" height="1" fill="#dd0000"/><rect y="2" width="5" height="1" fill="#ffce00"/></svg>`,
  da: `<svg viewBox="0 0 37 28" aria-hidden="true"><rect width="37" height="28" fill="#c8102e"/><path d="M14 0v28M0 14h37" stroke="#fff" stroke-width="4"/></svg>`,
  fr: `<svg viewBox="0 0 3 2" aria-hidden="true"><rect width="1" height="2" fill="#002395"/><rect x="1" width="1" height="2" fill="#fff"/><rect x="2" width="1" height="2" fill="#ed2939"/></svg>`
};
for (const [code, label] of LANGS) {
  const a = el("a", { href: "?lang=" + code, title: label, lang: code },
    el("span", { className: "flag", innerHTML: FLAGS[code] }), code === "nb" ? "NO" : code.toUpperCase()); // trusted static SVG
  a.onclick = ev => { if (ev.button || ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey) return; ev.preventDefault(); setLang(code, true); };
  langNav.append(a);
}
function pickLang() {
  const q = new URLSearchParams(location.search).get("lang");
  const norm = c => { c = (c || "").toLowerCase().split("-")[0]; return ["no", "nn", "sv"].includes(c) ? "nb" : c; }; // Swedes read Norwegian easily
  const ok = c => typeof c === "string" && Object.hasOwn(I18N, c);
  if (ok(norm(q))) return norm(q);
  try { const s = localStorage.getItem("lang"); if (ok(s)) return s; } catch (e) {}
  for (const l of navigator.languages || [navigator.language]) if (ok(norm(l))) return norm(l);
  return "en";
}
function setLang(code, fromUser) {
  LANG = code; T = I18N[code];
  document.documentElement.lang = code;
  if (fromUser) {
    try { localStorage.setItem("lang", code); } catch (e) {}
    const u = new URL(location.href); u.searchParams.set("lang", code); history.replaceState(null, "", u);
  }
  for (const a of langNav.children) a.setAttribute("aria-current", String(a.lang === code));
  langNav.setAttribute("aria-label", T.language);
  for (const n of document.querySelectorAll("[data-t]")) n.textContent = T[n.dataset.t];
  for (const n of document.querySelectorAll("[data-t-html]")) n.innerHTML = T[n.dataset.tHtml]; // trusted texts from i18n.js
  for (const n of document.querySelectorAll("[data-t-aria]")) n.setAttribute("aria-label", T[n.dataset.tAria]);
  document.querySelectorAll(".seg button").forEach((b, i) => b.textContent = T.days[i]);
  document.getElementById("subtitle").textContent = T.subtitle(PORTS.length);
  document.querySelector('meta[name=description]').content = T.description(PORTS.length);
  // Each language version is its own address for search engines (the bare address stays as it is).
  if (new URLSearchParams(location.search).has("lang")) document.querySelector('link[rel=canonical]').href = "https://sjavarfoll.jaa.is/?lang=" + code;
  const yrs = YEARS.length > 1 ? YEARS.slice(0, -1).join(", ") + " " + T.and + " " + YEARS.at(-1) : YEARS[0];
  document.getElementById("about-text").innerHTML = T.about(yrs) + `<p>${T.donate}<br>${T.contact}</p>`; // trusted texts from i18n.js
  const head = document.getElementById("all-head");
  head.textContent = ""; head.append(...T.allCols.map(c => el("th", { textContent: c })));
  fillPortPicker(); fillMonthPicker(); langMap();
  if (S.port) { renderDetail(); renderAll(); updateMarkers(); highlightMarker(); }
}

document.getElementById("print").onclick = () => window.print();
let startId = location.hash.slice(1);
if (!isPort(startId)) { try { startId = localStorage.getItem("port"); } catch (e) {} }
S.start = clampStart(S.start);
setLang(pickLang(), false);
initMap();
selectPort(isPort(startId) ? startId : "reykjavik", !!location.hash && !isPort(location.hash.slice(1)));
renderAll();
window.addEventListener("hashchange", () => { const id = location.hash.slice(1); if (isPort(id)) selectPort(id, false); });
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", updateMarkers);
// Refresh "now" every minute. Keeps the chosen date and month; moves "today" on after midnight.
setInterval(() => {
  if (S.followToday) S.start = clampStart(dayStart(Date.now()));
  if (S.followMonth) S.month = thisMonth();
  renderAll(); updateMarkers(); highlightMarker();
  renderDetail(chartHover);
}, 60000);
