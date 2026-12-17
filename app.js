"use strict";
// Sjávarföll við Ísland, Færeyjar og Grænland.
// Iceland: window.LHG from data.js (LHG Sjávarfallatöflur, Tafla I and II). Icelandic time is UTC all year.
// Faroe Islands and Greenland: window.DMI from dmi.js (stations) and DMI_TIDES from dmi-fo.js / dmi-gl.js,
// loaded when that country is opened (DMI free data, CC BY 4.0).
// Times are kept as local wall-clock milliseconds: UTC plus the place's offset from UTC at that moment.
// All date code reads them with the getUTC… methods, so a day is always 24 hours of local time.

const DAY = 86400000, MIN = 60000, HOUR = 3600000;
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
// Current language, chosen in setLang(). T holds its texts (i18n.js).
let LANG = "is", T = I18N.is;
// Decimals for heights: 0.1 m in Iceland and Greenland, 0.01 m in the Faroes, where the tide is small.
let DEC = 1;
const num = (v, d = DEC) => { let s = v.toFixed(d).replace(/^-(0\.0+)$/, "$1"); if (T.decimal === ",") s = s.replace(".", ","); return s.replace(/^-/, "−"); };
// Round to 0.1 m, halves away from zero (as in printed tables), robust to float noise like 1.15.
const round1 = v => Math.sign(v) * Math.round(Math.abs(v) * 10 + 1e-9) / 10;
const signed = v => { const r = round1(v); return (r > 0 ? "+" : r < 0 ? "−" : "") + num(Math.abs(r), 1); };
const hm = t => { const d = new Date(t); return String(d.getUTCHours()).padStart(2, "0") + (T.timeSep || ":") + String(d.getUTCMinutes()).padStart(2, "0"); };
const ymd = t => new Date(t).toISOString().slice(0, 10);
const dayStart = t => Date.parse(ymd(t) + "T00:00:00Z");
const longDay = t => T.longDay(t);
const relDay = (t, now) => {
  const n = dayStart(now), s = dayStart(t);
  return s === n ? T.today : s === n + DAY ? T.tomorrow : s === n - DAY ? T.yesterday : longDay(t);
};
const at = t => T.at + hm(t);
const el = (tag, props = {}, ...kids) => { const e = document.createElement(tag); Object.assign(e, props); e.append(...kids); return e; };

