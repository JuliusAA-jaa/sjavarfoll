// DMI tide tables for the Faroe Islands and Greenland (DMI free data, CC BY 4.0).
//   node tools/dmi.mjs fetch [year ...]   download station list, tables and 10-minute series into work/dmi/
//   node tools/dmi.mjs build [year ...]   write dmi.js (stations), dmi-fo.js and dmi-gl.js (tides)
// Years default to this year and next. Writes nothing if a check fails.
//
// Tides are stored as turning points of DMI's 10-minute prediction (the small neap-tide highs and lows that
// the printed tables leave out included), each with three correction terms for the shape of the curve to the
// next point. Points that are in DMI's table carry DMI's own time and height and are marked as official.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const WORK = path.join(root, "work", "dmi");
const SITE = "https://www.dmi.dk";
const PAGE = SITE + "/hav-og-is/temaforside-tidevand/tidevandstabeller";
const FILES = SITE + "/fileadmin/user_upload/Bruger_upload/Tidevand/";
const [cmd = "build", ...yargs] = process.argv.slice(2);
const now = new Date();
const YEARS = (yargs.length ? yargs.map(Number) : [now.getUTCFullYear(), now.getUTCFullYear() + 1]).sort();
if (YEARS.some(y => !(y > 2000 && y < 2100))) throw new Error("bad year");

// Group keys used by i18n.js, in DMI's order.
const GROUPS = { "Østgrønland": "gl-e", "Vestgrønland, syd for 65N": "gl-s", "Vestgrønland, 65N til Diskobugten": "gl-m",
                 "Vestgrønland, Diskobugten og nordover": "gl-n", "Færøerne": "fo" };
// Local time. DMI gives Greenland in UTC−2 and the Faroes in UTC, both without summer time.
// Most of Greenland keeps Nuuk time; Danmarkshavn and Pituffik keep their own.
const TZ = { fo: "Atlantic/Faroe", gl: "America/Nuuk" };
const TZ_STATION = { Danmarkshavn: "America/Danmarkshavn", Pituffik: "America/Thule" };
const DMI_OFFSET = { fo: 0, gl: -120 }; // minutes from UTC of the times in DMI's files

// Fetch always downloads afresh (into a new folder), so the date in fetched.txt is the date of the data.
const get = async (url, file) => {
  const r = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (tide table site; sjavarfoll.jaa.is)" } });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, Buffer.from(await r.arrayBuffer()));
};

// Station list from the table page's script: DATA = { dk: [...], grl: [{title, rows: [{name, slug}]}], fro: [...] }.
function stationList(dir = WORK) {
  const html = fs.readFileSync(path.join(dir, "tidevandstabeller.html"), "utf8");
  const out = [];
  for (const [key, c] of [["grl", "gl"], ["fro", "fo"]]) {
    const s = html.indexOf(`\n    ${key}: [`), e = html.indexOf("\n    ],", s);
    if (s < 0 || e < 0) throw new Error("station list not found for " + key);
    let group = null;
    for (const line of html.slice(s, e).split("\n")) {
      const t = line.match(/title:\s*"([^"]+)"/), r = line.match(/name:\s*"([^"]+)",\s*slug:\s*"([^"]+)"/);
      if (t) { group = GROUPS[t[1]]; if (!group) throw new Error("unknown group " + t[1]); }
      if (r) out.push({ c, group, name: r[1].trim(), slug: r[2] });
    }
  }
  return out;
}

