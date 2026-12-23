// UI-Test 0.63.1: Umrandung der Steam-/Discord-Liste per Rechtsklick, je Seite gespeichert
const { run } = require("./harness");
run(async ({ w, ev, wait, check }) => {
  await ev(`document.getElementById('crashPop').hidden=true; true`);
  const bw = () => ev(`(()=>{ const e=document.querySelector(".friends:not(.f2)"); return getComputedStyle(e).borderTopColor; })()`);
  const before = await bw();
  w.webContents.send("ctx-action", { a: "tog", v: "rand-steam" }); await wait(400);
  const on = await ev(`document.body.classList.contains("fr-rand-steam")`), after = await bw();
  const saved = await ev(`window.argus.getConfig().then(c=>JSON.stringify(c.pageLooks?.Start?.frRand||null))`);
  w.webContents.send("ctx-action", { a: "tog", v: "rand-steam" }); await wait(400);
  const off = await ev(`document.body.classList.contains("fr-rand-steam")`);
  check("R-FR-RAND-1", on && !off && before !== after && /"steam":true/.test(saved), { before, after, on, off, saved });
});