// ---------- Time zones ----------
// Offset of a zone from UTC (ms) at UTC time t. Offsets change only on whole hours, so they are cached per hour.
const tzCache = {};
function tzOffset(tz, t) {
  if (tz === "UTC") return 0;
  const c = tzCache[tz] ??= { f: new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" }), m: new Map() };
  const h = Math.floor(t / HOUR);
  let o = c.m.get(h);
  if (o === undefined) {
    const p = {};
    for (const x of c.f.formatToParts(h * HOUR)) p[x.type] = x.value;
    o = Date.UTC(+p.year, p.month - 1, +p.day, +p.hour % 24, +p.minute) - h * HOUR;
    c.m.set(h, o);
  }
  return o;
}
const toLocal = (tz, t) => t + tzOffset(tz, t);
// UTC of a local time: in the hour that repeats when the clocks go back, the first of the two;
// a local time skipped when the clocks go forward counts as the zone's new time.
const fromLocal = (tz, t) => { const u = t - tzOffset(tz, t - DAY); return toLocal(tz, u) === t ? u : t - tzOffset(tz, t + DAY); };
const nowAt = p => toLocal(p.tz, Date.now());
// The state of a place right now. In Iceland local time is UTC, so the curve time is the same number.
const stateNow = p => { const u = Date.now(); return stateAt(p, toLocal(p.tz, u), u); };
// "UTC−1" for the zone's offset at local time t.
// "UTC−2/UTC−1" when the zone changes between local times a and b.
const zoneSpan = (tz, a, b) => { const z0 = zoneLabel(tz, a), z1 = zoneLabel(tz, b); return z0 === z1 ? z0 : z0 + "/" + z1; };
const zoneLabel = (tz, t) => { const h = tzOffset(tz, t - tzOffset(tz, t)) / HOUR; return "UTC" + (h ? (h > 0 ? "+" : "−") + Math.abs(h) : ""); };

// ---------- Data: Iceland ----------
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

// Ports: Tafla II rows plus Þorlákshöfn (a main port with no secondary ports).
const mainIdByName = Object.fromEntries(Object.entries(MAIN_NAMES).map(([k, v]) => [v, k]));
const PORTS = [];
let refMain = null, refRow = null;
for (const r of LHG.ports) {
  if (r.main) { refMain = mainIdByName[r.name]; refRow = r; }
  PORTS.push({
    id: slug(r.name), name: r.name, on: ON[r.name] || "– " + r.name, lat: r.lat, lon: r.lon, main: !!r.main, c: "is", tz: "UTC", group: refMain,
    ref: refMain, refName: MAIN_NAMES[refMain], refFrom: FROM[refMain], refOn: ON[MAIN_NAMES[refMain]], refMeans: refRow.d, min: r.min,
    d: r.main ? [0, 0, 0, 0] : r.d, timeOnly: r.d.every(v => v == null)
  });
}
{
  const m = LHG.main.thorlakshofn;
  PORTS.push({ id: "thorlakshofn", name: "Þorlákshöfn", on: ON["Þorlákshöfn"], lat: m.lat, lon: m.lon, main: true, c: "is", tz: "UTC", group: "thorlakshofn",
               ref: "thorlakshofn", refName: "Þorlákshöfn", refMeans: null, min: 0, d: [0, 0, 0, 0], timeOnly: false });
}
// Use the more exact positions from Tafla I for the main ports.
for (const p of PORTS) if (p.main && LHG.main[p.ref]) { p.lat = LHG.main[p.ref].lat; p.lon = LHG.main[p.ref].lon; }

// ---------- Data: Faroe Islands and Greenland (DMI) ----------
const DMI_OK = !!window.DMI?.stations?.length;
if (DMI_OK) for (const s of DMI.stations) {
  PORTS.push({ id: s.id, name: s.name, on: "í " + s.name, lat: s.lat, lon: s.lon, c: s.c, tz: s.tz, group: s.g, dmi: true, lv: s.lv, ser: s.ser, min: 0 });
}

const COUNTRIES = {
  is: { tz: "UTC", dec: 1, home: "reykjavik", groups: ["reykjavik", "thorlakshofn", "isafjordur", "siglufjordur", "djupivogur"], bounds: [[63.3, -24.6], [66.6, -13.4]] },
  fo: { tz: "Atlantic/Faroe", dec: 2, home: "torshavn", groups: ["fo"] },
  gl: { tz: "America/Nuuk", dec: 1, home: "nuuk", groups: ["gl-s", "gl-m", "gl-n", "gl-e"] }
};
for (const c of ["fo", "gl"]) {
  const ps = PORTS.filter(p => p.c === c);
  if (!ps.length) { delete COUNTRIES[c]; continue; }
  COUNTRIES[c].bounds = [[Math.min(...ps.map(p => p.lat)), Math.min(...ps.map(p => p.lon))], [Math.max(...ps.map(p => p.lat)), Math.max(...ps.map(p => p.lon))]];
}

const H9 = 9 * HOUR;
// A gap is a missing event: two highs or two lows in a row, or (in LHG's tables) more than 9 hours between events.
// DMI's tables are complete; there long intervals are neap tides where DMI lists no small turning points.
const isGap = (p, a, b) => a.hi === b.hi || (!p.dmi && b.t - a.t > H9);
// Height correction (Tafla II): interpolate between the neap and spring differences by the tidal range
// at the main port (mean rise/fall to the neighbouring events). LHG gives no rule for this; the final answers
// of its worked examples come out the same (one intermediate low water differs by 0.1 m).
function correction(p, me, i) {
  if (p.main) return 0;
  const [sf, nf, nl, sl] = p.refMeans, d = p.d, e = me[i];
  const r = [me[i - 1], me[i + 1]].filter(n => n && !isGap(p, ...(n.t < e.t ? [n, e] : [e, n]))).map(n => Math.abs(n.h - e.h));
  const neap = nf - nl, spring = sf - sl;
  const range = r.length ? r.reduce((a, b) => a + b) / r.length : (neap + spring) / 2;
  const f = Math.min(1, Math.max(0, (range - neap) / (spring - neap)));
  const mix = (y0, y1) => y0 == null || y1 == null ? y0 ?? y1 ?? 0 : y0 + f * (y1 - y0);
  return e.hi ? mix(d[1], d[0]) : mix(d[2], d[3]);
}
const evCache = {};
function eventsFor(p) {
  if (p.dmi) return dmiFor(p).ev;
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
// DMI: turning points of the 10-minute prediction (nodes, with three shape terms each) and the official
// high and low waters among them (ev). See tools/dmi.mjs for the format.
const dmiCache = {};
function dmiFor(p) {
  if (dmiCache[p.id]) return dmiCache[p.id];
  const src = window.DMI_TIDES?.[p.c]?.[p.id];
  if (!src) return { nodes: [], ev: [] }; // not loaded yet
  const nodes = [];
  let m = DMI.t0 / MIN;
  for (const tok of src.split(";")) {
    const minor = tok[0] === "~", v = (minor ? tok.slice(1) : tok).split(" ").map(Number);
    m += v[0];
    // t: local time, for display; u: UTC, for the curve, which must not stretch when the clocks change.
    nodes.push({ t: toLocal(p.tz, m * MIN), u: m * MIN, h: v[1] / 100, c: [(v[2] || 0) / 100, (v[3] || 0) / 100, (v[4] || 0) / 100], off: !minor });
  }
  // Turning points alternate; the first is a high if it is above the next one that differs.
  let k = 1; while (k < nodes.length && nodes[k].h === nodes[0].h) k++;
  const firstHi = k < nodes.length && nodes[0].h > nodes[k].h;
  nodes.forEach((n, i) => n.hi = (i % 2 === 0) === firstHi);
  return dmiCache[p.id] = { nodes, ev: nodes.filter(n => n.off) };
}
// Points the curve is drawn through: DMI's turning points, or LHG's high and low waters.
const curveFor = p => p.dmi ? dmiFor(p).nodes : eventsFor(p);
// Index of the first event after time t (binary search), by local time t or by UTC u.
function nextIndex(ev, t, key = "t") {
  let lo = 0, hi = ev.length;
  while (lo < hi) { const m = (lo + hi) >> 1; if (ev[m][key] > t) hi = m; else lo = m + 1; }
  return lo;
}
// The curve is computed in UTC (DMI) so that a change of clocks does not bend it.
const curveKey = p => p.dmi ? "u" : "t";
const curveTime = (p, t) => p.dmi ? fromLocal(p.tz, t) : t;
// Water level at local time t: half cosine between a high and a low (Tafla III), plus DMI's shape terms.
// null where unknown, and for the local hour skipped when the clocks go forward (the chart breaks there).
function levelAt(p, t, nodes = curveFor(p)) {
  const u = curveTime(p, t);
  if (p.dmi && toLocal(p.tz, u) !== t) return null;
  return levelAtU(p, u, nodes);
}
// The same at curve time u: UTC for DMI places, local time (= UTC) in Iceland.
function levelAtU(p, u, nodes = curveFor(p), k = nextIndex(nodes, u, curveKey(p))) {
  if (k <= 0 || k >= nodes.length) return null;
  const a = nodes[k - 1], b = nodes[k], key = curveKey(p);
  if (isGap(p, a, b) || a.h == null) return null;
  const f = (u - a[key]) / (b[key] - a[key]);
  let v = a.h + (b.h - a.h) * (1 - Math.cos(Math.PI * f)) / 2;
  if (a.c) for (let q = 0; q < a.c.length; q++) v += a.c[q] * Math.sin((q + 1) * Math.PI * f);
  return v;
}
// rising: true/false, or null when unknown (outside the data, or in a gap in the tables).
// nextHi/nextLo stop at a gap: an event past a missing one is not the "next" one. gapAhead tells why one is missing.
// u: the same moment as curve time (UTC for DMI), so the hour that repeats when the clocks go back is read right.
function stateAt(p, t, u = curveTime(p, t)) {
  const ev = eventsFor(p), k = nextIndex(ev, u, curveKey(p));
  const gap = k > 0 && k < ev.length && isGap(p, ev[k - 1], ev[k]);
  let nextHi = null, nextLo = null, gapAhead = gap;
  for (let i = k; i < ev.length && !(nextHi && nextLo); i++) {
    if (i > k && isGap(p, ev[i - 1], ev[i])) { gapAhead = true; break; }
    if (ev[i].hi) nextHi ??= ev[i]; else nextLo ??= ev[i];
    if (gap) break; // inside the gap only the first event after it is sure to be the next of its kind
  }
  // Rising or falling follows the curve, so a small neap-tide turn that DMI does not list counts too.
  const nodes = curveFor(p), kn = nextIndex(nodes, u, curveKey(p));
  const rising = kn > 0 && kn < nodes.length && !gap ? nodes[kn].hi : null;
  return { rising, gap, gapAhead, level: levelAtU(p, u, nodes, kn), nextHi, nextLo };
}

// ---------- State ----------
const PHONE = matchMedia("(max-width: 600px)").matches;
const S = { country: null, port: null, start: 0, days: PHONE ? 1 : 2, month: null, followToday: true, followMonth: true };
const byId = Object.fromEntries(PORTS.map(p => [p.id, p]));
const isPort = id => typeof id === "string" && Object.hasOwn(byId, id);
const YEARS = [...new Set(Object.values(LHG.tables).flatMap(m => Object.keys(m).map(k => k.slice(0, 4))))].sort();
const listYears = ys => ys.length > 1 ? ys.slice(0, -1).join(", ") + " " + T.and + " " + ys.at(-1) : String(ys[0]);
const portsIn = c => PORTS.filter(p => p.c === c);
// The data of the open country: first and last event, and its months.
let DATA_START = 0, DATA_END = 0, monthKeys = [];
function setRange(c) {
  const evs = c === "is" ? Object.values(MAIN_EVENTS) : portsIn(c).map(eventsFor).filter(e => e.length);
  DATA_START = Math.min(...evs.map(e => e[0].t));
  DATA_END = Math.max(...evs.map(e => e.at(-1).t));
  monthKeys = [];
  for (let t = Date.UTC(new Date(DATA_START).getUTCFullYear(), new Date(DATA_START).getUTCMonth(), 1); t <= DATA_END; ) {
    const d = new Date(t); monthKeys.push(t);
    t = Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1);
  }
  dateIn.min = ymd(DATA_START); dateIn.max = ymd(DATA_END);
}
const countryNow = () => toLocal(COUNTRIES[S.country].tz, Date.now());

// ---------- Port picker ----------
const sel = document.getElementById("port");
function fillPortPicker() {
  sel.textContent = "";
  if (!S.country) return;
  for (const g0 of COUNTRIES[S.country].groups) {
    const g = el("optgroup", { label: T.groups[g0] });
    for (const p of PORTS.filter(p => p.group === g0)) g.append(el("option", { value: p.id, textContent: p.name }));
    sel.append(g);
  }
  if (S.port) sel.value = S.port.id;
  // Search: every place of the open country, typed or picked from the browser's suggestions.
  findList.textContent = "";
  for (const p of portsIn(S.country)) findList.append(el("option", { value: p.name }));
}
sel.addEventListener("change", () => selectPort(sel.value, true));
const find = document.getElementById("find"), findList = document.getElementById("find-list");
const fold = s => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ø/g, "o").replace(/æ/g, "ae").replace(/þ/g, "th").replace(/ð/g, "d");
find.addEventListener("input", () => {
  const q = fold(find.value.trim());
  if (!q) return;
  const ps = portsIn(S.country), p = ps.find(p => fold(p.name) === q) || (q.length >= 3 && ps.filter(p => fold(p.name).startsWith(q)).length === 1 ? ps.find(p => fold(p.name).startsWith(q)) : null);
  if (p) { find.value = ""; find.blur(); selectPort(p.id, true); }
});
find.addEventListener("keydown", e => {
  if (e.key !== "Enter") return;
  const q = fold(find.value.trim()), p = q && portsIn(S.country).find(p => fold(p.name).includes(q));
  if (p) { find.value = ""; find.blur(); selectPort(p.id, true); }
});