if (cmd === "fetch") {
  // Download everything into a fresh folder and swap it in only when all files arrived,
  // so a failed run leaves the last complete download (and its date) in place.
  const NEW = WORK + ".new";
  fs.rmSync(NEW, { recursive: true, force: true });
  await get(PAGE, path.join(NEW, "tidevandstabeller.html"));
  const list = stationList(NEW);
  console.log(list.length, "stations");
  for (const y of YEARS) for (const s of list) for (const ext of ["t.txt", "tmp.txt"]) {
    await get(`${FILES}${y}/${s.slug}.${ext}`, path.join(NEW, String(y), `${s.slug}.${ext}`));
  }
  fs.writeFileSync(path.join(NEW, "fetched.txt"), new Date().toISOString().slice(0, 10) + "\n");
  // Swap folders: old aside, new in, old away. Windows may hold fresh files for a moment, so retry;
  // if the new folder cannot be moved in, put the old one back.
  const OLD = WORK + ".old";
  const retry = async f => { for (let i = 0; ; i++) { try { return f(); } catch (e) { if (i >= 9 || !["EPERM", "EBUSY", "EACCES"].includes(e.code)) throw e; await new Promise(r => setTimeout(r, 500)); } } };
  fs.rmSync(OLD, { recursive: true, force: true });
  if (fs.existsSync(WORK)) await retry(() => fs.renameSync(WORK, OLD));
  try { await retry(() => fs.renameSync(NEW, WORK)); }
  catch (e) { if (fs.existsSync(OLD)) fs.renameSync(OLD, WORK); throw e; }
  fs.rmSync(OLD, { recursive: true, force: true });
  console.log("done");
  process.exit(0);
}
if (cmd !== "build") throw new Error("usage: node tools/dmi.mjs fetch|build [year ...]");

