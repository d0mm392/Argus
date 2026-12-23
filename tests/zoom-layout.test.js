// UI-Test 0.63.0: Fenster größer/kleiner ziehen skaliert die Blöcke wie ein Zoom (Inhalt wächst mit, nichts wird abgeschnitten).
// Aufruf: xvfb-run -a npx electron --no-sandbox tests/zoom-layout.test.js
const { run } = require("./harness");
run(async ({ w, ev, wait, check }) => {
  await ev(`document.getElementById('crashPop').hidden=true; localStorage.argusAuftakt="0"; true`);
  await ev(`window.argus.toggleExpanded?.(); true`); await wait(1500);
  await ev(`window.argus.setPanelSize(1100, 760); true`); await wait(1200);
  await ev(`(()=>{ const pw = document.querySelector(".panel").clientWidth, ph = document.querySelector(".panel").clientHeight;
    freeLayout = { wx: { x: 0.02, y: 0.02, w: 0.4, h: 0 }, clocks: { x: 0.55, y: 0.02, w: 0.4, h: 0 }, _ref: { w: pw, h: ph } }; applyLayout(); return true; })()`);
  await wait(600);
  const big = await ev(`(()=>{ const e = document.getElementById("clocks"), r = e.getBoundingClientRect(), p = document.querySelector(".panel").getBoundingClientRect(); return { z: getComputedStyle(e).zoom, right: r.right, pr: p.right, w: r.width }; })()`);
  await ev(`window.argus.setPanelSize(560, 430); true`); await wait(1500);
  const small = await ev(`(()=>{ const e = document.getElementById("clocks"), r = e.getBoundingClientRect(), p = document.querySelector(".panel").getBoundingClientRect(); return { z: Number(e.style.zoom || 1), right: r.right, pr: p.right, w: r.width, sw: e.scrollWidth, cw: e.clientWidth }; })()`);
  check("R-ZOOM-1 kleineres Fenster: Blöcke zoomen mit und ragen nicht hinaus", big.z === "1" || big.z === 1 || big.z === "" ? small.z < 0.8 && small.right <= small.pr + 1 && small.sw <= small.cw + 2 : false, { big, small });
  await ev(`window.argus.setPanelSize(1100, 760); true`); await wait(1500);
  const back = await ev(`Number(document.getElementById("clocks").style.zoom || 1)`);
  check("R-ZOOM-2 wieder groß: Zoom zurück auf 1", back === 1, { back });
});
