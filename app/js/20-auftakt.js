"use strict";
// 0.62.0: Startanimation nach Domis Vorlage (Startanimation-fuer-Argus/auftakt.html): Teilchen sammeln sich,
// dann erscheint das Argus-Zeichen (wachsames Auge mit der Kugel als Iris), dann ARGUS, danach blendet Argus weich ein. Ohne Ton (Domi 23.12.).
// Läuft einmal beim Programmstart, sobald das große Fenster offen ist. Klick oder Taste überspringt.
// 0.63.0: das Auge schaut sich einmal um (links, rechts) und blinzelt (Domi 23.12.). Dauer rund 6 s.
// Abschaltbar unter Einstellungen › Allgemein › Start und Fenster (gemerkt nur auf diesem PC). Dauer rund 5 s.
(() => {
  const NAME = "ARGUS";
  const a = document.getElementById("auftakt"); if (!a) return;
  a.querySelector(".name").append(...[...NAME].map((b) => Object.assign(document.createElement("span"), { textContent: b })));
  const get = (k) => { try { return localStorage.getItem(k) !== "0"; } catch { return true; } };
  const put = (k, on) => { try { localStorage.setItem(k, on ? "1" : "0"); } catch {} };
  const box = document.getElementById("setAuftakt");
  if (box) { box.checked = get("argusAuftakt"); box.addEventListener("change", () => { put("argusAuftakt", box.checked); if (box.checked) auftakt(() => true, true); }); }
  let lauf = 0;
  async function auftakt(bereit) {
    const nr = ++lauf;
    const c = a.querySelector("canvas"), g = c.getContext("2d"), bild = a.querySelector(".zeichen"), lade = a.querySelector(".lade"), still = matchMedia("(prefers-reduced-motion: reduce)").matches || document.body.classList.contains("reduce-animations");
    a.hidden = false; lade.classList.remove("an"); a.getAnimations({ subtree: true }).forEach((x) => { if (!(x instanceof CSSAnimation)) x.cancel(); });
    let weg = false; const ende = () => { weg = true; }; a.onclick = ende; addEventListener("keydown", ende, { once: true });
    const t0 = performance.now(), SCHLAG = 1300, warte = (ms) => new Promise((r) => { const f = () => (weg || nr !== lauf || performance.now() - t0 >= ms ? r() : setTimeout(f, 30)); f(); });
    if (still) { bild.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250, fill: "forwards" }); a.querySelectorAll(".name span").forEach((s) => s.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250, fill: "forwards" })); }
    else {
      bild.animate([{ opacity: 0, transform: "scale(.72)", filter: "blur(16px) brightness(1.6)" }, { opacity: 1, transform: "scale(1)", filter: "blur(0) brightness(1)" }],
        { duration: 2200, delay: SCHLAG - 40, easing: "cubic-bezier(.16,1,.3,1)", fill: "forwards" });
      a.querySelectorAll(".name span").forEach((s, i) => s.animate([{ opacity: 0, transform: `translate(${(i - (NAME.length - 1) / 2) * 26}px, 10px)`, filter: "blur(10px)" }, { opacity: 1, transform: "none", filter: "blur(0)" }],
        { duration: 1600, delay: SCHLAG + 450 + Math.abs(i - (NAME.length - 1) / 2) * 110, easing: "cubic-bezier(.16,1,.3,1)", fill: "forwards" }));
      // Umschauen und Blinzeln, nachdem das Zeichen steht: Iris-Gruppe wandert, Lider schließen sich kurz
      const blick = bild.querySelector(".az-blick"), lo = bild.querySelector(".az-lid-o"), lu = bild.querySelector(".az-lid-u"), weich = "cubic-bezier(.45,0,.25,1)";
      blick.animate([{ transform: "none", offset: 0 }, { transform: "translate(-17px,-3px)", offset: 0.16 }, { transform: "translate(-17px,-3px)", offset: 0.36 },
        { transform: "translate(17px,-2px)", offset: 0.56 }, { transform: "translate(17px,-2px)", offset: 0.74 }, { transform: "none", offset: 0.9 }, { transform: "none", offset: 1 }],
        { duration: 2300, delay: 3000, easing: weich, fill: "forwards" });
      for (const [el, d] of [[lo, -76], [lu, 76]]) el.animate([{ transform: `translateY(${d}px)` }, { transform: "translateY(0)", offset: 0.45 }, { transform: "translateY(0)", offset: 0.55 }, { transform: `translateY(${d}px)` }], { duration: 260, delay: 5300, easing: "ease-in-out" });
      const dpr = Math.min(devicePixelRatio || 1, 2), P = Array.from({ length: 170 }, (_, i) => ({ w: Math.random() * 6.283, r: 0.35 + Math.random() * 0.75, z: Math.random(), d: (Math.random() - 0.5) * 2.6, v: 0.25 + Math.random() * 0.9, s: Math.random() * 220, b: i % 3 }));
      const male = () => {
        if (a.hidden || nr !== lauf) return;
        const W = c.clientWidth, H = c.clientHeight; if (c.width !== Math.round(W * dpr)) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
        const m = bild.getBoundingClientRect(), x0 = m.left + m.width / 2, y0 = m.top + m.height / 2, R = Math.hypot(W, H) / 2, t = performance.now() - t0;
        g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); g.globalCompositeOperation = "lighter"; g.lineCap = "round";
        const kern = t < SCHLAG ? Math.pow(t / SCHLAG, 3) : Math.exp(-(t - SCHLAG) / 1400), rad = 60 + 330 * kern;
        const l = g.createRadialGradient(x0, y0, 0, x0, y0, rad); l.addColorStop(0, `rgba(150,205,255,${(0.5 * kern).toFixed(3)})`); l.addColorStop(0.3, `rgba(41,151,255,${(0.32 * kern).toFixed(3)})`); l.addColorStop(1, "rgba(41,151,255,0)");
        g.fillStyle = l; g.fillRect(x0 - rad, y0 - rad, 2 * rad, 2 * rad);
        const ort = (p, u) => { if (u < SCHLAG) { const k = Math.min(1, Math.max(0, (u - p.s) / (SCHLAG - p.s))), e = 1 - k * k * k, w = p.w + p.d * (1 - e); return [x0 + Math.cos(w) * R * p.r * e, y0 + Math.sin(w) * R * p.r * e]; }
          const q = (u - SCHLAG) / 1000, e = R * 0.5 * p.v * (1 - Math.exp(-q * 1.1)), w = p.w + p.d + q * 0.1; return [x0 + Math.cos(w) * e, y0 + Math.sin(w) * e]; };
        for (const p of P) {
          const [x, y] = ort(p, t), [xa, ya] = ort(p, t < SCHLAG ? Math.max(0, t - 45) : Math.max(SCHLAG, t - 40)), h = t < SCHLAG ? Math.min(1, t / 350) * (0.25 + 0.75 * p.z) : Math.exp(-(t - SCHLAG) / (500 + 900 * p.z)) * (0.4 + 0.6 * p.z);
          if (h < 0.01) continue;
          g.strokeStyle = p.b ? `rgba(90,175,255,${h.toFixed(3)})` : `rgba(245,245,247,${h.toFixed(3)})`; g.lineWidth = 0.8 + 1.6 * p.z; g.beginPath(); g.moveTo(xa, ya); g.lineTo(x + 0.1, y); g.stroke();
        }
        const q = (t - SCHLAG) / 2100; if (q > 0 && q < 1) { g.strokeStyle = `rgba(120,190,255,${(0.26 * (1 - q) * (1 - q)).toFixed(3)})`; g.lineWidth = 2.5 * (1 - q) + 0.4; g.beginPath(); g.arc(x0, y0, R * 0.8 * (1 - Math.pow(1 - q, 3)), 0, 6.283); g.stroke(); }
        requestAnimationFrame(male);
      };
      male();
    }
    await warte(still ? 700 : 5900);
    if (!bereit()) { lade.classList.add("an"); while (!bereit() && performance.now() - t0 < 12000 && nr === lauf) await new Promise((r) => setTimeout(r, 60)); }
    if (nr !== lauf) return;
    removeEventListener("keydown", ende);
    if (!still) a.querySelector(".buehne").animate([{ transform: "none" }, { transform: "scale(1.12)" }], { duration: 600, easing: "ease-in" });
    await a.animate([{ opacity: 1 }, { opacity: 0 }], { duration: still ? 200 : 600, easing: "ease", fill: "forwards" }).finished.catch(() => {});
    if (nr === lauf) { a.hidden = true; a.getAnimations().forEach((x) => x.cancel()); }
  }
  window.argusAuftakt = auftakt;
  // Einmal pro Programmstart: sobald das große Fenster offen ist (beim Start oder in den ersten 20 s)
  let done = false;
  const start = () => { if (done || !get("argusAuftakt") || innerWidth < 480) return; done = true; auftakt(() => document.readyState === "complete"); };
  window.argus.getConfig().then((c) => {
    if (String(c.version || "").includes("TEST")) { done = true; return; } // automatische Tests: keine Animation
    if (c.expandedNow) start();
    window.argus.onExpanded?.((on) => { if (on && performance.now() < 20000) setTimeout(start, 60); });
  }).catch(() => {});
})();