// ---------- Build ----------
const problems = [];
const fail = m => problems.push(m);
const parseTime = s => Date.UTC(+s.slice(0, 4), +s.slice(4, 6) - 1, +s.slice(6, 8), +s.slice(8, 10), +s.slice(10, 12));
function readFile(file) {
  const txt = fs.readFileSync(file, "utf8"), head = {}, rows = [];
  for (const line of txt.split(/\r?\n/)) {
    if (!line.trim()) continue;
    if (line[0] === "#") { const m = line.match(/^#\s*([^:]+):\s*(.*)$/); if (m) head[m[1].trim()] = m[2].trim(); continue; }
    const m = line.trim().match(/^(\d{12})\s+(-?\d+(?:\.\d+)?)$/);
    if (!m) { fail(`${path.basename(file)}: bad line "${line}"`); continue; }
    rows.push([parseTime(m[1]), +m[2]]);
  }
  return { head, rows };
}
const cmRel = v => { const m = String(v || "").match(/^(-?\d+(?:\.\d+)?)\s*cm/); return m ? +m[1] : null; };

// Extrema of a 10-minute series (parabolic refinement), as {t (ms), h (cm)}.
function extrema(cu) {
  const X = [];
  for (let i = 1; i < cu.length - 1; i++) {
    const a = cu[i - 1][1], b = cu[i][1];
    let j = i + 1;
    while (j < cu.length - 1 && cu[j][1] === b) j++;
    const c = cu[j][1];
    if ((b > a && b > c) || (b < a && b < c)) {
      let t = (cu[i][0] + cu[j - 1][0]) / 2, h = b;
      if (j === i + 1) { const den = a - 2 * b + c; if (den) { const d = (a - c) / (2 * den); t = cu[i][0] + d * 6e5; h = b - (a - c) * d / 4; } }
      X.push({ t: Math.round(t / 6e4) * 6e4, h, hi: b > a });
    }
    i = j - 1;
  }
  return X;
}
const K = 3;
function solve(A, b) {
  const n = b.length; A = A.map((r, i) => [...r, b[i]]);
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    [A[c], A[p]] = [A[p], A[c]];
    if (Math.abs(A[c][c]) < 1e-9) return Array(n).fill(0);
    for (let r = 0; r < n; r++) if (r !== c) { const f = A[r][c] / A[c][c]; for (let k = c; k <= n; k++) A[r][k] -= f * A[c][k]; }
  }
  return A.map((r, i) => r[n] / r[i]);
}
// Same formula as levelAt() in app.js.
const shape = (a, b, f) => { let v = a.h + (b.h - a.h) * (1 - Math.cos(Math.PI * f)) / 2; a.c.forEach((c, q) => v += c * Math.sin((q + 1) * Math.PI * f)); return v; };
function fit(cu, X) {
  let i = 0;
  for (let k = 0; k < X.length - 1; k++) {
    const a = X[k], b = X[k + 1], M = [...Array(K)].map(() => Array(K).fill(0)), R = Array(K).fill(0);
    while (i < cu.length && cu[i][0] <= a.t) i++;
    for (let j = i; j < cu.length && cu[j][0] < b.t; j++) {
      const f = (cu[j][0] - a.t) / (b.t - a.t), r = cu[j][1] - (a.h + (b.h - a.h) * (1 - Math.cos(Math.PI * f)) / 2);
      const g = [...Array(K)].map((_, q) => Math.sin((q + 1) * Math.PI * f));
      for (let x = 0; x < K; x++) { R[x] += g[x] * r; for (let y = 0; y < K; y++) M[x][y] += g[x] * g[y]; }
    }
    a.c = solve(M, R).map(Math.round);
  }
  X.at(-1).c = Array(K).fill(0);
}

const list = stationList();
const stations = [], tides = { fo: {}, gl: {} };
const ids = new Set();
const T0 = Date.UTC(YEARS[0], 0, 1);
let worstAll = { e: 0 }, seamFilled = 0;
// The day the files were fetched from DMI (DMI's terms ask for it to be shown).
const fetchedFile = path.join(WORK, "fetched.txt");
const fetched = fs.existsSync(fetchedFile) ? fs.readFileSync(fetchedFile, "utf8").trim() : fs.statSync(path.join(WORK, "tidevandstabeller.html")).mtime.toISOString().slice(0, 10);
for (const s of list) {
  const id = s.slug.toLowerCase().replace(/_/g, "-");
  if (ids.has(id)) fail("duplicate id " + id); ids.add(id);
  const ev = [], cu = [];
  let head = null;
  for (const y of YEARS) {
    const dir = path.join(WORK, String(y));
    const t = readFile(path.join(dir, s.slug + ".t.txt")), c = readFile(path.join(dir, s.slug + ".tmp.txt"));
    head ??= t.head;
    const off = DMI_OFFSET[s.c] * 6e4;
    if (!/UTC/.test(t.head["Time Zone"] || "") || (s.c === "gl") !== /-2 hours/.test(t.head["Time Zone"])) fail(`${s.slug} ${y}: unexpected time zone ${t.head["Time Zone"]}`);
    if (!/Lowest Astronomical Tide/.test(t.head["Reference"] || "")) fail(`${s.slug} ${y}: reference is not LAT`);
    if (!t.rows.length || !c.rows.length) fail(`${s.slug} ${y}: empty file`);
    // Times to UTC. Drop the 10-minute series' first value of the next year (it repeats in the next file).
    // High or low from the neighbours within the same year's table (each table alternates on its own).
    t.rows.forEach(([tt, h], i, a) => ev.push({ t: tt - off, h, hi: h > a[i ? i - 1 : 1][1] }));
    for (const [tt, h] of c.rows) if (!cu.length || tt - off > cu.at(-1)[0]) cu.push([tt - off, h]);
  }
  ev.sort((a, b) => a.t - b.t);
  for (let i = 1; i < ev.length; i++) if (ev[i].t <= ev[i - 1].t) fail(`${s.slug}: times not increasing at ${new Date(ev[i].t).toISOString()}`);
  for (let i = 1; i < cu.length; i++) if (cu[i][0] - cu[i - 1][0] !== 6e5) { fail(`${s.slug}: 10-minute series broken at ${new Date(cu[i][0]).toISOString()}`); break; }
  // Two highs or two lows in a row happen only where one year's table meets the next: each table leaves out
  // the turning point that falls on the turn of the year. It is taken from the 10-minute series below.
  const seams = YEARS.slice(1).map(y => Date.UTC(y, 0, 1) - DMI_OFFSET[s.c] * 6e4);
  const missing = [];
  for (let i = 1; i < ev.length; i++) if (ev[i].hi === ev[i - 1].hi) {
    if (seams.some(t => ev[i - 1].t < t && t < ev[i].t)) missing.push([ev[i - 1], ev[i]]);
    else fail(`${s.slug}: two ${ev[i].hi ? "highs" : "lows"} in a row at ${new Date(ev[i].t).toISOString()}`);
  }

  // Turning points of the curve, with DMI's official events put in their place.
  const X = extrema(cu);
  for (const e of ev) {
    let best = -1;
    const near = (k, win) => X[k].hi === e.hi && !X[k].off && Math.abs(X[k].t - e.t) <= win && (best < 0 || Math.abs(X[k].t - e.t) < Math.abs(X[best].t - e.t));
    for (let k = 0; k < X.length; k++) if (near(k, 45 * 6e4)) best = k;
    // Near-standstill at extreme neaps (Tórshavn): DMI's turning point can lie hours from the series' own,
    // with the water within a few cm all the while. Accept it when the heights agree.
    if (best < 0) for (let k = 0; k < X.length; k++) if (near(k, 180 * 6e4) && Math.abs(X[k].h - e.h) <= 3) best = k;
    if (best < 0) {
      // A turning point that falls between two 10-minute samples of a plateau: add DMI's event itself.
      const k = X.findIndex(x => x.t > e.t);
      const prev = X[k - 1], next = X[k];
      if ((prev && prev.hi === e.hi) || (next && next.hi === e.hi)) { fail(`${s.slug}: DMI ${e.hi ? "HW" : "LW"} ${new Date(e.t).toISOString()} not on the curve`); continue; }
      X.splice(k < 0 ? X.length : k, 0, { t: e.t, h: e.h, hi: e.hi, off: true });
    } else Object.assign(X[best], { t: e.t, h: e.h, off: true });
  }
  for (const [a, b] of missing) {
    // The strongest opposite turning point between the two; mark it as taken from the series.
    const between = X.filter(x => x.t > a.t && x.t < b.t && x.hi !== a.hi);
    if (!between.length) { fail(`${s.slug}: nothing on the curve between ${new Date(a.t).toISOString()} and ${new Date(b.t).toISOString()}`); continue; }
    const x = between.reduce((m, x) => Math.abs(x.h - a.h) > Math.abs(m.h - a.h) ? x : m);
    for (const y of between) if (y !== x) y.drop = true;
    x.off = true; x.fromSeries = true;
    seamFilled++;
  }
  // Small turning points between a filled one and its neighbours would break the alternation; drop them.
  for (let k = X.length - 1; k >= 0; k--) if (X[k].drop) X.splice(k, 1);
  for (let k = 1; k < X.length; k++) {
    if (X[k].hi === X[k - 1].hi || X[k].t <= X[k - 1].t) { fail(`${s.slug}: turning points out of order at ${new Date(X[k].t).toISOString()}`); break; }
  }
  for (const x of X) x.h = Math.round(x.h); // whole cm: the site shows 0.01 m at most
  fit(cu, X);
  // The stored model must reproduce DMI's 10-minute series.
  let k = 1, worst = 0, worstT = 0;
  for (const [t, v] of cu) {
    while (k < X.length && X[k].t <= t) k++;
    if (k >= X.length || X[k - 1].t > t) continue;
    const e = Math.abs(shape(X[k - 1], X[k], (t - X[k - 1].t) / (X[k].t - X[k - 1].t)) - v);
    if (e > worst) { worst = e; worstT = t; }
  }
  if (worst > 12) fail(`${s.slug}: curve off by ${worst.toFixed(1)} cm at ${new Date(worstT).toISOString()}`);
  if (worst > worstAll.e) worstAll = { e: worst, s: s.slug, t: new Date(worstT).toISOString() };
  const official = X.filter(x => x.off && !x.fromSeries).length;
  if (official !== ev.length) fail(`${s.slug}: ${ev.length} events in DMI's table, ${official} on the curve`);

  // Encoding: "dt h c1 c2 c3" per point, joined by ";". dt = minutes from the previous point (the first from T0),
  // h in cm, then the correction terms in cm with trailing zeros left out. "~" before dt marks a point that is
  // not in DMI's table.
  let prev = T0 / 6e4;
  tides[s.c][id] = X.map(x => { const m = x.t / 6e4, d = m - prev; prev = m; const c = [...x.c]; while (c.length && !c.at(-1)) c.pop(); return (x.off ? "" : "~") + [d, x.h, ...c].join(" "); }).join(";");

  const lat = +String(head.Latitude).split("=")[1], lon = +String(head.Longitude).split("=")[1];
  if (!(lat > 59 && lat < 84 && lon > -75 && lon < -5)) fail(`${s.slug}: odd position ${lat} ${lon}`);
  const LAT = cmRel(head.LAT);
  const lv = {};
  for (const key of ["HAT", "MHWS", "MHW", "MLW", "MLWS"]) { const v = cmRel(head[key]); if (v == null) fail(`${s.slug}: no ${key}`); else lv[key] = Math.round((v - LAT) * 10) / 10; }
  lv.MSL = Math.round(-LAT * 10) / 10;
  // Measurements the prediction rests on, e.g. "06/1992 - 06/2001 : 2610 uniq days".
  const ds = String(head["Data series"] || "").match(/(\d{4})\s*-\s*\d{2}\/(\d{4})\s*:\s*(\d+)/);
  if (!ds && !/Unknown/.test(head["Data series"] || "")) fail(`${s.slug}: odd data series ${head["Data series"]}`);
  const ser = ds ? [+ds[1], +ds[2], +ds[3]] : null;
  // DMI's list page runs some names together (BangHavn); the file header has the spaces.
  const hn = String(head.Station || "").trim();
  const name = hn && hn !== s.name && hn.replace(/\s+/g, "") === s.name.replace(/\s+/g, "") ? hn : s.name;
  stations.push({ id, c: s.c, g: s.group, name, lat, lon, tz: TZ_STATION[s.slug] || TZ[s.c], lv, ser, slug: s.slug });
}
if (fs.existsSync(path.join(root, "data.js"))) {
  const lhg = fs.readFileSync(path.join(root, "data.js"), "utf8");
  // Icelandic port ids are slugs of their names; never let a DMI id take one.
  // Same slug rule as app.js.
  const slug = s => s.toLowerCase().replace(/þ/g, "th").replace(/æ/g, "ae").replace(/ð/g, "d")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const isIds = new Set([...lhg.matchAll(/"name":"([^"]+)"/g)].map(m => slug(m[1])).concat("thorlakshofn"));
  if (isIds.size < 40) fail("could not read the Icelandic port names from data.js");
  for (const s of stations) if (isIds.has(s.id)) fail("id clash with Iceland: " + s.id);
}
if (stations.filter(s => s.c === "fo").length < 10 || stations.filter(s => s.c === "gl").length < 60) fail("too few stations");
console.log(`${seamFilled} turning points at the turn of the year taken from the 10-minute series`);
console.log(`${stations.length} stations, years ${YEARS.join(", ")}; largest curve error ${worstAll.e.toFixed(1)} cm (${worstAll.s} ${worstAll.t})`);
if (problems.length) { console.error(problems.length + " problems, nothing written:\n" + problems.slice(0, 40).join("\n")); process.exit(1); }

const note = `// Generated by tools/dmi.mjs from DMI's tide tables (DMI free data, CC BY 4.0), fetched ${fetched}. Do not edit by hand.\n`;
fs.writeFileSync(path.join(root, "dmi.js"), note + "window.DMI = " + JSON.stringify({ fetched, years: YEARS, t0: T0, stations }) + ";\n");
for (const c of ["fo", "gl"]) fs.writeFileSync(path.join(root, `dmi-${c}.js`), note + `window.DMI_TIDES = window.DMI_TIDES || {};\nDMI_TIDES.${c} = ` + JSON.stringify(tides[c]) + ";\n");
for (const f of ["dmi.js", "dmi-fo.js", "dmi-gl.js"]) console.log(f, (fs.statSync(path.join(root, f)).size / 1024).toFixed(0) + " kB");
