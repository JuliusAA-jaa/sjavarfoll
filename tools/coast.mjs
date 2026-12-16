// Builds coast.js: simplified coastlines of Iceland, the Faroe Islands and Greenland, drawn under the map tiles
// so the map still shows land and sea offline. Source: Natural Earth 1:10m admin 0 countries (public domain),
// https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_10m_admin_0_countries.geojson
// Usage: node tools/coast.mjs path/to/ne_10m_admin_0_countries.geojson
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const src = process.argv[2];
if (!src) { console.error("Usage: node tools/coast.mjs ne_10m_admin_0_countries.geojson"); process.exit(1); }
const gj = JSON.parse(fs.readFileSync(src, "utf8"));
// Tolerance in degrees of latitude, and the smallest island kept (km²).
const OPTS = { ISL: [0.004, 1], FRO: [0.002, 0.5], GRL: [0.012, 20] };

// Douglas–Peucker on [lon, lat] points, with longitude scaled by cos(latitude).
function simplify(pts, tol) {
  if (pts.length < 4) return pts;
  const k = Math.cos(pts[0][1] * Math.PI / 180), keep = new Uint8Array(pts.length);
  keep[0] = keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    const [ax, ay] = [pts[a][0] * k, pts[a][1]], [bx, by] = [pts[b][0] * k, pts[b][1]];
    const dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy);
    let best = 0, idx = -1;
    for (let i = a + 1; i < b; i++) {
      const px = pts[i][0] * k - ax, py = pts[i][1] - ay;
      const d = len ? Math.abs(dx * py - dy * px) / len : Math.hypot(px, py);
      if (d > best) { best = d; idx = i; }
    }
    if (best > tol) { keep[idx] = 1; stack.push([a, idx], [idx, b]); }
  }
  return pts.filter((_, i) => keep[i]);
}
// Area of a ring in km² (equirectangular, good enough to drop tiny islets).
function areaKm2(ring) {
  const k = Math.cos(ring[0][1] * Math.PI / 180) * 111.32, m = 110.57;
  let s = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) s += (ring[j][0] * k) * (ring[i][1] * m) - (ring[i][0] * k) * (ring[j][1] * m);
  return Math.abs(s / 2);
}

const out = [];
let points = 0;
for (const f of gj.features) {
  const code = f.properties.ADM0_A3;
  if (!OPTS[code]) continue;
  const [tol, minArea] = OPTS[code];
  const polys = f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates;
  for (const poly of polys) {
    const ring = poly[0]; // outer ring only; inland holes are not needed under the tiles
    if (areaKm2(ring) < minArea) continue;
    const s = simplify(ring, tol);
    if (s.length < 4) continue;
    // Flat [lat, lon, lat, lon, …] with 3 decimals (about 100 m).
    out.push(s.flatMap(([lon, lat]) => [+lat.toFixed(3), +lon.toFixed(3)]));
    points += s.length;
  }
}
const js = "// Simplified coastlines of Iceland, the Faroe Islands and Greenland (made by tools/coast.mjs from Natural Earth, public domain).\n" +
  "// Each entry is one island as a flat list: lat, lon, lat, lon, …\n" +
  "const COAST = " + JSON.stringify(out) + ";\n";
fs.writeFileSync(path.join(root, "coast.js"), js);
console.log(`coast.js: ${out.length} islands, ${points} points, ${(js.length / 1024).toFixed(0)} KB`);
