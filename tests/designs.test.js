"use strict";
// 0.60: Gesamt-Designs (Einstellungen › Aussehen › Design) – jede Kachel setzt body[data-design], Farben und Schrift wechseln, keine Fehler.
const assert = require("node:assert/strict");
const { app } = require("electron"), { setup } = require("./renderer-fixture");
async function run() {
  const { window, errors, evaluate, screenshot, wait } = await setup();
  window.setSize(1280, 820); await wait(100);
  await evaluate('document.body.classList.add("expanded");document.getElementById("settings").hidden=false;document.querySelector(\'#setTabs [data-tab="Aussehen"]\').click();true');
  const keys = await evaluate('[...document.querySelectorAll("#designPick button")].map(b=>b.dataset.d)');
  assert.deepEqual(keys, ["klassisch", "klar", "glut", "oled"]); // 0.61.0: höchstens vier
  const seen = new Set();
  for (const k of keys) {
    await evaluate(`document.querySelector('#designPick [data-d="${k}"]').click();true`); await wait(150);
    const st = await evaluate(`(() => { const cs = getComputedStyle(document.body), s = getComputedStyle(document.querySelector('.settings'));
      return { d: document.body.dataset.design, flat: document.body.dataset.flat, accent: cs.getPropertyValue('--accent').trim(), bg: s.backgroundColor, font: cs.fontFamily,
        checked: document.querySelector('#designPick [aria-checked="true"]')?.dataset.d }; })()`);
    assert.equal(st.d, k); assert.equal(st.checked, k); assert.equal(st.flat, k === "klassisch" ? "0" : "1");
    if (k === "klar") assert.match(st.font, /Geist/);
    seen.add(st.bg + "|" + st.accent);
    await screenshot("design-" + k);
  }
  assert(seen.size >= 4, "Designs unterscheiden sich sichtbar: " + [...seen].join(" / "));
  // höchstens vier Formen und vier Farbwelten
  assert.equal(await evaluate('document.querySelectorAll("#shapePick button").length'), 4);
  assert.equal(await evaluate('document.querySelectorAll("#palPick button").length'), 4);
  // alte Design-Wahl wird abgebildet
  await evaluate('window.designSet("mitternacht");true'); assert.equal(await evaluate('document.body.dataset.design'), "klassisch");
  // Fenster-Designs: neue Varianten wählbar
  const opts = await evaluate('[...document.querySelectorAll("#lookBox select")].map(s=>[s.dataset.id,[...s.options].map(o=>o.value)])');
  const has = Object.fromEntries(opts);
  for (const [id, v] of [["clocks", "minimal"], ["clocks", "led"], ["clocks", "karte"], ["wx", "karte"], ["wx", "zeile"], ["notes", "papier"], ["notes", "klar"], ["sys", "zahlen"], ["sys", "linie"]]) assert(has[id].includes(v), id + ":" + v);
  await evaluate('document.getElementById("settings").hidden=true;window.setLook("clocks","minimal");window.setLook("sys","zahlen");window.setLook("notes","papier");true'); await wait(200);
  await screenshot("looks-panel-oled");
  await evaluate(`document.querySelector('#designPick [data-d="glut"]').click();window.setLook("clocks","karte");window.setLook("wx","karte");true`); await wait(200);
  await screenshot("looks-panel-glut");
  assert.deepEqual(errors, []);
  console.log("PASS designs: 4 Gesamt-Designs, 4 Formen, 4 Farbwelten, 9 neue Fenster-Designs wählbar, keine Renderer-Fehler");
  app.exit(0);
}
run().catch(error => { console.error(error.stack); app.exit(1); });
setTimeout(() => app.exit(2), 30000).unref();
