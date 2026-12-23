// UI-Test 0.63.2: Deckkraft aller Fenster als Prozent-Regler; eigener Wert je Fenster gewinnt; je Seite gespeichert.
// Aufruf: xvfb-run -a npx electron --no-sandbox tests/window-alpha.test.js
const { run } = require("./harness");
run(async ({ w, ev, wait, check }) => {
  await ev(`document.getElementById('crashPop').hidden=true; true`);
  const wa = (id) => ev(`getComputedStyle(document.getElementById(${JSON.stringify(id)})).getPropertyValue("--wa").trim()`);
  await ev(`document.getElementById("settingsBtn").click(); true`); await wait(500);
  await ev(`window.argusSettingsAt?.("Transparenz"); true`); await wait(500);
  const inSimple = await ev(`(()=>{ const r=document.getElementById("setWinAlphaAll").getBoundingClientRect(); return r.width > 0 && r.height > 0; })()`);
  w.webContents.focus();
  await ev(`(()=>{ const r=document.getElementById("setWinAlphaAll"); r.value="40"; return true; })()`);
  // echtes Eingabe-Ereignis (isTrusted) per Tastatur: Regler fokussieren und eine Stufe nach links
  await ev(`document.getElementById("setWinAlphaAll").focus(); true`); await wait(300);
  w.webContents.sendInputEvent({ type: "keyDown", keyCode: "Left" }); w.webContents.sendInputEvent({ type: "keyUp", keyCode: "Left" }); await wait(600);
  const v = await ev(`document.getElementById("setWinAlphaAll").value`);
  const wx = await wa("wx"), sys = await wa("sys");
  await ev(`window.setWinStyle("wx", "a", 90); true`); await wait(300);
  const wxOwn = await wa("wx"), sys2 = await wa("sys");
  const saved = await ev(`window.argus.getConfig().then(c=>JSON.stringify(c.winStyle))`);
  await ev(`document.getElementById("setWinAlphaReset").click(); true`); await wait(300);
  const sysReset = await wa("sys");
  check("R-WA-1 Regler setzt alle Fenster, eigener Wert gewinnt, Standard setzt zurück", inSimple && v === "35" && sys === "0.35" && wx === "0.35" && wxOwn === "0.9" && sys2 === "0.35" && /"_all":35/.test(saved) && sysReset === "", { inSimple, v, wx, sys, wxOwn, sys2, saved, sysReset });
});