function selectPort(id, fromUser) {
  const p = isPort(id) ? byId[id] : byId[COUNTRIES[S.country || "is"].home];
  if (p.c !== S.country) return setCountry(p.c, p.id, fromUser);
  if (pendingCountry) { ++countryReq; pendingCountry = null; landStatus.textContent = ""; } // a place chosen while another country loads wins
  S.port = p;
  sel.value = p.id;
  // Pituffik and Danmarkshavn keep other time than Nuuk: "today" is the place's own day.
  if (S.followToday) S.start = clampStart(dayStart(nowAt(p)));
  if (S.followMonth) S.month = thisMonth();
  try { localStorage.setItem("port", p.id); localStorage.setItem("port-" + p.c, p.id); } catch (e) {}
  if (fromUser) history.replaceState(null, "", location.search + "#" + p.id);
  for (const a of langNav.children) a.href = langHref(a.lang); // keep the place when a link opens in a new tab
  renderDetail();
  highlightMarker();
  renderFavs();
  for (const tr of document.querySelectorAll("#all tbody tr[data-id]")) tr.classList.toggle("sel", tr.dataset.id === p.id);
}

// ---------- Countries ----------
const landNav = document.getElementById("lands");
const landStatus = document.getElementById("land-status");
const loadScript = src => new Promise((res, rej) => {
  const s = document.createElement("script");
  s.src = src; s.onload = res;
  s.onerror = () => { s.remove(); rej(new Error(src)); };
  document.head.append(s);
});
const storedPort = c => { try { const id = localStorage.getItem("port-" + c); if (isPort(id) && byId[id].c === c) return id; } catch (e) {} return COUNTRIES[c].home; };
let countryReq = 0, pendingCountry = null;
// Open a country (loading its tides first) and show one of its places.
async function setCountry(c, portId, fromUser) {
  const req = ++countryReq;
  landStatus.textContent = "";
  if (c !== "is" && !window.DMI_TIDES?.[c]) {
    pendingCountry = c;
    landStatus.textContent = T.loading;
    let ok = true;
    try { await loadScript(`dmi-${c}.js`); } catch (e) { ok = false; }
    if (req !== countryReq) return; // the user picked something else meanwhile
    pendingCountry = null;
    if (!ok || !window.DMI_TIDES?.[c]) {
      // Say why when we know (no connection), and offer to try again.
      landStatus.textContent = navigator.onLine === false ? T.loadFailOffline(T.countries[c]) : T.loadFail;
      const again = el("button", { type: "button", textContent: T.retry });
      again.onclick = () => setCountry(c, portId, fromUser);
      landStatus.append(again);
      return;
    }
    savedStatus();
    landStatus.textContent = "";
  } else pendingCountry = null;
  S.country = c; DEC = COUNTRIES[c].dec;
  { const u = new URL(location.href); if (c === "is") u.searchParams.delete("land"); else u.searchParams.set("land", c); if (u.href !== location.href) history.replaceState(null, "", u); }
  setRange(c);
  S.start = clampStart(dayStart(countryNow())); S.followToday = true;
  S.month = thisMonth(); S.followMonth = true;
  S.port = null;
  applyCountry();
  fillPortPicker(); fillMonthPicker(); placeMarkers();
  selectPort(isPort(portId) && byId[portId].c === c ? portId : COUNTRIES[c].home, fromUser);
  renderAll(); updateMarkers(); highlightMarker();
}
// Texts that depend on the country.
function applyCountry() {
  const c = S.country;
  if (!c) return;
  document.body.dataset.land = c; // print: the DMI credit goes with DMI tables
  for (const a of landNav.children) a.setAttribute("aria-current", String(a.dataset.land === c));
  const n = portsIn(c).length;
  document.getElementById("site-title").textContent = T.titles[c];
  document.getElementById("subtitle").textContent = T.subtitle(n, c);
  document.querySelector('meta[name=description]').content = T.description(n, c);
  document.getElementById("all-title").textContent = T.allTitles[c];
  const about = c === "is" ? T.about(listYears(YEARS)) : T.aboutDmi(c, listYears(DMI.years), T.fullDate(Date.parse(DMI.fetched)));
  document.getElementById("about-text").innerHTML = about; // trusted text from i18n.js (donation and contact are in the footer)
  document.querySelector('link[rel=canonical]').href = canonical();
  // Language versions of this country's page.
  const base = "https://sjavarfoll.jaa.is/" + (c === "is" ? "" : "?land=" + c);
  for (const l of document.querySelectorAll('link[rel=alternate][hreflang]')) {
    const h = l.hreflang;
    l.href = h === "x-default" ? base : base + (c === "is" ? "?" : "&") + "lang=" + h;
  }
}
// The address search engines should list for this page: the country and the language, when the address names them.
function canonical() {
  const q = new URLSearchParams(location.search), u = new URLSearchParams();
  if (S.country && S.country !== "is") u.set("land", S.country);
  if (q.has("lang")) u.set("lang", LANG);
  const q2 = u.toString();
  return "https://sjavarfoll.jaa.is/" + (q2 ? "?" + q2 : "");
}

