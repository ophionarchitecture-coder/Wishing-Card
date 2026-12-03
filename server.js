/* Tiny Render (Node) service for Wishing-Card.
   - Serves the static card.
   - POST /api/shorten  -> { id, url:"/c/<id>" }   (stores a compressed #c= payload)
   - GET  /c/<id>       -> 302 redirect to /#c=<payload>  (renders the card, restores state)
   Works WITHOUT this server too: the card falls back to a self-contained compressed #c= link.
   Persistence: writes a JSON file. On Render, mount a persistent disk at /var/data (or set STORE_FILE)
   for durability; otherwise in-memory + best-effort file in a writable dir. */
"use strict";

const http = require("http");
const fs = require("fs");
const path = require("path");
const { URL } = require("url");

const PORT = process.env.PORT || 10000;
const ROOT = __dirname;
const STORE_FILE =
  process.env.STORE_FILE ||
  (fs.existsSync("/var/data") ? "/var/data/shortlinks.json" : path.join(ROOT, "shortlinks.json"));

/* ---------------- tiny persistent store ---------------- */
let store = new Map();
try { store = new Map(Object.entries(JSON.parse(fs.readFileSync(STORE_FILE, "utf8")))); } catch (e) {}
let saveTimer = null;
function save(){
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => { try { fs.writeFileSync(STORE_FILE, JSON.stringify(Object.fromEntries(store))); } catch (e) {} }, 200);
}
function idFor(payload){                       // deterministic short id from content
  let h = 5381; const s = String(payload);
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
  let id = h.toString(36); let n = 0; while (store.has(id) && store.get(id) !== payload) id = h.toString(36) + (++n).toString(36); return id;
}

/* ---------------- static file serving ---------------- */
const TYPES = { ".html":"text/html; charset=utf-8", ".js":"text/javascript; charset=utf-8", ".css":"text/css; charset=utf-8", ".json":"application/json; charset=utf-8", ".svg":"image/svg+xml", ".png":"image/png", ".jpg":"image/jpeg", ".jpeg":"image/jpeg", ".webp":"image/webp", ".ico":"image/x-icon", ".md":"text/plain; charset=utf-8" };
function serveFile(res, filePath){
  fs.readFile(filePath, (err, data) => {
    if (err){ res.writeHead(404, { "Content-Type":"text/plain" }); res.end("Not found"); return; }
    res.writeHead(200, { "Content-Type": TYPES[path.extname(filePath).toLowerCase()] || "application/octet-stream" }); res.end(data);
  });
}

const server = http.createServer((req, res) => {
  let u; try { u = new URL(req.url, "http://localhost"); } catch (e) { res.writeHead(400); res.end("bad request"); return; }
  const pathname = decodeURIComponent(u.pathname);

  /* CORS for the API */
  if (pathname === "/api/shorten"){
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
    if (req.method === "OPTIONS"){ res.writeHead(204); res.end(); return; }
    if (req.method !== "POST"){ res.writeHead(405); res.end(); return; }
    let body = ""; let tooBig = false;
    req.on("data", c => { body += c; if (body.length > 1e6){ tooBig = true; req.destroy(); } });
    req.on("end", () => {
      if (tooBig){ res.writeHead(413); res.end(); return; }
      let payload = body;
      try { const j = JSON.parse(body); if (j && typeof j.payload === "string") payload = j.payload; } catch (e) {}   // accept {payload} or raw
      payload = String(payload || "").replace(/^[#&]?c=/, "").trim();
      if (!payload){ res.writeHead(400, { "Content-Type":"application/json" }); res.end(JSON.stringify({ error:"empty payload" })); return; }
      const id = idFor(payload); store.set(id, payload); save();
      res.writeHead(201, { "Content-Type":"application/json" }); res.end(JSON.stringify({ id, url: "/c/" + id }));
    });
    return;
  }

  /* short link -> rendered card */
  const m = pathname.match(/^\/c\/([A-Za-z0-9_-]+)\/?$/);
  if (m){
    const payload = store.get(m[1]);
    if (!payload){ res.writeHead(404, { "Content-Type":"text/plain" }); res.end("Unknown or expired link"); return; }
    res.writeHead(302, { Location: "/#c=" + payload }); res.end(); return;
  }

  /* static */
  let filePath = pathname === "/" ? "/index.html" : pathname;
  const safe = path.normalize(filePath).replace(/^([.][.][/\\])+/, "");
  const full = path.join(ROOT, safe);
  if (!full.startsWith(ROOT)){ res.writeHead(403); res.end(); return; }
  fs.stat(full, (err, st) => { if (!err && st.isDirectory()) serveFile(res, path.join(full, "index.html")); else serveFile(res, full); });
});

server.listen(PORT, () => console.log("Wishing-Card on :" + PORT + " (store: " + STORE_FILE + ")"));
