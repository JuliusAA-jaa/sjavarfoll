// Parse LHG Sjávarfallatöflur (pdftotext -table output) into compact tide data.
// When LHG publishes a new year (lhg.is/siglingaoryggi/sjavarfoll/), in Git Bash from the project folder:
//   mkdir -p work   (work/, *.pdf and *.txt are kept out of git and out of the published site)
//   pdftotext -enc UTF-8 -table work/Sjavarfallatoflur_YYYY.pdf work/YYYY.txt   (xpdf's pdftotext, ships with Git for Windows)
//   node tools/parse.mjs data.js work/2026.txt work/2027.txt work/YYYY.txt
// Tafla II (secondary ports) is taken from the last file given. Check the PROBLEMS list it prints. On any problem
// other than the known one (Þorlákshöfn, missing high water at 1 Jan 2027) it exits 1 and does not write data.js.
import fs from "node:fs";

const MONTHS = ["Janúar","Febrúar","Mars","Apríl","Maí","Júní","Júlí","Ágúst","September","Október","Nóvember","Desember"];
const PORT_IDS = { "REYKJAVÍK":"reykjavik", "ÍSAFJÖRÐUR":"isafjordur", "SIGLUFJÖRÐUR":"siglufjordur", "DJÚPIVOGUR":"djupivogur", "ÞORLÁKSHÖFN":"thorlakshofn" };

const [out, ...inputs] = process.argv.slice(2);
if (!out || !inputs.length) { console.error("Usage: node tools/parse.mjs data.js table1.txt [table2.txt ...]"); process.exit(2); }
const main = {};      // portId -> { "YYYY-MM": [[day, "HHMM", h], ...] }
const mainInfo = {};  // portId -> { name, lat, lon }
let secondary = null;
const problems = [];

for (const file of inputs) {
  const pages = fs.readFileSync(file, "utf8").split("\f");
  for (const page of pages) {
    const lines = page.split(/\r?\n/).map(l => l.replace(/DJÚPI\s+VOGUR/, "DJÚPIVOGUR"));
    const head = lines.find(l => /Tafla (I|1)\b/.test(l) && /\d{4}/.test(l) && Object.keys(PORT_IDS).some(p => l.includes(p)));
    if (head) { parseMain(head, lines); continue; }
    if (page.includes("Tafla II: Tíma- og hæðarmunur")) secondary = parseSecondary(lines);
  }
}

function parseMain(head, lines) {
  const portName = Object.keys(PORT_IDS).find(p => head.includes(p));
  const id = PORT_IDS[portName];
  const year = +head.match(new RegExp(portName + "\\s+(\\d{4})"))[1];
  const pos = head.match(/(\d+)°(\d+)'N,\s*0?(\d+)°(\d+)'V/);
  if (!pos) throw new Error("No position in page header: " + head.trim());
  mainInfo[id] = { name: portName, lat: +pos[1] + pos[2] / 60, lon: -(+pos[3] + pos[4] / 60) };
  const monthLine = lines.find(l => MONTHS.filter(m => new RegExp("(^|\\s)" + m + "(\\s|$)").test(l)).length >= 2);
  if (!monthLine) throw new Error(`${id} ${year}: no month names found on the page`);
  const months = monthLine.trim().split(/\s+/).map(m => MONTHS.indexOf(m)).filter(i => i >= 0);
  const hdrIdx = lines.findIndex(l => /Tími\s+Hæð/.test(l));
  const cols = [...lines[hdrIdx].matchAll(/Tími/g)].map(m => m.index);
  if (cols.length !== 6 || months.length !== 3) problems.push(`${id} ${year}: cols ${cols.length} months ${months}`);
  const colOf = i => { let best = 0; for (let c = 0; c < cols.length; c++) if (Math.abs(cols[c] - i) < Math.abs(cols[best] - i)) best = c; return best; };
  const day = Array(6).fill(null);
  const ev = Array.from({ length: 6 }, () => []);
  for (const line of lines.slice(hdrIdx + 1)) {
    // Day labels: 1–2 digit numbers standing alone, assigned to the column that follows them.
    for (const m of line.matchAll(/(?<![\d,\-])\b([1-3]?\d)\b(?![,\d])/g)) {
      const c = cols.findIndex(x => x > m.index);
      if (c >= 0) day[c] = +m[1];
    }
    for (const m of line.matchAll(/\b(\d{4})\s+(-?\d,\d)\b/g)) {
      const c = colOf(m.index);
      if (day[c] == null) { problems.push(`${id} ${year}: entry without day: ${line.trim()}`); continue; }
      ev[c].push([day[c], m[1], parseFloat(m[2].replace(",", "."))]);
    }
  }
  months.forEach((mi, k) => {
    const key = `${year}-${String(mi + 1).padStart(2, "0")}`;
    const list = ev[2 * k].concat(ev[2 * k + 1]);
    (main[id] ??= {})[key] = list;
  });
}