// ---------- Detail ----------
// keepChart: the minute refresh leaves the chart alone while the pointer reads it.
function renderDetail(keepChart = false) {
  const p = S.port, now = nowAt(p);
  // Before a place is picked (as search engines see the page) the title names the whole site.
  document.title = location.hash ? T.docTitle(p) : T.homeTitle(portsIn(p.c).length, p.c);
  document.getElementById("p-title").textContent = T.portTitle(p);
  // Position in degrees and whole minutes (rounding the minutes first, so 59.99′ becomes the next degree).
  const dm = v => { const m = Math.round(Math.abs(v) * 60); return `${Math.floor(m / 60)}°${String(m % 60).padStart(2, "0")}′`; };
  const pos = `${dm(p.lat)}N, ${dm(p.lon)}${T.W}`;
  // Winter and summer time of the place (most of the year it is one of them).
  const y0 = Date.UTC(new Date(now).getUTCFullYear(), 0, 15), zone = zoneSpan(p.tz, y0, y0 + 181 * DAY);
  let ref;
  if (p.dmi) ref = T.refDmi(p, zone, p.ser) + " ";
  else {
    ref = (p.main ? T.refMain : T.refSecondary(p, T.offset(p.min))) + " ";
    if (p.timeOnly) ref += T.timeOnly + " ";
  }
  document.getElementById("p-ref").textContent = ref + pos;

  const st = stateNow(p);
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
      el("div", { className: "d" }, el("b", { textContent: relDay(e.t, now) }), e.h != null ? " · " + num(e.h) + " m" : "")));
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
const clampStart = t => Math.max(dayStart(DATA_START), Math.min(dayStart(DATA_END) - (S.days - 1) * DAY, t));
const setStart = t => {
  S.start = clampStart(t);
  S.followToday = S.start === clampStart(dayStart(nowAt(S.port)));
  renderRange();
};
dateIn.addEventListener("change", () => { const t = Date.parse(dateIn.value + "T00:00:00Z"); if (!isNaN(t)) setStart(t); });
dateIn.addEventListener("blur", () => { dateIn.value = ymd(S.start); });
// Step a day; if the button becomes disabled, keep keyboard focus on something usable.
const stepDay = (k, btn) => { setStart(S.start + k * DAY); if (btn.disabled) dateIn.focus(); };
document.getElementById("prev").onclick = ev => stepDay(-1, ev.currentTarget);
document.getElementById("next").onclick = ev => stepDay(1, ev.currentTarget);
document.getElementById("today").onclick = () => setStart(dayStart(nowAt(S.port)));
for (const b of document.querySelectorAll(".seg button")) b.onclick = () => {
  const follow = S.followToday; // a clamp near the end of the data must not switch following on or off
  S.days = +b.dataset.days; setStart(follow ? dayStart(nowAt(S.port)) : S.start); S.followToday = follow;
};

function renderRange(keepChart = false) {
  if (document.activeElement !== dateIn) dateIn.value = ymd(S.start);
  document.getElementById("prev").disabled = S.start <= dayStart(DATA_START);
  document.getElementById("next").disabled = S.start >= clampStart(Infinity);
  for (const b of document.querySelectorAll(".seg button")) b.setAttribute("aria-pressed", String(+b.dataset.days === S.days));
  // The hint about reading the curve only makes sense where there is a curve.
  document.getElementById("chart-note-hint").hidden = S.port.timeOnly;
  // The zone of the days shown: summer or winter time, both when the clocks change in between.
  const p = S.port;
  document.getElementById("chart-note-text").textContent = p.dmi ? T.chartNoteDmi(zoneSpan(p.tz, S.start, S.start + S.days * DAY - MIN)) : T.chartNote;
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
  const all = eventsFor(p), curve = curveFor(p), now = nowAt(p);
  const ev = all.filter(e => e.t >= t0 - 8 * HOUR && e.t <= t1 + 8 * HOUR);
  const inside = ev.filter(e => e.t >= t0 && e.t < t1);
  if (!inside.length) { box.append(el("p", { textContent: T.noTables })); return; }

  // Draw at the box's own width on narrow screens, so the text keeps its size instead of shrinking.
  const bw = box.clientWidth || 780, W = bw < 600 ? Math.max(300, Math.round(bw)) : 780;
  const H = W < 600 ? 280 : 310, L = 46, R = 12, TOP = 46, B = 36, pw = W - L - R, ph = H - TOP - B;
  const timeOnly = p.timeOnly;
  // Height scale from the curve's turning points in view (DMI's small ones included).
  const hs = timeOnly ? [0, 1] : curve.filter(e => e.t >= t0 - 8 * HOUR && e.t <= t1 + 8 * HOUR).map(e => e.h);
  // Round the scale to 0.5 m, or finer where the tide is small (the Faroes).
  const span = Math.max(...hs) - Math.min(0, ...hs);
  const u = p.c === "is" || span > 1.5 ? 0.5 : span > 0.6 ? 0.25 : 0.1;
  const lo = timeOnly ? 0 : Math.floor(Math.min(0, ...hs) / u + 1e-9) * u;
  const hiV = timeOnly ? 1 : Math.ceil(Math.max(...hs) / u - 1e-9) * u + u;
  const x = t => L + (t - t0) / (t1 - t0) * pw;
  const y = v => TOP + (hiV - v) / (hiV - lo) * (ph - 30);
  const svg = sv("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": T.chartAria(p, t0, days) });

  const gstep = hiV - lo > 4 ? 1 : u;
  if (!timeOnly) for (let v = Math.ceil(lo / gstep - 1e-9) * gstep; v <= hiV + 1e-9; v += gstep) {
    svg.append(sv("line", { x1: L, x2: W - R, y1: y(v), y2: y(v), class: "grid" }),
               sv("text", { x: L - 8, y: y(v) + 4, class: "axis", "text-anchor": "end" }, num(v, u < 0.5 ? (u < 0.25 ? 1 : 2) : 1) + " m"));
  }
  const hourStep = days === 1 || (days === 2 && W >= 600) ? 6 : days <= 3 ? 12 : 0;
  const narrow = W < 600 && days > 1; // two or more days on a phone: shorter labels
  for (let d = 0; d < days; d++) {
    const t = t0 + d * DAY;
    if (d) svg.append(sv("line", { x1: x(t), x2: x(t), y1: TOP - 28, y2: TOP + ph, class: "dayline" }));
    svg.append(sv("text", { x: x(t) + 6, y: TOP - 16, class: "dayname" }, days <= 2 && !narrow ? longDay(t) : T.shortDay(t)));
  }
  if (hourStep) for (let t = t0; t <= t1; t += hourStep * HOUR) {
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
    for (let t = t0; t <= t1; t += step) { const v = levelAt(p, t, curve); if (v == null) flush(); else seg.push([x(t), y(v)]); }
    flush();
    svg.append(sv("path", { d: path, class: "line" }));
  }

  if (now >= t0 && now <= t1) {
    const nx = x(now), v = timeOnly ? null : levelAt(p, now, curve);
    svg.append(sv("line", { x1: nx, x2: nx, y1: TOP, y2: TOP + ph, class: "nowline" }));
    if (v != null) svg.append(sv("circle", { cx: nx, cy: y(v), r: 6, class: "now" }));
    const right = nx > W - R - 60;
    // Put the label at the bottom when a high-water label is close by at the top.
    // First height where the label's box does not hit a high/low water label (time + height, about ±28 px wide).
    const w = T.now.length * 8.5, [a, b] = right ? [nx - 8 - w, nx - 8] : [nx + 8, nx + 8 + w];
    const boxes = days > 3 || (narrow && days > 2) ? [] : inside.map(e => {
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
    if (days > 3 || (narrow && days > 2)) continue;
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
      const v = levelAt(p, t, curve);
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
function fillMonthPicker() {
  monthSel.textContent = "";
  for (const t of monthKeys) { const m = T.monthYear(t); monthSel.append(el("option", { value: t, textContent: m[0].toUpperCase() + m.slice(1) })); }
  if (S.month != null) monthSel.value = S.month;
}
// The month of today, within the data. The table follows it until the user picks another month.
const thisMonth = () => {
  const n = new Date(S.port ? nowAt(S.port) : countryNow()), m = Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), 1);
  return monthKeys.includes(m) ? m : m > monthKeys.at(-1) ? monthKeys.at(-1) : monthKeys[0];
};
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
  // The month's own zone (summer or winter time), also on paper.
  document.getElementById("m-title").textContent = T.monthTitle(p, T.monthYear(m0)) + (p.dmi ? " (" + zoneSpan(p.tz, m0, m1 - MIN) + ")" : "");
  const ev = eventsFor(p).filter(e => e.t >= m0 && e.t < m1);
  const tbl = document.getElementById("m-table");
  tbl.textContent = "";
  const perDay = {};
  for (const e of ev) { const d = dayStart(e.t); perDay[d] = (perDay[d] || 0) + 1; }
  const maxPerDay = Math.max(4, ...Object.values(perDay));
  tbl.append(el("thead", {}, el("tr", {}, el("th", { textContent: T.dayCol }), el("th", { colSpan: maxPerDay, textContent: T.evHead }))));
  const body = el("tbody");
  const today = dayStart(nowAt(p));
  for (let t = m0; t < m1; t += DAY) {
    const list = ev.filter(e => e.t >= t && e.t < t + DAY);
    const tr = el("tr", { className: t === today ? "today" : t < today ? "past" : "" });
    tr.append(el("th", { scope: "row", textContent: T.shortDay(t) }));
    for (let i = 0; i < maxPerDay; i++) {
      const e = list[i];
      const td = el("td", { className: "ev" + (e?.hi ? " hi" : ""), title: e ? (e.hi ? T.HW : T.LW) : "" });
      if (e) td.append(el("span", { className: "mk", textContent: e.hi ? "▲ " : "▼ " }),
                       el("span", { className: "sr", textContent: (e.hi ? T.HW : T.LW) + " " }),
                       hm(e.t) + " " + (e.h != null ? num(e.h) : e.hi ? T.hw : T.lw));
      tr.append(td);
    }
    body.append(tr);
  }
  tbl.append(body);
  tbl.setAttribute("aria-label", T.monthAria(p));
}

