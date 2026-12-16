// Tiny static server for local testing only: node tools/serve.mjs [port]  →  http://localhost:8790
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".png": "image/png", ".txt": "text/plain; charset=utf-8", ".xml": "application/xml", ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json" };
const port = +process.argv[2] || 8790;
const ALLOW = new Set(["index.html", "app.js", "i18n.js", "data.js", "dmi.js", "dmi-fo.js", "dmi-gl.js", "coast.js", "sw.js", "manifest.webmanifest", "vendor/leaflet/leaflet.js", "vendor/leaflet/leaflet.css", "icons/icon.svg", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png", "og.png", "robots.txt", "sitemap.xml"]);
http.createServer((req, res) => {
  let rel;
  try { rel = decodeURIComponent(new URL(req.url, "http://x").pathname); } catch { res.writeHead(400); return res.end("Bad request"); }
  // Only the files the live site publishes, and only for local pages (guards against DNS rebinding).
  if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(req.headers.host || "")) { res.writeHead(403); return res.end("Forbidden"); }
  const name = rel === "/" ? "index.html" : rel.slice(1);
  if (!ALLOW.has(name)) { res.writeHead(404); return res.end("Not found"); }
  const file = path.join(root, name);
  res.writeHead(200, { "Content-Type": types[path.extname(file)] || "application/octet-stream", "Cache-Control": "no-store" });
  fs.createReadStream(file).pipe(res);
}).listen(port, "127.0.0.1", () => console.log("http://localhost:" + port));