function parseSecondary(lines) {
  const rows = [];
  let main = null;
  const num = s => s === "-" ? null : parseFloat(s.replace(",", "."));
  for (const line of lines) {
    const m = line.match(/^\s{2,}(\S.*?)\s{2,}(\d+)\s+(\d+)\s+(\d+)\s+(\d+)\s+(Aðalh\.|([+-])\s+(\d+)\s+(\d+))\s+(\S+)\s+(\S+)\s+(\S+)\s+(\S+)\s*$/);
    if (!m) continue;
    const [, name, la, lam, lo, lom] = m;
    const r = { name: name.replace(/^-\s*/, "Höfn – "), lat: +la + lam / 60, lon: -(+lo + lom / 60),
                d: [num(m[10]), num(m[11]), num(m[12]), num(m[13])] };
    if (m[6] === "Aðalh.") { main = r.name; r.main = true; r.min = 0; }
    else { r.ref = main; r.min = (m[7] === "-" ? -1 : 1) * (+m[8] * 60 + +m[9]); }
    rows.push(r);
  }
  return rows;
}

// One row of the 2026 Djúpivogur April–June page is jumbled in the PDF text (first low of days 9 and 24).
// Values read off the layout: remove what was misplaced, put in the right ones.
const FIXES = [
  { id: "djupivogur", ym: "2026-04", drop: [8, "0155"], add: [[9, "0155", 0.8], [24, "0302", 0.8]] },
  { id: "djupivogur", ym: "2026-05", drop: [23, "0357"], add: [[9, "0235", 0.9], [24, "0357", 0.9]] },
  { id: "djupivogur", ym: "2026-06", drop: [23, "0458"], add: [[9, "0351", 0.8], [24, "0458", 0.8]] }
];
for (const f of FIXES) {
  const list = main[f.id]?.[f.ym];
  if (!list) continue;
  const i = list.findIndex(([d, hm]) => d === f.drop[0] && hm === f.drop[1]);
  if (i < 0) { problems.push("fix did not apply: " + JSON.stringify(f)); continue; }
  list.splice(i, 1, ...f.add);
}

// High or low: compare with the neighbours in the time series.
const data = {};
for (const [id, months] of Object.entries(main)) {
  const all = [];
  for (const [ym, list] of Object.entries(months).sort()) {
    const [y, mo] = ym.split("-").map(Number);
    for (const [d, hm, h] of list) all.push({ ym, t: Date.UTC(y, mo - 1, d, +hm.slice(0, 2), +hm.slice(2)), d, hm, h });
  }
  all.sort((a, b) => a.t - b.t);
  for (let i = 0; i < all.length; i++) {
    const p = all[i - 1]?.h ?? all[i + 1].h, n = all[i + 1]?.h ?? all[i - 1].h;
    all[i].hi = all[i].h > (p + n) / 2;
    if (i && all[i].hi === all[i - 1].hi) problems.push(`${id}: two ${all[i].hi ? "highs" : "lows"} in a row at ${all[i].ym}-${all[i].d} ${all[i].hm}`);
    if (i && all[i].t - all[i - 1].t > 9 * 3600000) problems.push(`${id}: gap at ${all[i].ym}-${all[i].d} ${all[i].hm}`);
  }
  data[id] = {};
  for (const e of all) {
    const tok = e.hm + (e.hi ? "H" : "L") + e.h.toFixed(1);
    const m = (data[id][e.ym] ??= {});
    (m[e.d] ??= []).push(tok);
  }
  for (const ym in data[id]) data[id][ym] = Object.entries(data[id][ym]).map(([d, l]) => d + ":" + l.join(" ")).join("|");
  console.log(id, Object.keys(data[id]).join(","), all.length, "events");
}
console.log("secondary rows:", secondary?.length, "main:", secondary?.filter(r => r.main).map(r => r.name).join(", "));
// A wrong or empty input file must not produce a data.js that breaks the site.
if (Object.keys(data).length !== 5) problems.push("expected 5 main ports, got " + Object.keys(data).length);
if (!secondary?.length) problems.push("no Tafla II rows found");
// 2026/2027: 49 rows, 4 of them main ports (Þorlákshöfn has no secondary ports). A partly read table would have fewer.
else if (secondary.length < 45 || secondary.filter(r => r.main).length !== 4) problems.push(`Tafla II: ${secondary.length} rows, ${secondary.filter(r => r.main).length} main ports`);
console.log(problems.length ? "PROBLEMS:\n" + problems.join("\n") : "no problems");
// The one known problem is in LHG's own tables (Þorlákshöfn, 2026/2027): a high water is missing at the year turn.
if (problems.some(p => !p.startsWith("thorlakshofn") || !p.includes("2027-01-1 0620"))) {
  console.error(out + " NOT written. Fix the problems above first.");
  process.exit(1);
}
const payload = { generated: new Date().toISOString().slice(0, 10), main: mainInfo, tables: data, ports: secondary };
fs.writeFileSync(out, out.endsWith(".js")
  ? "// Generated by tools/parse.mjs from Landhelgisgæsla Íslands, Sjávarfallatöflur. Do not edit by hand.\nwindow.LHG = " + JSON.stringify(payload) + ";\n"
  : JSON.stringify(payload, null, 1));