// ---------- Tafla II details, or DMI's reference levels ----------
function renderDiff() {
  const p = S.port, t = document.getElementById("p-diff");
  t.textContent = "";
  document.getElementById("t2-title").textContent = p.dmi ? T.levelsTitle : T.table2;
  const tb = el("tbody");
  if (p.dmi) {
    t.append(el("thead", {}, el("tr", {}, el("th", { textContent: "" }), el("th", { textContent: T.lvCol }))));
    // DMI's spring levels come from the two main constituents only; where the tide is mixed they fall
    // inside the mean levels (Tórshavn, Uummannaq) and would mislead, so those rows are left out.
    for (const k of ["HAT", "MHWS", "MHW", "MSL", "MLW", "MLWS", "LAT"]) {
      if ((k === "MHWS" && p.lv.MHWS <= p.lv.MHW) || (k === "MLWS" && p.lv.MLWS >= p.lv.MLW)) continue;
      const v = k === "LAT" ? 0 : p.lv[k] / 100;
      tb.append(el("tr", {}, el("th", { textContent: T.lvNames[k] }), el("td", { textContent: num(v) + " m" })));
    }
    t.append(tb);
    return;
  }
  t.append(el("thead", {}, el("tr", {}, el("th", { textContent: "" }), ...T.diffCols.map((c, i) => el("th", { textContent: c, title: T.diffColsTitle[i] })))));
  const row = (label, vals, fmt) => tb.append(el("tr", {}, el("th", { textContent: label }), ...vals.map(v => el("td", { textContent: v == null ? "–" : fmt(v) + " m" }))));
  const n1 = v => num(v, 1);
  if (p.main && p.refMeans) row(T.meanAt(p), p.refMeans, n1);
  else if (p.main) tb.append(el("tr", {}, el("td", { colSpan: 5, textContent: T.thorNote })));
  else {
    row(T.diffFrom(p), p.d, signed);
    row(T.meanAt(p, true), p.refMeans, n1);
    if (!p.timeOnly) row(T.meanAt(p), p.refMeans.map((v, i) => v + p.d[i]), n1);
    tb.append(el("tr", {}, el("th", { textContent: T.timeDiff }), el("td", { colSpan: 4, textContent: T.timeDiffText(p, T.offset(p.min)) })));
  }
  t.append(tb);
}

