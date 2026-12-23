// Konnektor „argus“ für die Claude-Desktop-App: kleiner MCP-Server (stdio, JSON-RPC pro Zeile), den Claude Desktop selbst startet.
// 0.63.0: nur noch Gedächtnis und Dateien (direkt über die Dateien, auch wenn Argus gerade nicht läuft); die KI-Werkzeuge sind entfernt.
// Läuft als reines Node (Jarvis.exe mit ELECTRON_RUN_AS_NODE=1), ohne Fenster.
// Gedächtnis und Dateien gehen direkt über die Dateien, also auch aus Claude Desktop, wenn Argus gerade nicht läuft.
const memory = require("./memory.js");
const files = require("./files.js");

const q = (d) => ({ type: "object", properties: { suchbegriff: { type: "string", description: d } }, required: ["suchbegriff"] });
const LOCAL_TOOLS = [
  { name: "gedaechtnis_suchen", description: "Durchsucht Argus' Gedächtnis: alle früheren Gespräche mit dem Nutzer (Sprache und Text in der Argus-App) und alles, was er sich merken ließ. Nutze das, wenn der Nutzer sich auf etwas Früheres bezieht.",
    inputSchema: q("Stichwörter, z. B. \"S21 Container Temperatur\"") },
  { name: "gedaechtnis_verlauf", description: "Die Gespräche eines Zeitraums aus Argus' Gedächtnis, älteste zuerst.",
    inputSchema: { type: "object", properties: { wann: { type: "string", description: "\"heute\", \"gestern\", ein Datum JJJJ-MM-TT oder leer für die letzten Gespräche" } } } },
  { name: "gedaechtnis_merken", description: "Speichert eine Notiz dauerhaft in Argus' Gedächtnis. Nur nutzen, wenn der Nutzer darum bittet oder es eindeutig eine dauerhafte Information über den Nutzer ist.",
    inputSchema: { type: "object", properties: { notiz: { type: "string" } }, required: ["notiz"] } },
  { name: "dateien_suchen", description: "Sucht Dateien und Ordner auf allen Laufwerken des PCs nach Namen. Mit inhalt=true stattdessen im Dateiinhalt (Windows-Suchindex, Benutzerordner). Gibt vollständige Pfade zurück.",
    inputSchema: { type: "object", properties: { suchbegriff: { type: "string" }, inhalt: { type: "boolean" } }, required: ["suchbegriff"] } },
  { name: "datei_lesen", description: "Liest eine Textdatei (bis 60 KB) oder listet einen Ordner auf dem PC des Nutzers auf. Nur lesen, nichts ändern.",
    inputSchema: { type: "object", properties: { pfad: { type: "string", description: "Vollständiger Pfad" } }, required: ["pfad"] } },
];
async function callLocal(name, a = {}) {
  try {
    if (name === "gedaechtnis_suchen") { const r = memory.search(a.suchbegriff, 10); return { ok: true, text: r.length ? r.join("\n\n") : "Dazu steht nichts im Gedächtnis." }; }
    if (name === "gedaechtnis_verlauf") { const r = memory.history(a.wann || "", 20); return { ok: true, text: r.length ? r.join("\n\n") : "Für diesen Zeitraum gibt es keine Gespräche." }; }
    if (name === "gedaechtnis_merken") return { ok: memory.remember(a.notiz), text: "Gemerkt." };
    if (name === "dateien_suchen") {
      const r = a.inhalt ? await files.searchContent(a.suchbegriff, 20) : await files.search(a.suchbegriff, 20);
      return { ok: true, text: (r.length ? r.join("\n") : "Nichts gefunden.") + (!a.inhalt && !files.ready() ? "\n(Das Dateiverzeichnis wird noch aufgebaut, bisher nur der Benutzerordner durchsucht.)" : "") };
    }
    if (name === "datei_lesen") return { ok: true, text: files.read(String(a.pfad || "")) };
  } catch (e) { return { ok: false, text: "Fehler: " + (e.message || e) }; }
  return null;
}
const send = (msg) => process.stdout.write(JSON.stringify({ jsonrpc: "2.0", ...msg }) + "\n");
async function handle(m) {
  if (m.method === "initialize")
    return send({ id: m.id, result: { protocolVersion: m.params?.protocolVersion || "2024-11-05", capabilities: { tools: {} }, serverInfo: { name: "argus", version: "1.0.0" } } });
  if (m.method === "tools/list") return send({ id: m.id, result: { tools: LOCAL_TOOLS } });
  if (m.method === "tools/call") {
    const r = (await callLocal(m.params?.name, m.params?.arguments)) || { ok: false, text: "Unbekanntes Werkzeug." };
    return send({ id: m.id, result: { content: [{ type: "text", text: r.text || "(leer)" }], isError: !r.ok } });
  }
  if (m.method === "ping") return send({ id: m.id, result: {} });
  if (m.id !== undefined) send({ id: m.id, error: { code: -32601, message: "Unbekannte Methode: " + m.method } });
}

let buf = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", (chunk) => {
  buf += chunk; const lines = buf.split("\n"); buf = lines.pop();
  for (const line of lines) { if (!line.trim()) continue; let m; try { m = JSON.parse(line); } catch { continue; } const job = handle(m); open.add(job); job.finally(() => open.delete(job)); }
});
const open = new Set(); // laufende Aufrufe noch zu Ende bringen, wenn Claude die Verbindung schließt
process.stdin.on("end", () => Promise.allSettled([...open]).then(() => process.exit(0)));
