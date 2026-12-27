# autonomous smoketest cockpit

**Drei Agenten testen eine Website. Der Mensch behält die Kontrolle.**

![Node.js ab 22.18](https://img.shields.io/badge/Node.js-ab_22.18-339933?logo=nodedotjs&logoColor=white)
![Playwright 1.63](https://img.shields.io/badge/Playwright-1.63-2EAD33)
![Allure 3](https://img.shields.io/badge/Allure-3-7E57C2)
![axe-core](https://img.shields.io/badge/axe--core-Barrierefreiheit-663399)
![Claude freiwillig](https://img.shields.io/badge/Claude-freiwillig-D97757)

Du gibst die Adresse einer Website ein. Die Agenten erkunden sie, bewerten Risiken, entwerfen Testfälle und führen freigegebene Tests in einem echten Browser aus. Du siehst jeden Schritt und kannst jederzeit pausieren oder stoppen.

Das Cockpit läuft lokal auf deinem Rechner. Ohne KI ist es kostenlos.

![Übersicht mit Testergebnis, Status der Agenten und Risikoabdeckung](docs/bilder/uebersicht.png)

*Alle Bilder zeigen einen echten Lauf gegen die mitgelieferte Übungsseite, die eingebaute Fehler hat.*

**Projekt:** [Funktionen](#funktionen) · [Ablauf](#ablauf) · [Allure-Bericht](#allure-bericht) · [Einblicke](#einblicke) · [Technik](#technik)

**Anleitung:** [Starten](#starten) · [Erster Test](#erster-test) · [Eigene Website testen](#eigene-website-testen) · [Bedienung](#bedienung) · [Agenten](#agenten) · [KI](#ki-einschalten-freiwillig) · [Skills](#skills) · [Daten](#daten-und-datenschutz) · [Probleme lösen](#probleme-lösen) · [Grenzen](#grenzen) · [Für Entwickler](#für-entwickler)

## Funktionen

| Bereich | Was das Cockpit kann |
|---|---|
| **Erkunden** | Seiten, Formulare und Links lesen, `robots.txt` beachten, Cookie-Banner ablehnen |
| **Risiken bewerten** | Risiken mit Eintritt und Auswirkung vorschlagen und daraus einen Testplan entwerfen |
| **Testfälle entwerfen** | Testfälle nach ISTQB-Verfahren ableiten, jeder mit Bezug zu einem Risiko |
| **Aufträge per Text** | Neue Testfälle in eigenen Worten anfordern, mit begründeter Empfehlung |
| **Ausführen** | Playwright-Code erzeugen und starten, im Hintergrund oder mit sichtbarem Browser |
| **Prüfen** | Anmeldung, Formulare, Suche, Links, Skriptfehler, Barrierefreiheit und mobile Ansicht |
| **Abweichungen klären** | Erwartet und tatsächlich vergleichen, mit Bild und Trace, dann einordnen und nachtesten |
| **Berichten** | Bericht für Stakeholder mit Diagrammen, dazu ein Allure-Bericht je Lauf |
| **Anpassen** | Modell, Aufwand, Grenzen und eigene Skills je Agent, für ein Projekt oder für alle |
| **Kontrollieren** | Freigaben, Pause, Stopp und ein Protokoll, das nachträgliche Änderungen erkennbar macht |

## Ablauf

```mermaid
flowchart TD
    A[Adresse eingeben] --> B["Testmanagement<br/>erkundet und bewertet Risiken"]
    B --> C{"Du gibst den<br/>Testplan frei"}
    C --> D["Testfallerstellung<br/>leitet Testfälle ab"]
    D -->|harmlos| F["E2E-Tests<br/>führt Playwright aus"]
    D -->|riskant| E{"Du entscheidest<br/>jeden Testfall einzeln"}
    E -->|freigegeben| F
    F --> G[Bericht und Allure]
    F -->|fehlgeschlagen| H{"Du ordnest die<br/>Abweichung ein"}
    H -->|Nachtest| F
    G -->|neuer Auftrag per Text| D
```

Rauten sind Entscheidungen, die immer ein Mensch trifft.

## Allure-Bericht

Zu jedem Lauf mit Ergebnissen entsteht ein eigener [Allure-3-Bericht](https://allurereport.org). Die Testfälle sind darin **nach Risiko gruppiert**. So ist sofort zu sehen, welches Risiko betroffen ist.

![Allure-Bericht: 23 von 27 Tests bestanden, gruppiert nach Risiko](docs/bilder/allure.png)

Ein Klick auf einen Testfall zeigt Fehlermeldung, Schritte und Belege:

![Allure-Detailansicht eines fehlgeschlagenen Tests](docs/bilder/allure-detail.png)

Du öffnest ihn im Reiter „Läufe“. Es gibt zwei Berichte für zwei Zielgruppen:

| | Allure-Bericht | Bericht für Stakeholder |
|---|---|---|
| Für | Tester und Entwickler | Auftraggeber und Projektleitung |
| Zeigt | einen einzelnen Lauf | den aktuellen Stand über alle Läufe |
| Inhalt | Schritte, Dauer, Fehlermeldung, Wiederholungen, Anhänge | Risiken, Abweichungen, Endekriterien, Verlauf |

## Einblicke

### Bericht für Stakeholder

Er nennt auch, was **nicht** geprüft wurde. Ein Risiko ohne Testfall zählt nie als bestanden.

![Bericht mit Gesamtergebnis und Ergebnis je Risiko](docs/bilder/bericht.png)

### Neue Testfälle per Text beauftragen

Der Agent schlägt Testfälle vor und empfiehlt, womit du beginnst. Übernommen wird nur, was du auswählst.

![Auftrag mit Empfehlung und Vorschlägen](docs/bilder/auftrag.png)

### Abweichungen klären

Jede Abweichung zeigt das erwartete und das tatsächliche Ergebnis mit Bild. Schließen kann sie nur ein Mensch.

![Abweichung mit Bildschirmfoto und Einordnung](docs/bilder/abweichungen.png)

### Agenten steuern

Zu jedem Agenten steht da, was er darf und was nie.

![Reiter Agenten mit Rechten, KI-Schalter und Einstellungen](docs/bilder/agenten.png)

## Technik

```mermaid
flowchart LR
    UI["Oberfläche<br/>im Browser"] <--> S["Server<br/>Express"]
    S --> R["Kontrollstelle<br/>Regeln, Freigaben, Stopp"]
    R --> AG[Drei Agenten]
    AG -.->|freiwillig| KI[Claude API]
    AG --> PW["Playwright<br/>und axe-core"]
    PW --> W["Website<br/>im Netzwerkschutz"]
    PW --> AL[Allure 3]
    S --> P[("Projektdaten<br/>und Protokoll")]
```

| Entscheidung | Grund |
|---|---|
| Agenten schlagen vor, der Server übernimmt | Kein Agent kann sich selbst etwas freigeben. |
| Eine feste Regel stuft Testfälle als harmlos oder riskant ein, nie die KI | Die Einstufung bleibt vorhersehbar und testbar. |
| Eine Freigabe gilt für den genauen Inhalt | Ändert sich der Testfall, verfällt sie. |
| Harmlose Tests können nichts absenden | Der Browser blockiert sendende Anfragen, unabhängig vom Testcode. |
| KI ist freiwillig | Ohne KI entstehen wiederholbare Testfälle ohne Kosten. |
| Vorschläge der KI werden geprüft | Testfälle mit Elementen, die es auf der Seite nicht gibt, werden verworfen. |
| Oberfläche ohne Framework und Build-Schritt | Wenig Abhängigkeiten, sofort startklar. |

Das Cockpit hat selbst 38 automatisierte Tests, darunter Systemtests im echten Browser gegen die Übungsseite.

---

# Anleitung

## Starten

Voraussetzung: [Node.js](https://nodejs.org) ab Version 22.18. Prüfen mit `node -v`.

Im Terminal in den Projektordner wechseln, dann:

```
npm install
npm start
```

`npm install` ist nur beim ersten Mal nötig. Beim ersten Start wird außerdem einmalig der Testbrowser geladen. Danach öffnet sich http://localhost:4300. Beenden mit Strg+C im Terminal.

## Erster Test

Zum Kennenlernen gibt es eine Übungsseite, die lokal läuft und eingebaute Fehler hat.

1. „Übungsseite eintragen“ drücken.
2. Unter „Testzugang und weitere Einstellungen“ `demo@example.com` und `geheim123` eintragen. Ohne diese Daten fehlen die Tests mit gültiger Anmeldung.
3. „Website ansehen“ drücken und warten, bis der Testplan bereit ist.
4. Testplan prüfen und freigeben.
5. Unter „Testfälle“ die riskanten Testfälle einzeln freigeben oder ablehnen.
6. In der Übersicht die Tests starten.
7. Unter „Abweichungen“ einordnen, was gefunden wurde.
8. Unter „Bericht“ das Ergebnis ansehen oder herunterladen.

Zu finden sind: keine Meldung bei fehlendem Passwort, ein kaputter Link, dazu auf `/produkte` ein Skriptfehler, zu schwacher Kontrast und eine zu breite Tabelle.

## Eigene Website testen

**Teste nur Websites, für die du die Erlaubnis hast.** Öffentliche Übungsseiten sind zum Beispiel https://www.saucedemo.com und https://practicesoftwaretesting.com.

Beim Anlegen legst du fest:

| Angabe | Bedeutung |
|---|---|
| Adresse | Nur diese Domain wird getestet, mit und ohne `www`. |
| Seitenzahl | Wie viele Seiten das Cockpit höchstens ansieht, 1 bis 20. |
| Was soll die Website können? | Deine Anforderungen. Sie stehen im Testplan. Testfälle entstehen daraus nur mit KI. |
| Testzugang | Benutzername **und** Passwort eines **Testkontos**, nie eines persönlichen Kontos. |
| Weitere erlaubte Domains | Zum Beispiel `shop.beispiel.de`. Subdomains gelten als eigene Domain. |
| Cookie-Banner ablehnen | Ist eingeschaltet, damit Banner die Tests nicht stören. |
| KI verwenden | Nur wählbar, wenn die [KI eingerichtet](#ki-einschalten-freiwillig) ist. |

Leitet die Website auf eine andere Domain um, fragt das Cockpit nach. Sperrt sie automatische Zugriffe, meldet es das und umgeht die Sperre nicht.

### Was passiert ohne Nachfrage?

| Aktion | Regel |
|---|---|
| Seiten lesen, Felder ausfüllen ohne abzusenden, einfache Suche | Mit dem Testplan freigegeben. Sendende Anfragen (alles außer GET, HEAD, OPTIONS) werden im Browser blockiert. |
| Schaltflächen drücken, Formulare absenden, auch Suchen, die Daten senden | Einzelfreigabe je Testfall, keine automatische Wiederholung |
| Seitenwechsel zu anderer Domain | Gesperrt |
| Links wie Abmelden, Löschen, Kasse | Werden nie automatisch aufgerufen |
| Seiten, die `robots.txt` sperrt | Werden nicht aufgerufen, auch nicht beim Prüfen von Links. Ausnahme ist die Startadresse, die du selbst eingibst. |

Ändert sich ein Testfall nach der Freigabe, verfällt sie.

## Bedienung

Arbeitet ein Agent, erscheint oben eine Leiste mit dem aktuellen Schritt, **Pause** und **Stopp**. Es arbeitet immer nur ein Agent. Solange sind Änderungen gesperrt. Zahlen an den Reitern zeigen, wo etwas auf dich wartet.

| Reiter | Was du dort tust |
|---|---|
| Übersicht | Nächsten Schritt sehen, Tests starten, Ergebnis und Risikoabdeckung ablesen |
| Agenten | Agenten beobachten und einstellen, Skills verwalten |
| Testplan | Risiken bewerten oder abwählen, Plan freigeben |
| Testfälle | Neue Testfälle beauftragen, riskante entscheiden, Schritte und Playwright-Code ansehen |
| Läufe | Ergebnisse und Bilder jedes Laufs, technischer Allure-Bericht |
| Abweichungen | Fehler einordnen, nachtesten, schließen |
| Bericht | Bericht für Stakeholder, Endekriterien, Rückverfolgbarkeit |
| Protokoll | Nachlesen, wer wann was getan hat |
| Einstellungen | Testzugang ändern, KI-Verbindung prüfen, Projekt löschen |

### Testplan

Jedes Risiko hat eine Stufe: Eintritt mal Auswirkung, jeweils 1 bis 3. Ab 6 gilt es als hoch, ab 3 als mittel. Hohe Risiken werden zuerst getestet.

Bei der Anmeldung gibt es zwei getrennte Risiken, damit im Bericht klar ist, was geprüft wurde:

| Risiko | Geprüft durch |
|---|---|
| Anmeldung lässt falsche Personen hinein | Falsche oder fehlende Zugangsdaten werden abgewiesen, das Passwort ist verdeckt. |
| Anmeldung sperrt berechtigte Personen aus | Gültige Testnutzer kommen hinein. |

Ältere Projekte haben dafür nur ein Risiko. Dort erscheint der Knopf **„Risiken trennen“**. Er ordnet die Testfälle neu zu. Testfälle, Freigaben und Ergebnisse bleiben erhalten.

**Nach der Freigabe steht der Plan fest.** Stoppst du, während die Testfälle entstehen, gibst du ihn danach neu frei. Trage vorher den Testzugang ein und stelle Agenten und KI ein. „Neu erkunden“ im Reiter „Agenten“ ist nur vor der Freigabe möglich und ersetzt Risiken und Testplan ohne Rückfrage.

### Tests starten

Es laufen alle freigegebenen Testfälle, im Hintergrund oder mit sichtbarem Browser. Mögliche Ergebnisse:

- **bestanden**
- **fehlgeschlagen:** Es entsteht eine Abweichung.
- **instabil:** erst fehlgeschlagen, bei der Wiederholung bestanden. Auch das wird eine Abweichung.
- **abgebrochen:** kein Ergebnis, zum Beispiel nach einem Stopp. Den Grund findest du unter „Läufe“.

Eine Anmeldung gilt nur als gelungen, wenn das Formular verschwindet und die Website ohne Fehlercode antwortet.

### Bericht lesen

Der Bericht für Stakeholder zeigt als Diagramm das Gesamtergebnis, die Ergebnisse je Risiko und den Verlauf der letzten zehn Läufe. Darunter stehen offene Abweichungen, Endekriterien, was nicht getestet wurde und alle Testfälle.

- **Immer aktuell:** „Ansehen“ wird bei jedem Aufruf neu berechnet und aktualisiert sich selbst. Ergebnisse eines laufenden Tests erscheinen, sobald er beendet ist.
- **Fester Stand:** „Herunterladen“ speichert den jetzigen Stand als Datei. Lade ihn nach neuen Läufen erneut herunter.
- **Was zählt:** je Testfall das letzte echte Ergebnis. Bricht ein Lauf ab, bleiben ältere Ergebnisse stehen, und der Bericht weist darauf hin.
- **Nicht geprüft:** Zu diesem Risiko gibt es keinen Testfall. Das ist kein bestandenes Ergebnis.

Der [Allure-Bericht](#allure-bericht) zeigt dagegen immer nur einen einzelnen Lauf. Nach „Risiken trennen“ gilt die neue Zuordnung dort erst ab dem nächsten Lauf.

### Neue Testfälle beauftragen

Fehlt dir etwas, beschreibst du es in eigenen Worten. Das geht nach der Freigabe des Testplans.

1. Unter „Testfälle“ oder beim Agenten „Testfallerstellung“ den Auftrag eintragen, zum Beispiel: *Prüfe die Anmeldung und die Darstellung auf dem Tablet.*
2. „Testfälle vorschlagen“ drücken. Dabei wird noch nichts ausgeführt.
3. Die **Empfehlung** lesen: womit du beginnen solltest und warum. „Offene Punkte“ nennt, was sich nicht testen lässt oder welche Angabe fehlt.
4. Vorschläge einzeln, nur die empfohlenen oder alle übernehmen. Den Rest verwirfst du.

Übernommene harmlose Testfälle sind sofort freigegeben, riskante gibst du danach noch einzeln frei. Vorhandene Testfälle bleiben unverändert.

| | Ohne KI | Mit KI |
|---|---|---|
| Versteht | Stichwörter zu Anmeldung, Formularen, Suche, mobiler Ansicht, Barrierefreiheit, Links, Skriptfehlern, Erreichbarkeit | freien Text, auch fachliche Regeln |
| Seiten eingrenzen | Pfad nennen, zum Beispiel `/kontakt` | in eigenen Worten |
| Kosten | keine | eine Anfrage je Auftrag |

Bei der Anmeldung kannst du ohne KI eingrenzen: „positive Anmeldung“ schlägt nur gültige Anmeldungen vor, „negative Anmeldung“ nur abgewiesene.

Tipp: Hast du den Testzugang erst später eingetragen, gib den Auftrag „Prüfe die Anmeldung“. Dann werden auch die Tests mit gültiger Anmeldung vorgeschlagen.

### Abweichungen bearbeiten

Eine Abweichung ist ein Verdacht, kein bewiesener Fehler. So gehst du vor:

1. **Ansehen:** erwartetes und tatsächliches Ergebnis, Bild und Schritte. „Trace öffnen“ zeigt den Ablauf im Detail. Testfälle mit Zugangsdaten haben bewusst keinen Trace.
2. **Einordnen:** Produktfehler, Testfehler, Umgebungsproblem oder Duplikat.
3. **Nachtesten:** Ist der Fehler behoben, „Fix prüfen“ setzen und den Nachtest starten. Schlägt er wieder fehl, ist die Abweichung wieder offen.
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

Im Reiter „Agenten“ beim gewünschten Agenten „Einstellungen“ aufklappen:

| Einstellung | Agent | Standard |
|---|---|---|
| Modell | Testmanagement, Testfallerstellung | `claude-opus-5-6` |
| Aufwand: niedrig, mittel, hoch | Testmanagement, Testfallerstellung | mittel |
| Zusätzliche Risiken der KI | Testmanagement | höchstens 5 |
| Zusätzliche Testfälle der KI | Testfallerstellung | höchstens 10 |
| Skills, höchstens 5 | Testmanagement, Testfallerstellung | `grenzwertanalyse` bei der Testfallerstellung |
| Wiederholungen harmloser Tests nach einem Fehler | E2E-Tests | 1 |

Mehr Aufwand kann bessere Vorschläge bringen, dauert aber länger und kostet mehr.

Du speicherst für dieses Projekt oder für alle. **Einstellungen eines Projekts gehen vor.** Rechte und Freigaberegeln sind nicht einstellbar.

## KI einschalten (freiwillig)

Ohne KI arbeiten die Agenten mit festen Regeln und liefern wiederholbare Testfälle. Mit KI schlagen sie zusätzlich fachliche Risiken und Testfälle aus deinen Anforderungen vor.

1. `ant auth login` ausführen ([Anleitung](https://platform.claude.com/docs/en/cli-sdks-libraries/cli/quickstart)) oder `.env.example` nach `.env` kopieren und dort `ANTHROPIC_API_KEY` eintragen, ohne `#` am Zeilenanfang.
2. Cockpit neu starten.
3. Beim neuen Projekt „KI verwenden“ ankreuzen. Unter „Agenten“ kannst du sie bis zur Planfreigabe je Agent ein- und ausschalten.

- **Kosten:** höchstens zwei Anfragen je Projekt. Jede erneute Erkundung, jeder Probelauf und jeder Auftrag mit KI kommt dazu. Den Verbrauch siehst du unter „Agenten“.
- **Guthaben:** Du brauchst API-Guthaben bei Anthropic ([aufladen](https://platform.claude.com/buy_credits)). Ein Claude-Abo zählt dafür nicht. „Verbindung prüfen“ unter „Einstellungen“ testet auch das, mit einer sehr kleinen kostenpflichtigen Anfrage.
- **Was gesendet wird:** Seitentexte, Feldnamen, deine Anforderungen, Aufträge und zugeordnete Skills gehen an Anthropic, der Testzugang nicht.
- **Aufbewahrung:** Das voreingestellte Modell setzt voraus, dass Anthropic Anfragen 30 Tage aufbewahren darf.
- **Kontrolle:** Die KI macht nur Vorschläge. Testfälle mit Elementen, die es auf der Seite nicht gibt, werden verworfen. Ob ein Testfall riskant ist, entscheidet immer eine feste Regel.

Fällt die KI aus, arbeitet der Agent mit den festen Regeln weiter und zeigt im Testplan einen Hinweis.

## Skills

Ein Skill ist eine fachliche Anleitung für die KI, zum Beispiel Regeln für euren Shop. **Ohne KI haben Skills keine Wirkung.**

Mitgeliefert sind `grenzwertanalyse`, `formulare` (beide für Testfälle) und `risikobewertung` (für Risiken). Sie sind schreibgeschützt, lassen sich aber kopieren.

So legst du einen eigenen an:

1. Unter „Agenten“ ganz unten „Neuer Skill“ drücken oder einen vorhandenen kopieren.
2. Name (Kleinbuchstaben, Ziffern, Bindestriche), Zweck und Anleitung eintragen und speichern.
3. Beim Agenten unter „Einstellungen“ ankreuzen und speichern.
4. Unter „Vorschau und Probelauf“ die Anfrage ansehen. Der Probelauf zeigt echte Vorschläge, übernimmt aber nichts. Er kostet eine KI-Anfrage.

Gute Skills sind kurz und konkret:

```
- Der Mindestbestellwert ist 20 Euro. Teste 19,99 und 20,00.
- Das Feld „Gutschein“ nimmt genau 8 Zeichen an.
```

Schreibe keine Zugangsdaten hinein. Ein Skill, der noch zugeordnet ist, lässt sich nicht löschen.

## Daten und Datenschutz

Alles liegt im Ordner `data/`:

| Ort | Inhalt |
|---|---|
| `data/projekte/` | Projekte mit Testfällen, Bildern, Läufen und Protokoll |
| `data/skills/` | eigene Skills |
| `data/agenten.json` | Einstellungen für alle Projekte |

- **Sichern:** Cockpit beenden und den Ordner `data/` kopieren.
- **Löschen:** „Projekt löschen“ unter „Einstellungen“ entfernt alles zu diesem Projekt endgültig.
- **Testzugang:** Das Passwort wird nie gespeichert und nach jedem Lauf aus Berichten und Fehlermeldungen entfernt. Verwende trotzdem nur Testkonten. Nach jedem Neustart trägst du es unter „Einstellungen“ neu ein.
- **Bilder:** Bildschirmfotos zeigen, was auf der Website steht. Prüfe sie, bevor du sie weitergibst.
- **Protokoll:** Jede Aktion wird festgehalten, bevor sie stattfindet, dazu je Lauf die Einstellungen der Agenten und mit KI die Skill-Versionen.

## Probleme lösen

| Problem | Lösung |
|---|---|
| „Port ist belegt“ | Das Cockpit läuft wohl schon. Sonst mit anderem Port starten: `PORT=4400 npm start`. Es braucht auch die zwei Ports danach. |
| „Keine Verbindung zum Cockpit“ | Im Terminal prüfen, ob `npm start` noch läuft, sonst neu starten. |
| „Das Cockpit lässt sich nicht anzeigen“, oder nach einem Update fehlen Funktionen | Mit Strg+C beenden, `npm start`, dann die Seite im Browser neu laden. |
| „Die Tests konnten nicht gestartet werden“ | Die Meldung nennt den Grund. Oft hilft es, `npm install` erneut auszuführen und das Cockpit neu zu starten. |
| Falscher Testzugang eingetragen | Unter „Einstellungen“ überschreiben oder mit „Entfernen“ löschen. |
| Ein altes Projekt verhält sich anders als ein neues | Testfälle werden bei der Planfreigabe festgelegt. Verbesserungen daran gelten nur für neue Projekte. |
| Testbrowser startet unter Linux nicht | `npx playwright install --with-deps chromium` |
| Tests verlangen den Testzugang | Nach einem Neustart unter „Einstellungen“ neu eintragen. |
| Tests mit gültiger Anmeldung fehlen | Der Testzugang fehlte bei der Planfreigabe. Unter „Einstellungen“ eintragen, dann den Auftrag „Prüfe die Anmeldung“ geben. |
| „Das API-Guthaben … ist aufgebraucht“ | [Guthaben aufladen](https://platform.claude.com/buy_credits), dann unter „Einstellungen“ die Verbindung prüfen und den Auftrag erneut geben. |
| „KI verwenden“ ist gesperrt | Die KI ist nicht eingerichtet, oder der Testplan ist schon freigegeben. |
| Gelungene Anmeldungen stehen beim falschen Risiko | Im Projekt „Risiken trennen“ drücken, zum Beispiel in der Übersicht. |
| Einstellungen werden ignoriert | `data/agenten.json` ist fehlerhaft. Der Hinweis unter „Agenten“ nennt den Grund. |
| Nur wenige Seiten gefunden | Bereiche hinter der Anmeldung werden nicht erkundet. Sonst die Seitenzahl erhöhen. |

## Grenzen

- Getestet wird, was ohne Anmeldung erreichbar ist, dazu die Anmeldung selbst.
- Nur Chromium, keine Last-, Performance- oder Sicherheitstests.
- Ohne Anforderungen prüfen die Tests allgemeine Qualitätsregeln, keine Fachlogik. Ein Verdacht ist kein bewiesener Fehler, deshalb ordnest du jede Abweichung ein.
- axe-core findet nur den automatisch prüfbaren Teil der Barrieren.
- Die Lesesperre erfasst keine WebSocket-Nachrichten und keine Websites, die schon bei einem einfachen Aufruf etwas verändern.
- Das Protokoll macht Änderungen an einzelnen Einträgen erkennbar, ersetzt aber keine externe Archivierung.

## Für Entwickler

### Aufbau

```
src/rules.mjs      Kontrollregeln und Einstufung
src/control.mjs    Pause und Stopp
src/guard.mjs      Netzwerkschutz im Browser
src/audit.mjs      Protokoll mit Hash-Kette
src/agents/        registry.mjs und je Agent ein Ordner
src/config.mjs     Einstellungen der Agenten
src/skills.mjs     Skills lesen und speichern
skills/            mitgelieferte Skills
data/skills/       eigene Skills
data/agenten.json  Einstellungen für alle Projekte
runner/            Verbindung zwischen Playwright und Kontrollstelle
demo/              Übungsseite
docs/bilder/       Bilder für diese README
data/projekte/     deine Projekte, erzeugte Tests, Belege (entsteht beim Start)
```

Eigene Tests des Cockpits: `npm test` (etwa anderthalb Minuten).

### Neuen Agenten entwickeln

1. Ordner `src/agents/<id>/` mit `agent.json` anlegen, am einfachsten als Kopie. Die Datei wird beim Start geprüft.
2. In `index.mjs` die Funktion `run(ctx)` exportieren, mit KI auch `preview` und `trial`.
3. In `src/server.mjs` festlegen, wann der Agent startet und was von seinem Ergebnis übernommen wird.

`ctx` enthält nur, was unter `capabilities` steht. Vor jeder Aktion `ctx.step()` aufrufen, damit Pause, Stopp und Protokoll wirken.

### Tests ohne Cockpit

Der erzeugte Code liegt in `data/projekte/<Projekt>/tests`. So läuft er allein (macOS, Linux):

```
QA_TEST_DIR="$PWD/data/projekte/<Projekt>/tests" QA_BASE_URL=https://www.beispiel.de QA_ALLOWED_HOSTS='["www.beispiel.de"]' npx playwright test -c runner/playwright.config.ts
```

Dann fehlen Pause, Stopp und Protokoll. Domain- und Lesesperre gelten weiter.

### Eingebundene Open-Source-Bausteine

| Baustein | Wofür | Lizenz |
|---|---|---|
| Playwright | Browser, Testausführung, Traces | Apache 2.0 |
| Allure 3 | Technischer Testbericht | Apache 2.0 |
| axe-core | Barrierefreiheit | MPL 2.0 |
| robots-parser | robots.txt beachten | MIT |
| Express, Zod, tree-kill | Server, Datenprüfung, Prozesse beenden | MIT |

Selbst gebaut sind Kontrollstelle, Protokoll, Risikobezug und Oberfläche. Die Playwright Test Agents sind nicht eingebaut: Ihr Healer darf erwartete Ergebnisse ändern und Tests überspringen, und sie brauchen ein zusätzliches KI-Werkzeug.