// ---------- All ports, now ----------
function renderAll() {
  if (!S.country) return;
  const c = S.country, cnow = countryNow(), tb = document.querySelector("#all tbody");
  // In Greenland a few places keep other time: name the zone of the time shown.
  document.getElementById("all-time").textContent = T.allTime(cnow, hm(cnow), c === "is" ? "" : " (" + zoneLabel(COUNTRIES[c].tz, cnow) + ")", c === "is");
  const focusId = document.activeElement?.closest?.("#all") ? document.activeElement.dataset.id : null;
  tb.textContent = "";
  for (const g of COUNTRIES[c].groups) {
    tb.append(el("tr", { className: "grp" }, el("td", { colSpan: 4, textContent: T.groups[g] })));
    for (const p of PORTS.filter(p => p.group === g)) {
      const now = nowAt(p), st = stateNow(p);
      const when = t => { const d = (dayStart(t) - dayStart(now)) / DAY; return d === 0 ? "" : " (" + (d === 1 ? T.tomorrow.toLowerCase() : T.shortDay(t)) + ")"; };
      const cell = e => e ? `${hm(e.t)}${e.h != null ? " · " + num(e.h) + " m" : ""}${when(e.t)}` : "–";
      const link = el("a", { href: "#" + p.id, textContent: p.name + (p.main ? " ●" : "") });
      const otherZone = p.tz !== COUNTRIES[c].tz ? el("span", { className: "muted", textContent: " (" + zoneLabel(p.tz, now) + ")" }) : "";
      link.dataset.id = p.id;
      const tr = el("tr", { className: p === S.port ? "sel" : "" },
        el("th", { scope: "row" }, link, otherZone),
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
let map = null, mapAttr = "", markerLayer = null, userMoved = false, fitting = false;
const markers = {}, hits = {};
// Touch screens: one finger scrolls the page, two fingers move and zoom the map; a tap shows the place first.
const TOUCH = matchMedia("(pointer: coarse)").matches;
// Fit the open country, and fit again when the map box changes size (two-column layout, rotated tablet),
// until the user has moved or zoomed the map themselves.
function fitMap() {
  if (!map || !S.country) return;
  fitting = true;
  map.fitBounds(COUNTRIES[S.country].bounds, { animate: false, padding: S.country === "is" ? [0, 0] : [24, 24] });
  fitting = false;
}
function initMap() {
  if (!window.L) { document.getElementById("map").textContent = T.mapFail + " " + T.useList; return; }
  map = L.map("map", { scrollWheelZoom: false, zoomSnap: 0.25, dragging: !TOUCH });
  if (TOUCH) twoFingerHint();
  map.setView([64.9, -19], 5);
  map.on("dragstart zoomstart", () => { if (!fitting) userMoved = true; });
  if (window.ResizeObserver) new ResizeObserver(() => { map.invalidateSize({ animate: false }); if (!userMoved) fitMap(); }).observe(map.getContainer());
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 13 }).addTo(map);
  langMap();
  addCoast();
  // Touch: a tap opens the nearest place, or lists the places when several are close together.
  if (TOUCH) map.on("click", e => {
    const near = portsIn(S.country).map(p => [p, map.latLngToContainerPoint([p.lat, p.lon]).distanceTo(e.containerPoint)])
      .filter(([, d]) => d <= 26).sort((a, b) => a[1] - b[1]).map(([p]) => p);
    if (near.length) placePopup(near);
  });
  // The buttons in a place's popup.
  map.on("popupopen", e => {
    for (const b of e.popup.getElement()?.querySelectorAll("button.go") || []) b.onclick = ev => {
      L.DomEvent.stop(ev);
      if (b.classList.contains("pick-one")) return setTimeout(() => placePopup([byId[b.dataset.id]]));
      map.closePopup(); showPort(b.dataset.id);
    };
  });
}
// One place: its state and a "Show tides" button. Several close together: a button for each.
function placePopup(ps) {
  const html = ps.length === 1 ? placeInfo(ps[0]) + `<br><button type="button" class="go" data-id="${ps[0].id}">${T.showTides}</button>`
    : ps.slice(0, 5).map(p => `<button type="button" class="go pick-one" data-id="${p.id}">${p.name}</button>`).join("");
  L.popup({ closeButton: false, autoPanPaddingTopLeft: [64, 16], autoPanPaddingBottomRight: [16, 32], className: "port-pop" })
    .setLatLng([ps[0].lat, ps[0].lon]).setContent(html).openOn(map);
}
// A simple coastline under the map tiles. Online the tiles cover it; offline (tiles missing) it still shows
// land and sea so the places can be found and tapped. Loaded after the page, and saved for offline by sw.js.
function addCoast() {
  map.createPane("coast").style.zIndex = 150; // below the tiles (200)
  const draw = () => {
    if (typeof COAST === "undefined") return; // a top-level const is not on window
    const rings = COAST.map(f => { const r = []; for (let i = 0; i < f.length; i += 2) r.push([f[i], f[i + 1]]); return [r]; }); // one polygon per island
    L.polygon(rings, { pane: "coast", renderer: L.canvas({ pane: "coast" }), interactive: false,
      color: "#8c9ba3", weight: 1, fillColor: "#f2efe9", fillOpacity: 1 }).addTo(map);
  };
  const sc = document.createElement("script");
  sc.src = "coast.js"; sc.onload = draw;
  document.body.append(sc);
}
// A one-finger swipe on the map scrolls the page; say briefly how to move the map instead.
function twoFingerHint() {
  const box = map.getContainer(), hint = el("div", { className: "map-hint", hidden: true });
  box.append(hint);
  // Only a mostly sideways one-finger swipe (an attempt to move the map) shows it, and at most twice a visit;
  // an up or down swipe just scrolls the page as people expect.
  let timer = 0, start = null, shown = 0;
  box.addEventListener("touchstart", e => { start = e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true });
  box.addEventListener("touchmove", e => {
    if (e.touches.length !== 1 || start == null || shown >= 2) return;
    const dx = Math.abs(e.touches[0].clientX - start[0]), dy = Math.abs(e.touches[0].clientY - start[1]);
    if (dx < 24 || dx < dy * 1.5) return;
    start = null; shown++;
    hint.textContent = T.mapTwoFingers; hint.hidden = false;
    clearTimeout(timer); timer = setTimeout(() => { hint.hidden = true; }, 1600);
  }, { passive: true });
  box.addEventListener("touchstart", e => { if (e.touches.length > 1) hint.hidden = true; }, { passive: true });
}
// Names on the map: Iceland's five standard ports and the main towns elsewhere, on the side with room.
const LABELS = { reykjavik: "left", isafjordur: "right", siglufjordur: "right", djupivogur: "left", thorlakshofn: "right",
  torshavn: "right", klaksvik: "right", nuuk: "right", sisimiut: "right", ilulissat: "right", qaqortoq: "right", tasiilaq: "right", upernavik: "right" };
// The open country's places on the map. Each place has a visible dot and a larger invisible hit area on top,
// so a finger can hit it; the five standard ports in Iceland carry their names.
function placeMarkers() {
  if (!map) return;
  markerLayer?.remove();
  for (const k in markers) delete markers[k];
  for (const k in hits) delete hits[k];
  markerLayer = L.layerGroup().addTo(map);
  const ports = portsIn(S.country);
  for (const p of ports) {
    const m = L.circleMarker([p.lat, p.lon], { radius: p.main ? 9 : 6.5, weight: 2, fillOpacity: .9, interactive: false }).addTo(markerLayer);
    if (LABELS[p.id]) m.bindTooltip(p.name.replace(/ \(.*\)$/, ""), { permanent: true, direction: LABELS[p.id], offset: [LABELS[p.id] === "left" ? -10 : 10, 0], className: "port-label", interactive: false });
    markers[p.id] = m;
  }
  // Mouse: an invisible hit area on each dot with a tooltip. Touch uses the map's own tap (initMap).
  if (!TOUCH) for (const p of ports) {
    const h = L.circleMarker([p.lat, p.lon], { radius: 10, stroke: false, fill: true, fillOpacity: 0 }).addTo(markerLayer);
    h.bindTooltip("", { direction: "top", offset: [0, -6] });
    // On a single-column layout the details are below the map, so scroll to them.
    h.on("click", () => matchMedia("(min-width: 1150px)").matches ? selectPort(p.id, true) : showPort(p.id));
    hits[p.id] = h;
  }
  userMoved = false;
  fitMap();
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
  if (!map || !S.country) return;
  const css = getComputedStyle(document.documentElement);
  const rise = css.getPropertyValue("--rise").trim(), fall = css.getPropertyValue("--fall").trim();
  for (const p of portsIn(S.country)) {
    const st = stateNow(p), m = markers[p.id];
    if (!m) continue;
    m.setStyle({ fillColor: st.rising == null ? "#8a969e" : st.rising ? rise : fall, color: p === S.port ? "#111" : "#fff" });
    hits[p.id]?.setTooltipContent(placeInfo(p));
  }
}
// A place's name, state now and both next tides, for the map's tooltip and popup.
function placeInfo(p) {
  const now = nowAt(p), st = stateNow(p);
  const when = t => dayStart(t) === dayStart(now) ? "" : " (" + (dayStart(t) === dayStart(now) + DAY ? T.tomorrow.toLowerCase() : T.shortDay(t)) + ")";
  return `<b>${p.name}</b><br>${st.rising == null ? (st.gap ? T.gap : "–") : st.rising ? T.risingLong : T.fallingLong}${st.level != null ? ", " + num(st.level) + " m" : ""}` +
    [st.nextHi, st.nextLo].filter(Boolean).sort((a, b) => a.t - b.t).map(e => `<br>${e.hi ? T.HW : T.LW} ${at(e.t)}${when(e.t)}`).join("") +
    (st.gapAhead && !(st.nextHi && st.nextLo) ? `<br>${st.nextHi ? T.LW : T.HW}: ${T.gapShort.toLowerCase()}` : "");
}
function highlightMarker() {
  if (!map || !S.port) return;
  for (const [id, m] of Object.entries(markers)) m.setStyle({ color: id === S.port.id ? "#111" : "#fff", weight: id === S.port.id ? 3 : 2 });
  markers[S.port.id]?.bringToFront();
  for (const h of Object.values(hits)) h.bringToFront(); // hit areas stay on top of the dots
}

// ---------- Language ----------
const langNav = document.getElementById("langs"), langMenu = document.getElementById("langmenu");
// The language menu closes on a click outside it or on Escape.
document.addEventListener("click", e => { if (langMenu.open && !langMenu.contains(e.target)) langMenu.open = false; });
langMenu.addEventListener("keydown", e => { if (e.key === "Escape" && langMenu.open) { langMenu.open = false; langMenu.querySelector("summary").focus(); } });
// Flags as small inline SVGs (flag emoji show as plain letters on Windows). English uses the UK flag.
const nordic = (w, h, bg, cross, inner, x) => `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true"><rect width="${w}" height="${h}" fill="${bg}"/>` +
  `<path d="M${x + 2} 0v${h}M0 ${h / 2}h${w}" stroke="${cross}" stroke-width="4"/><path d="M${x + 2} 0v${h}M0 ${h / 2}h${w}" stroke="${inner}" stroke-width="2"/></svg>`;
const GREENLAND = `<svg viewBox="0 0 18 12" aria-hidden="true"><rect width="18" height="6" fill="#fff"/><rect y="6" width="18" height="6" fill="#d00c33"/>` +
  `<path d="M3 6a4 4 0 0 1 8 0z" fill="#d00c33"/><path d="M3 6a4 4 0 0 0 8 0z" fill="#fff"/></svg>`;
const FLAGS = {
  is: nordic(25, 18, "#02529c", "#fff", "#dc1e35", 7),
  nb: nordic(22, 16, "#ba0c2f", "#fff", "#00205b", 6),
  fo: nordic(22, 16, "#fff", "#005eb8", "#ef303e", 6),
  en: `<svg viewBox="0 0 60 30" aria-hidden="true"><rect width="60" height="30" fill="#012169"/><path d="M0 0L60 30M60 0L0 30" stroke="#fff" stroke-width="6"/>` +
      `<path d="M0 0L60 30M60 0L0 30" stroke="#c8102e" stroke-width="2"/><path d="M30 0v30M0 15h60" stroke="#fff" stroke-width="10"/><path d="M30 0v30M0 15h60" stroke="#c8102e" stroke-width="6"/></svg>`,
  de: `<svg viewBox="0 0 5 3" aria-hidden="true"><rect width="5" height="1" fill="#000"/><rect y="1" width="5" height="1" fill="#dd0000"/><rect y="2" width="5" height="1" fill="#ffce00"/></svg>`,
  da: `<svg viewBox="0 0 37 28" aria-hidden="true"><rect width="37" height="28" fill="#c8102e"/><path d="M14 0v28M0 14h37" stroke="#fff" stroke-width="4"/></svg>`,
  fr: `<svg viewBox="0 0 3 2" aria-hidden="true"><rect width="1" height="2" fill="#002395"/><rect x="1" width="1" height="2" fill="#fff"/><rect x="2" width="1" height="2" fill="#ed2939"/></svg>`
};
const LAND_FLAGS = { is: FLAGS.is, fo: FLAGS.fo, gl: GREENLAND };
const langHref = code => "?" + (S.port && S.port.c !== "is" ? "land=" + S.port.c + "&" : "") + "lang=" + code + (S.port ? "#" + S.port.id : "");
const plainClick = ev => !(ev.button || ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey);
function buildNavs() {
  // Languages
  langNav.textContent = "";
  for (const [code, label] of LANGS) {
    const a = el("a", { href: langHref(code), lang: code }, el("span", { className: "flag", innerHTML: FLAGS[code] }), label); // trusted static SVG
    a.setAttribute("aria-current", String(code === LANG));
    a.onclick = ev => { if (!plainClick(ev)) return; ev.preventDefault(); langMenu.open = false; setLang(code, true); langMenu.querySelector("summary").focus(); };
    langNav.append(a);
  }
  // Countries
  landNav.textContent = "";
  landNav.setAttribute("aria-label", T.countryNav);
  for (const c of Object.keys(COUNTRIES)) {
    const a = el("a", { href: "?" + (c === "is" ? "" : "land=" + c + "&") + "lang=" + LANG }, el("span", { className: "flag", innerHTML: LAND_FLAGS[c] }), T.countries[c]);
    a.dataset.land = c;
    a.setAttribute("aria-current", String(c === S.country));
    a.onclick = ev => { if (!plainClick(ev)) return; ev.preventDefault(); if (c !== (pendingCountry ?? S.country)) setCountry(c, storedPort(c), true); };
    landNav.append(a);
  }
}
function pickLang() {
  const q = new URLSearchParams(location.search).get("lang");
  // Swedes read Norwegian easily; Greenlanders get Danish (no Greenlandic yet).
  const norm = c => { c = (c || "").toLowerCase().split("-")[0]; return ["no", "nn", "sv"].includes(c) ? "nb" : c === "kl" ? "da" : c; };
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
  buildNavs();
  langNav.setAttribute("aria-label", T.language);
  // The menu button: the current language's flag and code.
  const now = document.getElementById("lang-now");
  now.innerHTML = `<span class="flag">${FLAGS[code]}</span>${code === "nb" ? "NO" : code.toUpperCase()}<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`; // trusted static SVG
  now.setAttribute("aria-label", T.language + ": " + LANGS.find(l => l[0] === code)[1]);
  for (const n of document.querySelectorAll("[data-t-ph]")) n.placeholder = T[n.dataset.tPh];
  for (const n of document.querySelectorAll("[data-t]")) n.textContent = T[n.dataset.t];
  for (const n of document.querySelectorAll("[data-t-html]")) n.innerHTML = T[n.dataset.tHtml]; // trusted texts from i18n.js
  for (const n of document.querySelectorAll("[data-t-aria]")) n.setAttribute("aria-label", T[n.dataset.tAria]);
  document.querySelectorAll(".seg button").forEach((b, i) => b.textContent = T.days[i]);
  if (DMI_OK) document.getElementById("footer-dmi").innerHTML = T.footerDmi(T.fullDate(Date.parse(DMI.fetched))); // trusted text
  const head = document.getElementById("all-head");
  head.textContent = ""; head.append(...T.allCols.map(c => el("th", { textContent: c })));
  applyCountry();
  fillPortPicker(); fillMonthPicker(); langMap();
  if (S.port) { renderDetail(); renderAll(); updateMarkers(); highlightMarker(); renderFavs(); }
  savedStatus();
}

// ---------- Offline and home screen ----------
// sw.js keeps the site and tables on the device so they also work with no signal.
if ("serviceWorker" in navigator && location.protocol !== "file:")
  window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
// Android, and Chrome or Edge on computers, can install the site as an app: show our own button for it.
// (Safari on iPhone and iPad has no such feature; there the instructions and the tip below apply.)
{
  let ask = null;
  const row = document.getElementById("install-row");
  window.addEventListener("beforeinstallprompt", e => { ask = e; row.hidden = false; });
  window.addEventListener("appinstalled", () => { ask = null; row.hidden = true; });
  document.getElementById("install-btn").onclick = async () => {
    if (!ask) return;
    const e = ask;
    ask = null; row.hidden = true; // the browser allows each prompt to be used once
    e.prompt();
    try { await e.userChoice; } catch (err) {}
  };
}
// iPhone and iPad have no install button, so show once how to add the site to the Home Screen.
{
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  const added = navigator.standalone || matchMedia("(display-mode: standalone)").matches;
  let seen = false;
  try { seen = !!localStorage.getItem("install-tip"); } catch (e) {}
  const tip = document.getElementById("install-tip");
  if (ios && !added && !seen) tip.hidden = false;
  document.getElementById("install-close").onclick = () => {
    tip.hidden = true;
    try { localStorage.setItem("install-tip", "1"); } catch (e) {}
  };
}

// "All of … now", the month table and Table II are folded until clicked; the browser remembers which were left open.
// Offline steps: show only the visitor's own kind of device (iPhone/iPad, Android or computer) until asked for the rest.
{
  const ua = navigator.userAgent, sec = document.getElementById("offline");
  sec.dataset.os = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? "ios" : /Android/.test(ua) ? "android" : "pc";
  document.getElementById("os-all").onclick = () => { sec.dataset.os = "all"; };
}
for (const btn of document.querySelectorAll("button.fold")) {
  const body = document.getElementById(btn.getAttribute("aria-controls")), key = btn.dataset.key || "all-open";
  const show = open => { btn.setAttribute("aria-expanded", open); body.hidden = !open; };
  try { show(localStorage.getItem(key) === "1"); } catch (e) {}
  btn.onclick = () => {
    const open = btn.getAttribute("aria-expanded") !== "true";
    show(open);
    try { localStorage.setItem(key, open ? "1" : "0"); } catch (e) {}
  };
}

// ---------- My places ----------
// Places the user starred, kept in this browser only, shown as quick buttons with the next high water.
const favBtn = document.getElementById("fav"), favNav = document.getElementById("favs");
const getFavs = () => { try { const f = JSON.parse(localStorage.getItem("favs") || "[]"); return Array.isArray(f) ? f.filter(isPort) : []; } catch (e) { return []; } };
const setFavs = f => { try { localStorage.setItem("favs", JSON.stringify(f)); } catch (e) {} };
favBtn.onclick = () => {
  if (!S.port) return;
  const f = getFavs(), i = f.indexOf(S.port.id);
  if (i >= 0) f.splice(i, 1); else f.push(S.port.id);
  setFavs(f); renderFavs();
};
function renderFavs() {
  const f = getFavs();
  favBtn.setAttribute("aria-pressed", String(!!S.port && f.includes(S.port.id)));
  favNav.textContent = "";
  favNav.hidden = !f.length;
  for (const id of f) {
    const p = byId[id], st = stateNow(p), now = nowAt(p), e = st.nextHi;
    const b = el("button", { type: "button" }, p.name,
      el("span", { textContent: e ? T.hw + " " + hm(e.t) + (dayStart(e.t) === dayStart(now) ? "" : " " + T.shortDay(e.t)) : "–" }));
    b.setAttribute("aria-current", String(p === S.port));
    b.onclick = () => showPort(id);
    favNav.append(b);
  }
}

// ---------- Saved for offline ----------
// Which countries' tables are in the site's offline store (sw.js), so a sailor knows before leaving harbour.
async function savedStatus() {
  const out = document.getElementById("saved");
  if (!("caches" in window) || !navigator.serviceWorker?.controller) { out.textContent = ""; return; }
  try {
    const has = async f => !!(await caches.match(new URL(f, location.href).href));
    const files = { is: "data.js", fo: "dmi-fo.js", gl: "dmi-gl.js" };
    const ok = [], missing = [];
    for (const c of Object.keys(COUNTRIES)) (await has(files[c]) ? ok : missing).push(T.countries[c]);
    out.textContent = !ok.length ? T.savedNone : T.savedYes(listYears(ok)) + missing.map(n => " " + T.savedNot(n)).join("");
  } catch (e) { out.textContent = ""; }
}
navigator.serviceWorker?.addEventListener("controllerchange", () => setTimeout(savedStatus, 1500));
window.addEventListener("load", () => setTimeout(savedStatus, 2500));

// The chart is drawn for the width of its box: draw it again when that changes (phone turned sideways).
{
  let w = 0, t = 0;
  new ResizeObserver(([e]) => {
    const nw = Math.round(e.contentRect.width);
    if (!S.port || Math.abs(nw - w) < 8) return;
    w = nw; clearTimeout(t); t = setTimeout(() => renderRange(chartHover), 120);
  }).observe(document.getElementById("chart"));
}

// ---------- Start ----------
document.getElementById("print").onclick = () => window.print();
setLang(pickLang(), false);
initMap();
{
  // A place in the address wins, then ?land=, then the last place seen; a Faroese reader starts in the Faroes.
  const hashId = location.hash.slice(1), land = new URLSearchParams(location.search).get("land");
  let id = null;
  try { id = localStorage.getItem("port"); } catch (e) {}
  if (isPort(hashId)) id = hashId;
  else if (Object.hasOwn(COUNTRIES, land || "")) id = storedPort(land);
  else if (!isPort(id)) id = LANG === "fo" && COUNTRIES.fo ? "torshavn" : "reykjavik";
  setCountry(byId[id].c, id, !!location.hash && !isPort(hashId));
}
window.addEventListener("hashchange", () => { const id = location.hash.slice(1); if (isPort(id)) selectPort(id, byId[id].c !== S.country); });
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", updateMarkers);
// Refresh "now" every minute. Keeps the chosen date and month; moves "today" on after midnight.
setInterval(() => {
  if (!S.port) return;
  if (S.followToday) S.start = clampStart(dayStart(nowAt(S.port)));
  if (S.followMonth) S.month = thisMonth();
  renderAll(); updateMarkers(); highlightMarker(); renderFavs();
  renderDetail(chartHover);
}, 60000);
