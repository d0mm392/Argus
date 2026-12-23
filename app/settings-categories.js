"use strict";
// Reiter der Einstellungen. Jeder Abschnitt (h4) trägt seinen Reiter in data-tab; die Reihenfolge der Abschnitte steht in index.html.
// Neue Einstellungen: in den passenden Abschnitt schreiben, nicht einen neuen Reiter anlegen.
//
// Seit 0.60.0 gibt es zwei Ansichten:
// - Einfach (Standard): nur die Einstellungen aus KEEP, in sechs Reitern. Alles andere bleibt auf seinem Wert und ist ausgeblendet.
// - Alle Einstellungen (System › Erweitert): die volle Liste in den bisherigen neun Reitern.
// Eine neue Einstellung erscheint nur in „Alle“, bis ihre ID hier in KEEP steht. Das ist Absicht: die einfache Ansicht bleibt kurz.
const KEEP = [
  // Allgemein
  "setUserName", "setRerun", "setLang", "updNote", "setUpdChannel", "setUpdCheck", "setAuto", "setOnTop", "setExport",
  "setPagesOn", "setGamingOn", "setTradeOn", "setIobOn",
  // Aussehen
  "designPick", "designNote", "palPick", "pickToggle", "shapePick", "lookBox", "setBgFx", "setUiScale", "setWinAlphaAll", "setWinAlphaReset",
  // KI und Stimme
  "setBackend", "setCcModel", "ccNote", "setKey", "setAiProv", "setAiModel", "setAiBase", "setAiKey", "setAiShare",
  "setMic", "setMicDev", "setTts", "setVoice", "setVoiceTest", "setMemory",
  // Dienste
  "setFriendsOn", "setSteamOn", "setSteamKey", "setSteamId", "setSteamHint", "setAuftakt", "dcSocialConnect", "dcSocialCancel", "dcSocialDisconnect", "dcSocialStatus", "dcSocialHelp", "setDcOnline", "dcFriendsUnavailable", "setDiscordOn", "setDiscord", "setDcBot", "dcBotState",
  "setOverlay", "setYtFilter", "ytFilterState", "setShareOpen", "setIobUrl", "setIobUser", "setIobPass", "setIobWrite", "setIobMsg",
  // Mining
  "setMiningOn", "setMineAddr", "fmRows", "fmNote", "fmAdd", "setPortalUrl", "setPortalLogin", "setPortalMsg", "setReportOn", "setFmNotify", "setOceanNotify",
  // System
  "setNotifyWin", "setCpuHot", "setGpuHot", "setSensors", "sensNote", "setSensSetup", "setLite", "setGfxSafe", "setYtHwDecode",
  "setCrash", "setCrashNow", "setDiagNote", "setAllSettings"
];
// 0.61.0 (Argus schlank, body.slim): diese Reiter, Abschnitte und Zeilen gibt es gar nicht mehr, auch nicht unter „Alle“.
const SLIM_TABS = ["KI und Stimme", "Mining"];
const SLIM_SECTIONS = ["Fehlerberichte", "Gaming-Seite", "Trading", "Watchlist und Portfolio", "Mining-Seite", "Tagesbriefing", "Smart Home (ioBroker)", "Freundesliste", "Discord-Overlay"];
const SLIM_IDS = ["setPagesOn", "setGamingOn", "setTradeOn", "setAutoOpen", "setWakeFront", "setMicFloat", "setAlerts", "setStatusOn", "setScaleAi", "setScaleStrata", "setBallLabels", "setIobOn"];
window.argusSettingsCategories = {
  slim: document.body.classList.contains("slim"),
  // Gibt es den Abschnitt bzw. die Zeile in der schlanken Version nicht mehr?
  goneSection(title, tab) { return this.slim && (SLIM_TABS.includes(tab) || SLIM_SECTIONS.includes(title)); },
  goneItem(el) {
    if (!this.slim) return false;
    const ids = [el.id, ...[...el.querySelectorAll("[id]")].map((c) => c.id)].filter(Boolean);
    return ids.some((id) => SLIM_IDS.includes(id)) && !ids.some((id) => this.keep.has(id) && !SLIM_IDS.includes(id));
  },
  order: ["Allgemein", "Seiten und Panel", "Kugel", "Aussehen", "KI und Stimme", "Freunde und Medien", "Mining", "Trading und Smart Home", "System"],
  minimalOrder: ["Allgemein", "Aussehen", "KI und Stimme", "Dienste", "Mining", "System"], // ohne KI und Mining: 4 Reiter
  minimalTab: { "Seiten und Panel": "Allgemein", "Kugel": "Aussehen", "Freunde und Medien": "Dienste", "Trading und Smart Home": "Dienste" },
  keep: new Set(KEEP),
  section(title, tab) { return this.order.includes(tab) ? tab : "System"; },
  // Gehört ein Element der Einstellungen zur einfachen Ansicht? (eigene ID oder eine ID darin)
  kept(el) {
    if (el.dataset.keep === "1" || (el.id && this.keep.has(el.id))) return true;
    for (const c of el.querySelectorAll("[id]")) if (this.keep.has(c.id)) return true;
    return false;
  }
};
