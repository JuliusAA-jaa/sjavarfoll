// Tiny static server for local testing only: node tools/serve.mjs [port]  →  http://localhost:8790
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json" };
const port = +process.argv[2] || 8790;
http.createServer((req, res) => {
  let rel;
  try { rel = decodeURIComponent(new URL(req.url, "http://x").pathname); } catch { res.writeHead(400); return res.end("Bad request"); }
  let file = path.resolve(root, "." + rel);
  if (rel.endsWith("/")) file = path.join(file, "index.html");
  const inside = path.relative(root, file);
  if (inside.startsWith("..") || path.isAbsolute(inside) || /(^|[\\/])\./.test(inside) || /^(tools|work)([\\/]|$)/i.test(inside) ||
      !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end("Not found"); }
  res.writeHead(200, { "Content-Type": types[path.extname(file)] || "application/octet-stream", "Cache-Control": "no-store" });
  fs.createReadStream(file).pipe(res);
}).listen(port, "127.0.0.1", () => console.log("http://localhost:" + port));
