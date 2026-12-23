# Anforderungen Argus

Dokumentversion: 1.4 · gilt ab Argus 0.58.24

| Dok.-Version | Argus | Änderung |
|---|---|---|
| 1.4 | 0.58.24 | Neue Skins ausschliesslich opt-in; Klassisch ohne gespeicherte Auswahl, Theme-CSS von Klassisch isoliert |
| 1.3 | 0.58.23 | Getrennte Notizen, ehrliche Discord-Datenquelle, Einstellungen/Skins, Hintergrunddarstellung, Kontextmenüs und echtes Brave |
| 1.0 | 0.58.20 | Erste Fassung: Sicherheits-Hotfix Selbstverbesserung |
| 1.1 | 0.58.21 | Schutzprüfung nach tatsächlichem Ziel: R-FILE-1 erweitert, R-FILE-2, R-FILE-3 und R-FILE-5 neu, Grenzen in R-FILE-4 |
| 1.2 | 0.58.22 | R-PORTAL-DL-1: Hintergrund-Downloads des automatisch geladenen Portals ohne Speicherdialog abbrechen |

| ID | Anforderung | Tests | seit | Status |
|---|---|---|---|---|
| R-SELF-1 | Claude Code darf nur auf seinen isolierten Arbeitsordner zugreifen, technisch erzwungen. Voraussetzung jeder Wiedereinschaltung der Selbstverbesserung. | eigener Plan | – | offen |
| R-SELF-2 | Bis R-SELF-1 nachgewiesen ist, bleibt die Selbstverbesserung abgeschaltet. Wiedereinschalten nur durch eine neue Version, nie über Konfiguration, Umgebungsvariable oder Nutzereingabe. | `tests/hotfix.test.js` (T6, T9) | 0.58.20 | aktiv |
| R-SELF-3 | `selfimprove-pending.json` wird von keinem Selbstverbesserungs- oder Startpfad mehr ausgewertet, verändert oder gelöscht und von den automatischen Abläufen (Start, Profilumzug, Dateiverzeichnis, Suche) weder kopiert noch gelistet. Direkte Dateizugriffe mit Pfadangabe unterliegen R-FILE-1 bis R-FILE-5. | T8, T9, T10, T11, T12 | 0.58.20 | aktiv |
| R-SELF-4 | Inhalte aus Arbeits-, Archiv- und Sicherungsordnern der Selbstverbesserung werden von automatischen Abläufen (Start, Profilumzug, Dateiverzeichnis, Suche einschließlich der Dateisuche in `actions.js`) weder gelesen, kopiert, geladen noch ausgeführt; sie erscheinen nicht in Suchtreffern und werden über Suchbefehle nicht geöffnet. Direkte Dateizugriffe mit Pfadangabe unterliegen R-FILE-1 bis R-FILE-5. | T10, T11, T12, T14 | 0.58.20 | aktiv |
| R-FILE-1 | Lesen und Auflisten mit Pfadangabe (KI-Werkzeug `datei_lesen` in Argus, Strata und im MCP-Server) lehnen Argus-Profilordner (`argus-desktop`, `jarvis-desktop`, `AppData\…\Jarvis`, der tatsächliche Datenordner `ARGUS_USERDATA`), Daten der Selbstverbesserung und Zugangsdaten ab. Geprüft werden angegebener Pfad **und** tatsächliches Ziel (`fs.realpathSync.native`). Abgelehnt werden außerdem Geräte- und Namensraumpfade (`\\.\`, `\??\`, `\\?\Volume…`, `\\?\GLOBALROOT…`), UNC- und Netzpfade (auch verbundene Netzlaufwerke), alternative Datenströme, nicht auflösbare Ziele und Dateien mit mehreren harten Verknüpfungen. Listen führen geschützte Einträge und solche Dateien nicht auf; Verknüpfungen erscheinen nur mit Namen. | `tests/pathguard.test.js` P1–P8, P12, P13; T13 | 0.58.20, erweitert 0.58.21 | aktiv, Grenzen R-FILE-4 |
| R-FILE-2 | Öffnen durch KI-Werkzeuge und Sprachbefehle (`actions.run`, Werkzeug `oeffnen` in Argus und Strata) geht nur über `actions.openGuarded`: dieselbe Prüfung wie R-FILE-1, dann nur Ordner und Dateitypen einer Positivliste (Dokumente, Bilder, Audio, Video, Archive). Programme, Skripte, Verknüpfungsdateien (`.lnk`, `.library-ms`, `.search-ms`, `.scf` …) und unbekannte Typen werden nicht geöffnet; `.url` nur mit `http`/`https`, geöffnet wird dann die Adresse selbst. | P6, P11a, P11c, T14 | 0.58.21 | aktiv |
| R-FILE-3 | Programmstart durch Sprachbefehle (`launchApp`) für Programme aus Startmenü und Desktop: `.exe` mit erlaubtem tatsächlichem Ziel; `.lnk` nur, wenn das Ziel eine vorhandene, erlaubte `.exe` ist, die Verknüpfung **keine Argumente** hat und der Arbeitsordner erlaubt ist; gestartet wird das geprüfte Ziel selbst, nicht die Verknüpfung. Keine Ketten, kein Start ohne feststellbares Ziel, keine harten Verknüpfungen. `.url` nur mit `http`/`https` oder `steam:`, `com.epicgames.launcher:`, `battlenet:`. Aus der Startmenü-Liste von Windows (`Get-StartApps`) werden nur App-IDs übernommen, die zu einer Anwendung im Manifest eines installierten Pakets gehören (`Get-AppxPackage`) und die keine Verknüpfung in Startmenü oder Desktop trägt; Bei unvollstaendiger Kollisionssuche (ausgelassene/verknuepfte Ordner, Tiefengrenze, Lese- oder Prueffehler) werden keine Paket-App-IDs freigegeben; gestartet werden nur App-IDs aus dieser geprüften Menge; eingebaute Programme (Explorer, Rechner, Editor, Task-Manager) werden über ihren geprüften absoluten Pfad im Windows-Ordner gestartet. Nicht prüfbare Kandidaten überspringt die Programmsuche. | P6, P11b, P15, T14 (die PowerShell-Abfrage der installierten Pakete selbst nur als Attrappe, siehe R-FILE-4) | 0.58.21 | aktiv |
| R-FILE-5 | Dateiverzeichnis, Schnellsuche, Dateisuche und Programmsuche (`files.js` build/quickSearch, `actions.js` findFile/scanApps) und die Spieleerkennung (Steam-Bibliotheken, Epic-Manifeste) prüfen jeden Ordner direkt vor dem Lesen (`enterDir`: keine Verknüpfung laut `lstat`, kein geschützter Name oder Ordner, keine Zugangsdaten-Ordner); gelesene Manifeste laufen durch `checkPath(…, { read: true })` und Startordner über ihr tatsächliches Ziel (`walkRoot`); nicht auflösbare und `subst`-Laufwerke werden übersprungen. Suchtreffer werden gegen ihr tatsächliches Ziel geprüft, Dateien mit mehreren harten Verknüpfungen entfallen; geschützte Pfade werden schon vor dem Kürzen der Kandidaten verworfen, die Inhaltssuche fragt mehr Treffer ab und kürzt erst nach dem Filtern. Der Suchbegriff der Windows-Inhaltssuche wird nur als Daten an PowerShell übergeben, nie als Code. | P9, P10, P11b, P11c, P14, P16, P17, T11, T12 | 0.58.21 | aktiv |
| R-FILE-4 | Dokumentierte Grenzen der Schutzprüfung (Tabelle unten). Grenzen, die eine Schutzanforderung nicht erfüllen, sind als **offen** markiert. | – | 0.58.21 | bekannt |

## Portal-Downloads

| ID | Anforderung | Tests | seit |
|---|---|---|---|
| R-PORTAL-DL-1 | Downloads aus dem automatisch geladenen, unsichtbaren Portal-Fenster werden vor einem nativen Speicherdialog abgebrochen. Der Schutz gilt nur für die Portal-Sitzung. Downloads aus dem ausdrücklich geöffneten, sichtbaren Portal-Fenster bleiben möglich; Argus setzt keinen Speicherpfad und öffnet keine heruntergeladenen Dateien. Nach abgebrochener Startnavigation kann der Nutzer die Seite erneut öffnen; eine bereits geladene Seite behält ihren Zustand. Datenabfrage und Widget bleiben nutzbar. | `tests/portal-download.test.js`: echte Electron-Download-/Weiterleitungsereignisse mit In-Memory-Fixture, Seiten-/Widget-Gegenprobe und tatsächlichem Link-Klick; keine Original-Sitzung | 0.58.22 |

## R-FILE-4: Grenzen der Schutzprüfung (0.58.21)

| Grenze | Status | Auswirkung |
|---|---|---|
| Prüfzeitpunkt und Zugriff sind nicht atomar | **offen** | Ein Prozess, der zwischen Prüfung und Zugriff einen Ordner auf dem Weg durch eine Verknüpfung ersetzt, kann das Ziel ändern. Gelesen, geöffnet und gestartet wird der aufgelöste Pfad; das verkleinert das Zeitfenster, schließt es aber nicht. Voraussetzung ist ein bereits laufendes Programm mit Schreibrechten im Benutzerprofil. |
| Gestartete Programme | **offen** (außerhalb der Pfadprüfung) | Ein über Sprachbefehl gestartetes Programm läuft mit den Rechten des Nutzers und kann selbst beliebige Dateien lesen. Die Prüfung stellt nur sicher, dass Argus kein geschütztes Ziel startet und keine Pfade als Argumente übergibt. |
| Standardprogramme geöffneter Dateien | **offen** (Rest) | Erlaubte Dateitypen öffnet Windows mit ihrem Standardprogramm. Wertet ein solches Programm Verweise in der Datei aus (z. B. Verknüpfungen in Office-Dokumenten), prüft Argus diese nicht. |
| Fehlalarme | bekannt | Über KI und Sprache nicht nutzbar sind: Dateien mit mehreren harten Verknüpfungen, Netzpfade (auch verbundene Laufwerke), unbekannte Dateitypen, Startmenü- und Desktop-Verknüpfungen mit Argumenten (z. B. Browser-Profile) oder ohne lesbares Ziel (z. B. manche Office-Verknüpfungen) und Desktop-Programme, die nur als App-ID in der Startmenü-Liste vorkommen. Bei vollstaendiger Kollisionssuche startbar sind Paket-Apps aus installierten Paketen über ihre App-ID (z. B. Office aus dem Store). |
| Geschützter Bereich | bekannt | Geschützt sind Profilordner, Daten der Selbstverbesserung und die Zugangsdaten-Muster. Programmordner und Gedächtnisordner sind nicht gesperrt; das Gedächtnis ist über die Gedächtniswerkzeuge ohnehin zugänglich. |
| Windows-Inhaltssuche | bekannt | Treffer werden nachträglich gefiltert. Was die Windows-Suche selbst indiziert, steuert Argus nicht. Die echte Abfrage gegen den Suchindex ist nur mit ersetzten COM-Aufrufen getestet (P14). |
| Claude Code | bekannt | Claude Code bekommt in Argus nur die Argus-Werkzeuge (`--allowedTools`). Eingebaute Werkzeuge von Claude Code sind über diese Freigabe ausgeschlossen, nicht über die Schutzprüfung. |
| Windows-Testnachweise | teilweise **offen** | P3/P3b (einschließlich verkürztem geschütztem Ordnernamen) und P13 (`subst`) sind in der vorhandenen VM unter Node 20 und 24 bestanden. P5 (symbolische Links) besteht auf dem Host unter beiden Laufzeiten, bleibt im VM-Konto mangels Rechten übersprungen. Echte `.lnk`-Dateien und Programm-/Dokumentzugriffe wurden am gebauten Paket in der VM geprüft. `Get-AppxPackage`/`Get-StartApps`, Windows-Suchindex-COM und Paket-App-Aktivierung bleiben ohne echten Integrationstest; diese Prüfungen verwenden weiterhin Attrappen. Einzelheiten und verbleibende allgemeine Testfehler stehen in `ABSCHLUSS-0.58.21.md`. |
| Großschreibung | bekannt | Verglichen wird ohne Unterscheidung von Groß- und Kleinbuchstaben im ASCII-Sinn. Die geschützten Namen enthalten nur ASCII. |

## Erweiterungen ab 0.58.23

- R-DC-SOCIAL (0.58.25): Einmalige öffentliche Argus-App, reguläres SDK-OAuth/PKCE mit openid sdk.social_layer_presence je Nutzer; Konto verbinden/Status/Name/Abbrechen/Trennen und Hilfe ohne Developer-Einrichtung für Nutzer. Windows-x64-SDK-Laufzeit mit Signaturprüfung/Lizenzhinweisen bündeln; keine Client-Secrets/Token im Paket. Windows-Kontoschutz ohne Klartext-Fallback, separate Token-Datei, Freunde nur im Speicher; Trennen löscht lokal und versucht Widerruf, verspätete Ereignisse dürfen kein Konto wiederherstellen. Nur echte Discord-Freunde online/idle/dnd zusätzlich, ID-Deduplizierung, Markierungen nur auf Extras; Sprachkanäle erhalten. Tests: discord-social, discord-social-guard, discord-additional, discord-social-ui; echter SDK-Login/Restore/Widerruf separat mit Einwilligung.

- R-NOTES-PAGE: Notizbuecher und Geometrie je stabiler Hauptseiten-ID; verlustfreie einmalige Start-Migration ohne Ueberschreiben bestehender Daten; bestaetigte letzte Speicherung und getrennte Sicherung. Tests: notes-store, notes-pages, notes-layout.
- R-DC-VOICE: Sprachkanal-Teilnehmer unabhaengig von Freundschaft/Markierung erhalten; ID-Deduplizierung. Keine Server-Onlineliste als Freundesersatz. Ohne freigegebenen offiziellen Relationship-Zugriff bleibt der Online-Freundezusatz mit Hinweis nicht verfuegbar; alte Optionswerte bleiben gespeichert. Tests: discord-list, friends-settings.
- R-UI-SETTINGS: Acht Kategorien mit Suche und Tastatur; funktionale reduzierte Bewegung. Ab 0.58.24 ausschliesslich Klassisch. Tests: settings, classic-theme.
- R-ECO-1: Sparoptik (Einstellung ecoLook: ruhe/immer/aus, Standard ruhe). Im Leerlauf bzw. immer: Klasse eco-calm am body, Dauer-Animationen (Schimmern, Pulse) pausieren, Laufband in Schritten (8/s); bei „immer“ zusätzlich Pixeldichte 1 und höchstens 30 Bilder/s. Grund: Desktopfenster-Manager und Argus-GPU im Leerlauf (Domi 04.11.). Test: tests/ui.test.js R-ECO-1.
- R-BG-PRESENT: Gemeinsame Einstellung eco/fluid fuer Einstellungen und Kontextmenue; neuer Standard fluid fuer sichtbare inaktive Fenster, verborgen/minimiert Drosselung erlauben. Bestehende FPS-Werte erhalten. Tests: background-presentation, menus; Messung des Produkt-Renderers getrennt dokumentieren.
- R-MENU-ACCESS: Tastatur, Untermenue-Fokus/Zurueck, korrekte Auswahl und Position; native Textbearbeitungsrollen und kontextbezogene Widget-Menues. Tests: menus. Eine gezielte Menuepruefung ersetzt keinen Nachweis der gesamten allgemeinen UI-Suite.
- R-YT-INTEGRATED: Ab 0.58.24 ausschliesslich integriertes Electron-WebContentsView, kein externes Brave-Ersatzfenster. Hintergrunddeckkraft, Radius, Rahmen und Schatten live und dauerhaft speichern; Video/Bedienelemente deckend, Layout erhalten. Ein regulärer Netzwerkfilter ohne Scriptlet-/Warnungsmanipulationen; echte Bild-/Tonwiedergabe mit getrenntem Profil pruefen, keine dauerhafte Werbefreiheit zusagen. Tests: youtube-settings, youtube-mode und isolierter Live-Test.
- R-YT-CRASH-1: Ab 0.59.4 Absturz-Bremse für YouTube. Ein Video wird vor dem Laden synchron als ladend vermerkt (ytLoading) und nach 30 s stabiler Wiedergabe freigegeben. Steht der Vermerk beim Start noch da oder stürzt die YouTube-Ansicht bzw. der Grafikprozess beim Video ab, wird das Video gesperrt (ytBad, max. 20), nie automatisch wieder geladen, und YouTube öffnet beim Start nicht von selbst, sondern auf der Startseite. Zweiter Absturz der Ansicht in 60 s schließt YouTube. Grafikabsturz beim Video schaltet die Hardware-Videodekodierung ab dem nächsten Start ab (Einstellung „Videos mit Hardware-Dekodierung abspielen“). Tests: youtube-guard, youtube-crash.
- R-YT-FILTER-NOREDIRECT: Ab 0.59.7 liefert der YouTube-Netzwerkfilter nie redirectURL (Electron 33 stürzt in ProxyingURLLoaderFactory::HandleBeforeRequestRedirect ab, belegt per Minidump vom Kollegen-PC), sondern cancel. Test: youtube-guard (Wrapper und echter Ghostery-Blocker).
- R-DIAG-1: Ab 0.59.5 Selbstdiagnose, nur lokal. Blackbox (diag.js, blackbox.log, beim Start zu blackbox.prev.log) mit synchron geschriebenen Kurzzeilen zu YouTube, Prozessen, Standby, Einstellungsnamen. Electron-crashReporter ohne Upload, höchstens 5 Abbilder. Sicherheitsstart nach 2 unerwarteten Enden in Folge (safe-start.json): ohne Grafikbeschleunigung, YouTube/Twitch nicht automatisch, nach 90 s stabil zurückgesetzt. „Diagnose speichern“ legt eine bereinigte Zip auf den Desktop, ab 0.59.6 mit den drei neuesten Absturz-Abbildern als Daten und chromium.log/.prev (enable-logging, log-level 1). Tests: diag.
- R-DIAG-2: Ab 0.59.8 enthält die Diagnose funktionen.json (Ja/Nein und Zustände je Funktion, keine Namen/Schlüssel/Adressen), einstellungen.json (diag.settings: private Schlüssel nur gesetzt/leer), prozesse.json (getAppMetrics), versionen.json. Blackbox: Hänger > 3 s, Speicher alle 10 min, Bildschirme, Update-Ereignisse; neues Absturz-Abbild beim Start als Fehlerbericht. Tests: diag.

- R-UI-CLASSIC: Apple-Skins, Auswahl und Vorschauen vollstaendig entfernen. Gespeicherte Apple-Auswahl ausschliesslich auf classic migrieren; sonstige Einstellungen unveraendert. Originales style.css vor Skins unveraendert, funktionale Verbesserungen erhalten. Test: classic-theme mit Original-CSS und berechneten Styles, settings, menus.

## Erweiterungen ab 0.58.27

- R-START-GUARD: Fehler im Startablauf werden protokolliert (argus-error.log, Fehlerverlauf); Schritte vor/nach dem Fenster einzeln abgesichert, das Fenster erscheint trotzdem; scheitert der Start, Meldung und Beenden statt unsichtbarem Prozess mit Einzelinstanz-Sperre; unhandledRejection protokolliert. Tests: startup-guard, VM-Installation/Update.
- R-UI-APPLE (zurückgestellt 0.58.27): Apple-Modus entfernt, gesichert (archiv/apple-modus-0.58.26); gespeichertes uiMode apple → klassisch, ui-start.json (Datei) entfernt, sonst Profil unverändert. Tests: ui-apple-removed.

## Erweiterungen ab 0.59.0

- R-SHARE (0.59.0): Bildschirm übertragen zwischen zwei Argus, nur Ansehen, keine Fernsteuerung. Start immer durch den Nutzer: Code erzeugen, Gegenseite fragt an, Aufnahme und Senden erst nach „Annehmen“. Rote Leiste mit „Beenden“ während des Sendens (vom Mitschnitt ausgenommen), Tray-Eintrag zum Beenden. Bild und Systemton (Windows, nur ganzer Bildschirm) im selben WebRTC-Stream. Vermittlung PeerJS-kompatibel, Adresse ist ein Hash des Codes, Nachrichten AES-GCM-verschlüsselt mit Schlüssel aus dem Code; Server sieht weder Code noch Namen noch SDP. TURN optional, Passwort verschlüsselt (SEALED), nie in Exporten. Jede Übertragung neuer Code. Tests: share-core (Unit R-SHARE-1…6), share (Electron Ende zu Ende R-SHARE-10…27, R-DLG-1).

## 0.60.0 – Einfache Einstellungen und Designs
- **R-SET-MIN-1** Die Einstellungen öffnen in der einfachen Ansicht: höchstens 90 sichtbare Regler in sechs Reitern (Allgemein, Aussehen, KI und Stimme, Dienste, Mining, System). Welche Regler dazugehören, steht allein in `KEEP` in app/settings-categories.js. Test: tests/settings.test.js.
- **R-SET-MIN-2** „Alle Einstellungen zeigen“ (System › Erweitert) bringt die volle Liste in neun Reitern zurück; Werte ausgeblendeter Einstellungen bleiben unverändert. Test: tests/settings.test.js.
- **R-DES-2** Aussehen › Design bietet sieben Gesamt-Designs als Kacheln (Klassisch, Ruhig, Klar, Glut, Graphit, Mitternacht, OLED-Schwarz); das Design gilt je Seite (pageLooks.design). Test: tests/designs.test.js.
- **R-DES-3** Ein Fenster-Design (data-look) gewinnt gegen die flache Fläche eines Gesamt-Designs. Test: tests/designs.test.js (Screenshots looks-panel-*).

## 0.61.0 – Argus schlank
- **R-SLIM-1** KI, Stimme, Mining, Gaming, Trading und Fehlerberichte sind abgeschaltet (SLIM in main.js, set-config kann sie nicht wieder einschalten) und in Panel, Reitern, Menüs, Einstellungen und Einrichtung unsichtbar. Test: tests/ui.test.js (R-SLIM-1, R-MENU-2), tests/settings.test.js.
- **R-SLIM-2** Höchstens je vier Designs, Kugelformen und Farbwelten. Test: tests/designs.test.js, tests/ui.test.js (R-OPT-11, R-DES-1).
- **R-SET-CARD-1** Einstellungen in der schlanken Version: vier Reiter, Abschnitte als Gruppen-Karten (g-first/g-last runden die Ecken). Test: tests/settings.test.js.

## 0.61.1 – Feinschliff
- **R-UI-1 (neu)** Einstellungen füllen das Argus-Fenster (Rand ≤ 8 px), Abschnitte als ganze Karten in Spalten (.set-sec). Test: tests/ui.test.js, tests/settings.test.js.
- **R-MENU-SLIM-1** Rechtsklick- und Tray-Menüs zeigen in der schlanken Version nur Kernpunkte (SLIM_ON in main.js). Das volle Menü prüft tests/menus.test.js (SLIM_ON false).

## 0.63.0 – Wirklich schlank
- **R-SLIM-3** KI, Stimme, Spracherkennung, Mining/Foreman, Portal, Trading, ioBroker, Briefing, Report und Selbstverbesserung sind samt Modulen, Paketen und IPC-Kanälen entfernt. Test: tests/unit.test.js (R-PACK-1), tests/ui.test.js (R-QUAL-1/2).
- **R-MCP-1 (neu)** Der Konnektor „argus“ bietet nur Gedächtnis und Dateien. Test: tests/unit.test.js.
- **R-ZOOM-1** Fenster kleiner/größer ziehen zoomt die angeordneten Blöcke (Bezug freeLayout._ref), nichts ragt aus dem Panel. Test: tests/zoom-layout.test.js.
- **R-EYE-1** Startanimation und Wiederherstellen-Knopf zeigen das Auge; es schaut sich um und blinzelt.

## 0.63.1 – Umrandung wählbar
- **R-FR-RAND-1** Steam- und Discord-Liste lassen sich per Rechtsklick einzeln umranden; gespeichert je Seite in pageLooks[Seite].frRand. Test: tests/friends-border.test.js.

## 0.63.2 – Fenster-Deckkraft in Prozent
- **R-WA-1** Regler „Deckkraft der Fenster“ (winStyle._all, je Seite) gilt für alle Fenster; eigener Wert je Fenster (Rechtsklick, 10-%-Schritte) gewinnt; „Standard“ entfernt ihn. Test: tests/window-alpha.test.js.
