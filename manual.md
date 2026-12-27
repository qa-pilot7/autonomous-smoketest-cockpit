# Anleitung

[← Zurück zur Projektübersicht](../README.md)

**Einstieg:** [Starten](#starten) · [Erster Test](#erster-test) · [Eigene Website testen](#eigene-website-testen)

**Arbeiten mit dem Cockpit:** [Bedienung](#bedienung) · [Agenten](#agenten) · [KI einschalten](#ki-einschalten-optional) · [Skills](#skills)

**Nachschlagen:** [Daten und Datenschutz](#daten-und-datenschutz) · [Probleme lösen](#probleme-lösen) · [Grenzen](#grenzen)

## Starten

Voraussetzung ist [Node.js](https://nodejs.org) ab Version 22.18. Die installierte Version zeigt `node -v`.

Wechsle im Terminal in den Projektordner und führe aus:

```bash
npm install
npm start
```

`npm install` ist nur beim ersten Mal nötig. Beim ersten Start wird außerdem einmalig der Testbrowser geladen. Danach öffnet sich `http://localhost:4300`. Mit Strg+C im Terminal beendest du das Cockpit.

## Erster Test

Zum Kennenlernen gibt es eine Übungsseite, die lokal läuft und eingebaute Fehler hat.

1. Drücke „Übungsseite eintragen“.
2. Trage unter „Testzugang und weitere Einstellungen“ `demo@example.com` und `geheim123` ein. Ohne diese Daten fehlen die Tests mit gültiger Anmeldung.
3. Drücke „Website ansehen“ und warte, bis der Testplan bereit ist.
4. Prüfe den Testplan und gib ihn frei.
5. Gib unter „Testfälle“ die riskanten Testfälle einzeln frei oder lehne sie ab.
6. Starte die Tests in der Übersicht.
7. Ordne unter „Abweichungen“ ein, was gefunden wurde.
8. Sieh dir unter „Bericht“ das Ergebnis an oder lade es herunter.

<details>
<summary><b>Auflösung: Diese Fehler sind eingebaut</b></summary>

- keine Meldung bei fehlendem Passwort
- ein kaputter Link
- auf `/produkte`: ein Skriptfehler
- auf `/produkte`: zu schwacher Kontrast
- auf `/produkte`: eine zu breite Tabelle

</details>

## Eigene Website testen

> [!IMPORTANT]
> Teste nur Websites, für die du die Erlaubnis hast. Öffentliche Übungsseiten sind zum Beispiel https://www.saucedemo.com und https://practicesoftwaretesting.com.

Beim Anlegen eines Projekts legst du fest:

| Angabe | Bedeutung |
|---|---|
| Adresse | Nur diese Domain wird getestet, mit und ohne `www`. |
| Seitenzahl | Wie viele Seiten das Cockpit höchstens ansieht, 1 bis 20. |
| Was soll die Website können? | Deine Anforderungen. Sie stehen im Testplan. Testfälle entstehen daraus nur mit KI. |
| Testzugang | Benutzername **und** Passwort eines **Testkontos**, nie eines persönlichen Kontos. |
| Weitere erlaubte Domains | Zum Beispiel `shop.beispiel.de`. Subdomains gelten als eigene Domain. |
| Cookie-Banner ablehnen | Standardmäßig eingeschaltet, damit Banner die Tests nicht stören. |
| KI verwenden | Nur wählbar, wenn die [KI eingerichtet](#ki-einschalten-optional) ist. |

Leitet die Website auf eine andere Domain um, fragt das Cockpit nach. Sperrt sie automatische Zugriffe, meldet das Cockpit dies und umgeht die Sperre nicht.

### Was darf das Cockpit?

| Aktion | Regel |
|---|---|
| Seiten lesen, Felder ausfüllen ohne abzusenden, einfache Suche | Mit dem Testplan freigegeben. Sendende Anfragen (alles außer GET, HEAD und OPTIONS) blockiert der Browser. |
| Schaltflächen drücken und Formulare absenden, auch Suchen, die Daten senden | Einzelfreigabe je Testfall, keine automatische Wiederholung |
| Auf eine andere Domain wechseln | Gesperrt |
| Links wie Abmelden, Löschen oder Kasse aufrufen | Geschieht nie automatisch |
| Seiten aufrufen, die `robots.txt` sperrt | Geschieht nicht, auch nicht beim Prüfen von Links. Ausnahme ist die Startadresse, die du selbst eingibst. |

Ändert sich ein Testfall nach der Freigabe, verfällt sie.

## Bedienung

Arbeitet ein Agent, erscheint oben eine Leiste mit dem aktuellen Schritt, **Pause** und **Stopp**. Es arbeitet immer nur ein Agent, und solange sind Änderungen gesperrt. Zahlen an den Reitern zeigen, wo etwas auf dich wartet.

| Reiter | Was du dort tust |
|---|---|
| Übersicht | Nächsten Schritt sehen, Tests starten, Ergebnis und Risikoabdeckung ablesen |
| Agenten | Agenten beobachten und einstellen, Skills verwalten |
| Testplan | Risiken bewerten oder abwählen, Plan freigeben |
| Testfälle | Neue Testfälle beauftragen, über riskante entscheiden, Schritte und Playwright-Code ansehen |
| Läufe | Ergebnisse und Bilder jedes Laufs ansehen, Allure-Bericht öffnen |
| Abweichungen | Fehler einordnen, nachtesten, schließen |
| Bericht | Stakeholder-Bericht, Endekriterien und Rückverfolgbarkeit ansehen |
| Protokoll | Nachlesen, wer wann was getan hat |
| Einstellungen | Testzugang ändern, KI-Verbindung prüfen, Projekt löschen |

### Testplan

Die Stufe eines Risikos ergibt sich aus Eintritt mal Auswirkung, jeweils von 1 bis 3. Ab 6 gilt es als hoch, ab 3 als mittel. Hohe Risiken werden zuerst getestet.

Bei der Anmeldung gibt es zwei getrennte Risiken, damit im Bericht klar ist, was geprüft wurde:

| Risiko | Geprüft durch |
|---|---|
| Anmeldung lässt falsche Personen hinein | Falsche oder fehlende Zugangsdaten werden abgewiesen, das Passwort ist verdeckt. |
| Anmeldung sperrt berechtigte Personen aus | Gültige Testnutzer kommen hinein. |

Ältere Projekte haben dafür nur ein Risiko. Dort erscheint der Knopf **„Risiken trennen“**, der die Testfälle neu zuordnet. Testfälle, Freigaben und Ergebnisse bleiben erhalten.

> [!WARNING]
> **Nach der Freigabe steht der Plan fest.** Trage vorher den Testzugang ein und stelle Agenten und KI ein. „Neu erkunden“ im Reiter „Agenten“ ist nur vor der Freigabe möglich und ersetzt Risiken und Testplan ohne Rückfrage.

Stoppst du, während die Testfälle entstehen, gibst du den Plan danach neu frei.

### Tests starten

Es laufen alle freigegebenen Testfälle, im Hintergrund oder mit sichtbarem Browser. Mögliche Ergebnisse:

| Ergebnis | Bedeutung |
|---|---|
| **bestanden** | Das erwartete Ergebnis ist eingetreten. |
| **fehlgeschlagen** | Es entsteht eine Abweichung. |
| **instabil** | Erst fehlgeschlagen, bei der Wiederholung bestanden. Auch daraus wird eine Abweichung. |
| **abgebrochen** | Kein Ergebnis, zum Beispiel nach einem Stopp. Den Grund findest du unter „Läufe“. |

Eine Anmeldung gilt nur als gelungen, wenn das Formular verschwindet und die Website ohne Fehlercode antwortet.

### Berichte lesen

Der **Stakeholder-Bericht** zeigt als Diagramme das Gesamtergebnis, die Ergebnisse je Risiko und den Verlauf der letzten zehn Läufe. Darunter stehen offene Abweichungen, Endekriterien, nicht getestete Bereiche und alle Testfälle.

- **Immer aktuell:** „Ansehen“ berechnet den Bericht bei jedem Aufruf neu, danach aktualisiert er sich selbst. Ergebnisse eines laufenden Tests erscheinen, sobald er beendet ist.
- **Fester Stand:** „Herunterladen“ speichert den jetzigen Stand als Datei. Lade ihn nach neuen Läufen erneut herunter.
- **Was zählt:** Maßgeblich ist je Testfall das letzte echte Ergebnis. Bricht ein Lauf ab, bleiben ältere Ergebnisse stehen, und der Bericht weist darauf hin.
- **Nicht geprüft:** Zu diesem Risiko gibt es keinen Testfall. Es zählt nie als bestanden.

Der **Allure-Bericht** zeigt immer nur einen einzelnen Lauf und entsteht zu jedem Lauf mit Ergebnissen. Du öffnest ihn im Reiter „Läufe“. Nach „Risiken trennen“ gilt die neue Zuordnung dort erst ab dem nächsten Lauf.

### Neue Testfälle beauftragen

Fehlt dir etwas, beschreibst du es in eigenen Worten. Das geht nach der Freigabe des Testplans.

1. Trage den Auftrag unter „Testfälle“ oder beim Agenten „Testfallerstellung“ ein, zum Beispiel: *Prüfe die Anmeldung und die Darstellung auf dem Tablet.*
2. Drücke „Testfälle vorschlagen“. Dabei wird noch nichts ausgeführt.
3. Lies die **Empfehlung**: womit du beginnen solltest und warum. „Offene Punkte“ nennt, was sich nicht testen lässt oder welche Angabe fehlt.
4. Übernimm Vorschläge einzeln, nur die empfohlenen oder alle. Den Rest verwirfst du.

Übernommene harmlose Testfälle sind sofort freigegeben, riskante gibst du danach noch einzeln frei. Vorhandene Testfälle bleiben unverändert.

| | Ohne KI | Mit KI |
|---|---|---|
| Versteht | Stichwörter zu Anmeldung, Formularen, Suche, mobiler Ansicht, Barrierefreiheit, Links, Skriptfehlern, Erreichbarkeit | freien Text, auch fachliche Regeln |
| Seiten eingrenzen | Pfad nennen, zum Beispiel `/kontakt` | in eigenen Worten |
| Kosten | keine | eine Anfrage je Auftrag |

Auch ohne KI kannst du Aufträge zur Anmeldung eingrenzen: „positive Anmeldung“ schlägt nur gültige Anmeldungen vor, „negative Anmeldung“ nur abgewiesene.

> [!TIP]
> Hast du den Testzugang erst später eingetragen, gib den Auftrag „Prüfe die Anmeldung“. Dann werden auch die Tests mit gültiger Anmeldung vorgeschlagen.

### Abweichungen bearbeiten

Eine Abweichung ist ein Verdacht, kein bewiesener Fehler. So gehst du vor:

1. **Ansehen:** Vergleiche erwartetes und tatsächliches Ergebnis, Bild und Schritte. „Trace öffnen“ zeigt den Ablauf im Detail. Testfälle mit Zugangsdaten haben bewusst keinen Trace.
2. **Einordnen:** Wähle Produktfehler, Testfehler, Umgebungsproblem oder Duplikat.
3. **Nachtesten:** Ist der Fehler behoben, setze „Fix prüfen“ und starte den Nachtest. Schlägt er wieder fehl, ist die Abweichung wieder offen.
4. **Schließen:** Das machst immer du, nie ein Agent.

Findet der E2E-Agent ein Element nicht mehr, schlägt er manchmal einen Ersatz vor. Prüfe zuerst, ob das alte Element absichtlich fehlt.

## Agenten

| Agent | Aufgabe | Du entscheidest |
|---|---|---|
| Testmanagement | Website erkunden, Risiken bewerten, Testplan entwerfen | Risiken, Umfang, Planfreigabe |
| Testfallerstellung | Testfälle nach ISTQB-Verfahren ableiten, mit Bezug zum Risiko | Riskante Testfälle |
| E2E-Tests | Playwright-Code erzeugen und ausführen, Belege sammeln, Reparaturen vorschlagen | Einordnung, Reparatur, Schließen |

Der Reiter „Agenten“ zeigt je Agent Status, Rechte, KI-Verbrauch und die letzten Aktivitäten.

### Agenten einstellen

Klappe im Reiter „Agenten“ beim gewünschten Agenten „Einstellungen“ auf:

| Einstellung | Agent | Standard |
|---|---|---|
| Modell | Testmanagement, Testfallerstellung | `claude-opus-5-6` |
| Aufwand: niedrig, mittel, hoch | Testmanagement, Testfallerstellung | mittel |
| Zusätzliche Risiken der KI | Testmanagement | höchstens 5 |
| Zusätzliche Testfälle der KI | Testfallerstellung | höchstens 10 |
| Skills, höchstens 5 | Testmanagement, Testfallerstellung | `grenzwertanalyse` bei der Testfallerstellung |
| Wiederholungen harmloser Tests nach einem Fehler | E2E-Tests | 1 |

Mehr Aufwand kann bessere Vorschläge bringen, dauert aber länger und kostet mehr.

Du speicherst für dieses Projekt oder für alle. **Einstellungen eines Projekts haben Vorrang.** Rechte und Freigaberegeln sind nicht einstellbar.

## KI einschalten (optional)

Ohne KI arbeiten die Agenten mit festen Regeln und liefern wiederholbare Testfälle. Mit KI schlagen sie zusätzlich fachliche Risiken und Testfälle aus deinen Anforderungen vor.

1. Richte den Zugang auf einem der beiden Wege ein:
   - Führe `ant auth login` aus ([Anleitung](https://platform.claude.com/docs/en/cli-sdks-libraries/cli/quickstart)).
   - Oder kopiere `.env.example` nach `.env` und trage dort `ANTHROPIC_API_KEY` ein, ohne `#` am Zeilenanfang.
2. Starte das Cockpit neu.
3. Kreuze beim neuen Projekt „KI verwenden“ an. Unter „Agenten“ kannst du sie bis zur Planfreigabe je Agent ein- und ausschalten.

Gut zu wissen:

- **Kosten:** Es fallen höchstens zwei Anfragen je Projekt an. Jede erneute Erkundung, jeder Probelauf und jeder Auftrag mit KI kommt dazu. Den Verbrauch siehst du unter „Agenten“.
- **Guthaben:** Du brauchst API-Guthaben bei Anthropic ([aufladen](https://platform.claude.com/buy_credits)). Ein Claude-Abo zählt dafür nicht. „Verbindung prüfen“ unter „Einstellungen“ testet auch das, mit einer sehr kleinen kostenpflichtigen Anfrage.
- **Was gesendet wird:** Seitentexte, Feldnamen, deine Anforderungen, Aufträge und zugeordnete Skills gehen an Anthropic, der Testzugang nicht.
- **Aufbewahrung:** Das voreingestellte Modell setzt voraus, dass Anthropic Anfragen 30 Tage aufbewahren darf.
- **Kontrolle:** Die KI macht nur Vorschläge. Testfälle mit Elementen, die es auf der Seite nicht gibt, werden verworfen. Ob ein Testfall riskant ist, entscheidet immer eine feste Regel.
- **Ausfall:** Fällt die KI aus, arbeitet der Agent mit den festen Regeln weiter und zeigt im Testplan einen Hinweis.

## Skills

Ein Skill ist eine fachliche Anleitung für die KI, zum Beispiel mit Regeln für euren Shop. **Ohne KI haben Skills keine Wirkung.**

Mitgeliefert sind `grenzwertanalyse` und `formulare` für Testfälle sowie `risikobewertung` für Risiken. Sie sind schreibgeschützt, lassen sich aber kopieren.

So legst du einen eigenen Skill an:

1. Drücke unter „Agenten“ ganz unten „Neuer Skill“ oder kopiere einen vorhandenen.
2. Trage Name (Kleinbuchstaben, Ziffern, Bindestriche), Zweck und Anleitung ein und speichere.
3. Kreuze den Skill beim Agenten unter „Einstellungen“ an und speichere.
4. Sieh dir unter „Vorschau und Probelauf“ die Anfrage an. Der Probelauf zeigt echte Vorschläge, übernimmt aber nichts. Er kostet eine KI-Anfrage.

Gute Skills sind kurz und konkret:

```markdown
- Der Mindestbestellwert ist 20 Euro. Teste 19,99 und 20,00.
- Das Feld „Gutschein“ nimmt genau 8 Zeichen an.
```

Schreibe keine Zugangsdaten hinein. Ein Skill, der noch zugeordnet ist, lässt sich nicht löschen.

## Daten und Datenschutz

Alle Daten liegen lokal im Ordner `data/`:

| Ort | Inhalt |
|---|---|
| `data/projekte/` | Projekte mit Testfällen, Bildern, Läufen und Protokoll |
| `data/skills/` | eigene Skills |
| `data/agenten.json` | Einstellungen für alle Projekte |

- **Sichern:** Beende das Cockpit und kopiere den Ordner `data/`.
- **Löschen:** „Projekt löschen“ unter „Einstellungen“ entfernt alles zu diesem Projekt endgültig.
- **Testzugang:** Das Passwort wird nie gespeichert und nach jedem Lauf aus Berichten und Fehlermeldungen entfernt. Verwende trotzdem nur Testkonten. Nach jedem Neustart trägst du es unter „Einstellungen“ neu ein.
- **Bilder:** Bildschirmfotos zeigen, was auf der Website steht. Prüfe sie, bevor du sie weitergibst.
- **Protokoll:** Jede Aktion wird festgehalten, bevor sie stattfindet. Dazu kommen je Lauf die Einstellungen der Agenten und, mit KI, die Skill-Versionen.

Mit eingeschalteter KI gehen Inhalte an Anthropic. Welche das sind, steht unter [KI einschalten](#ki-einschalten-optional).

## Probleme lösen

### Start und Verbindung

| Problem | Lösung |
|---|---|
| „Port ist belegt“ | Das Cockpit läuft wahrscheinlich schon. Starte es sonst mit einem anderen Port, unter macOS und Linux: `PORT=4400 npm start`. Es braucht auch die zwei Ports danach. |
| „Keine Verbindung zum Cockpit“ | Prüfe im Terminal, ob `npm start` noch läuft, und starte es sonst neu. |
| „Das Cockpit lässt sich nicht anzeigen“, oder nach einem Update fehlen Funktionen | Mit Strg+C beenden, `npm start` ausführen, dann die Seite im Browser neu laden. |
| „Die Tests konnten nicht gestartet werden“ | Die Meldung nennt den Grund. Oft hilft es, `npm install` erneut auszuführen und das Cockpit neu zu starten. |
| Testbrowser startet unter Linux nicht | `npx playwright install --with-deps chromium` ausführen. |

### Testzugang und Anmeldung

| Problem | Lösung |
|---|---|
| Falscher Testzugang eingetragen | Unter „Einstellungen“ überschreiben oder mit „Entfernen“ löschen. |
| Tests verlangen den Testzugang | Nach einem Neustart unter „Einstellungen“ neu eintragen. |
| Tests mit gültiger Anmeldung fehlen | Der Testzugang fehlte bei der Planfreigabe. Unter „Einstellungen“ eintragen, dann den Auftrag „Prüfe die Anmeldung“ geben. |
| Gelungene Anmeldungen stehen beim falschen Risiko | Im Projekt „Risiken trennen“ drücken, zum Beispiel in der Übersicht. |

### KI, Projekte und Einstellungen

| Problem | Lösung |
|---|---|
| „Das API-Guthaben … ist aufgebraucht“ | [Guthaben aufladen](https://platform.claude.com/buy_credits), dann unter „Einstellungen“ die Verbindung prüfen und den Auftrag erneut geben. |
| „KI verwenden“ ist gesperrt | Die KI ist nicht eingerichtet, oder der Testplan ist schon freigegeben. |
| Einstellungen werden ignoriert | `data/agenten.json` ist fehlerhaft. Der Hinweis unter „Agenten“ nennt den Grund. |
| Nur wenige Seiten gefunden | Bereiche hinter der Anmeldung werden nicht erkundet. Erhöhe sonst die Seitenzahl. |
| Ein altes Projekt verhält sich anders als ein neues | Testfälle werden bei der Planfreigabe festgelegt. Verbesserungen daran gelten nur für neue Projekte. |

## Grenzen

- Getestet wird, was ohne Anmeldung erreichbar ist, dazu die Anmeldung selbst.
- Die Tests laufen nur in Chromium. Last-, Performance- und Sicherheitstests gehören nicht zum Umfang.
- Ohne Anforderungen prüfen die Tests allgemeine Qualitätsregeln, keine Fachlogik.
- axe-core findet nur den automatisch prüfbaren Teil der Barrieren.
- Die Lesesperre erfasst keine WebSocket-Nachrichten und keine Websites, die schon bei einem einfachen Aufruf etwas verändern.
- Das Protokoll macht Änderungen an einzelnen Einträgen erkennbar, ersetzt aber keine externe Archivierung.
