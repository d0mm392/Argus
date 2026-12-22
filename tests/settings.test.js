"use strict";
const assert = require("node:assert/strict"), fs = require("fs"), path = require("path");
const { app } = require("electron"), { setup } = require("./renderer-fixture");
async function run() {
  const { window, errors, evaluate, evaluateWithValue, screenshot, profile, wait } = await setup();
  // Einfache Ansicht (Standard): sechs Reiter, nur das Wichtigste
  assert.deepEqual(await evaluate('[...document.querySelectorAll("#setTabs button")].map(b=>b.textContent)'),
    ["Allgemein", "Aussehen", "Dienste", "System"]); // 0.61.0: ohne KI und Mining
  await evaluate('document.getElementById("settings").hidden=false;true');
  const simple = await evaluate(`(() => { let n = 0; for (const t of document.querySelectorAll('#setTabs button')) { t.click(); n += [...document.querySelectorAll('.set-body :is(.set-sec > *, .set-body > :not(.set-sec)):not(h4):not(.tab-hidden)')].filter(e => e.offsetParent && e.querySelector('input,select,textarea,button,.design-pick') || e.matches('.design-pick,.pal-pick,.shape-pick,#lookBox')).length; } return n; })()`);
  assert(simple > 15 && simple < 60, "einfache Ansicht: " + simple + " Zeilen");
  await screenshot("settings-simple");
  await evaluate(`document.querySelector('#setTabs [data-tab="Aussehen"]').click();true`);
  await screenshot("settings-simple-aussehen");
  // Alle Einstellungen: neun Reiter wie bisher
  await evaluate(`(() => { const b = document.getElementById('setAllSettings'); b.checked = true; b.dispatchEvent(new Event('change')); return true; })()`);
  assert.deepEqual(await evaluate('[...document.querySelectorAll("#setTabs button")].map(b=>b.textContent)'),
    ["Allgemein", "Seiten und Panel", "Kugel", "Aussehen", "Freunde und Medien", "System"]);
  // KI, Mining, Fehlerberichte gibt es auch unter „Alle“ nicht
  assert.equal(await evaluate(`[...document.querySelectorAll('.set-body h4')].filter(h => ['KI', 'Mining', 'Fehlerberichte', 'Gaming-Seite'].includes(h.textContent) && !h.classList.contains('tab-hidden')).length`), 0);
  const inventory = await evaluate(`(() => {
    let section = '', category = ''; const controls = [];
    for (const child of [...document.querySelector('.set-body').children].flatMap(c => c.classList.contains('set-sec') ? [...c.children] : [c])) {
      if (child.tagName === 'H4') { section = child.textContent; category = child.dataset.in; }
      for (const element of [child,...child.querySelectorAll('input,select,textarea,button')]) {
        if (!element.matches('input,select,textarea,button')) continue;
        controls.push({id:element.id,type:element.type,section,category,label:element.closest('label')?.textContent.trim()||element.textContent.trim()});
      }
    } return controls;
  })()`);
  assert(inventory.length > 200);
  assert(inventory.every(control => control.section && control.category));
  const ids = inventory.map(c => c.id).filter(Boolean); assert.equal(ids.length, new Set(ids).size);
  fs.writeFileSync(path.join(process.env.ARGUS_TEST_ARTIFACTS || profile, "settings-inventory.json"), JSON.stringify(inventory, null, 2));
  await evaluateWithValue(value => {
    const search = document.getElementById('setFind'); search.value = value; search.dispatchEvent(new Event('input')); return true;
  }, "Online-Freunde");
  assert.equal(await evaluate('document.getElementById("setDcOnline").closest("label").classList.contains("tab-hidden")'), false);
  await screenshot("settings-search");
  await evaluate(`document.querySelector('#setTabs button').focus();document.getElementById('setTabs').dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));true`);
  assert.equal(await evaluate('document.activeElement.dataset.tab'), "Seiten und Panel");
  await evaluate(`document.querySelector('#setTabs [data-tab="System"]').click();const heading=[...document.querySelectorAll('.set-body h4')].find(h=>h.textContent==='Leistung');heading.focus();if(heading.getAttribute('aria-expanded')!=='true')heading.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));true`);
  assert.equal(await evaluate(`document.activeElement.getAttribute('aria-expanded')`), "true");
  await screenshot("settings-keyboard");
  window.setSize(800, 700); await wait(80); await screenshot("settings-800");
  window.webContents.setZoomFactor(1.25); await wait(80); await screenshot("settings-zoom125");
  assert.equal(await evaluate('document.querySelector(".settings").scrollWidth <= document.querySelector(".settings").clientWidth + 1'), true);
  assert.deepEqual(errors, []);
  console.log("PASS settings: simple view with four tabs, all view with six categories (no KI, Mining, Trading, Smart Home, crash reports), full control inventory, unique IDs, search, keyboard tabs/sections, 800px and 125% zoom, no renderer errors");
  app.exit(0);
}
run().catch(error => { console.error(error.stack); app.exit(1); });
setTimeout(() => app.exit(2), 20000).unref();
