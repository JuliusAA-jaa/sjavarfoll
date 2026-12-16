// Service worker: keeps the site and the tide tables on the phone so they also work with no signal.
// Always tries the network first, so updates arrive as soon as there is a connection; falls back to the saved copy
// when offline or when the network is too slow. Map tiles (OpenStreetMap) are not touched: offline, the page
// draws its own simple coastline (coast.js) instead.
const CACHE = "sjavarfoll-v1";
// Saved on the first visit. Greenland's tables (dmi-gl.js, 3 MB) are saved the first time Greenland is opened.
const CORE = [
  "./", "app.js", "i18n.js", "data.js", "dmi.js", "dmi-fo.js", "coast.js",
  "vendor/leaflet/leaflet.js", "vendor/leaflet/leaflet.css",
  "manifest.webmanifest", "icons/icon.svg", "icons/icon-192.png", "icons/apple-touch-icon.png"
];
const WAIT = 4000; // ms to wait for the network before using the saved copy

self.addEventListener("install", ev => {
  ev.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE.map(u => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", ev => {
  ev.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith("sjavarfoll-") && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", ev => {
  const req = ev.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return;
  // Every page address (?lang=…, ?land=…) is the same index.html.
  const page = req.mode === "navigate";
  const key = page ? new Request(new URL("./", location.href)) : new Request(url.origin + url.pathname);
  ev.respondWith(fromNetworkOrCache(req, key, ev));
});

async function fromNetworkOrCache(req, key, ev) {
  const cache = await caches.open(CACHE);
  const net = fetch(req).then(res => {
    if (res.ok) ev.waitUntil(cache.put(key, res.clone()));
    return res;
  });
  ev.waitUntil(net.then(() => {}, () => {}));
  let timer;
  const slow = new Promise(r => { timer = setTimeout(r, WAIT); });
  try {
    // The network answer, unless it fails or takes longer than WAIT and a saved copy exists.
    const res = await Promise.race([net, slow.then(async () => (await cache.match(key)) || net)]);
    if (res) return res;
  } catch (e) {
    const saved = await cache.match(key);
    if (saved) return saved;
    throw e;
  } finally { clearTimeout(timer); }
  return net;
}
