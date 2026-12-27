# Autonomous Smoketest Cockpit

**Drei Agenten testen eine Website. Der Mensch behält die Kontrolle.**

![Node.js ab 22.18](https://img.shields.io/badge/Node.js-ab_22.18-339933?logo=nodedotjs&logoColor=white)
![Playwright 1.63](https://img.shields.io/badge/Playwright-1.63-2EAD33)
![Allure 3](https://img.shields.io/badge/Allure-3-7E57C2)
![axe-core](https://img.shields.io/badge/axe--core-Barrierefreiheit-663399)
![Claude optional](https://img.shields.io/badge/Claude-optional-D97757)

Aus der Adresse einer Website entsteht ein risikobasierter Test: Die Agenten erkunden die Seiten, bewerten Risiken, entwerfen Testfälle und führen freigegebene Tests in einem echten Browser aus. Jeder Schritt ist sichtbar und lässt sich jederzeit pausieren oder stoppen.

Das Cockpit läuft lokal auf dem eigenen Rechner. KI ist optional, ohne sie entstehen keine Kosten.

![Übersicht mit Testergebnis, Status der Agenten und Risikoabdeckung](docs/bilder/uebersicht.png)

*Alle Bilder zeigen einen echten Lauf gegen die mitgelieferte Übungsseite mit eingebauten Fehlern.*

[Highlights](#highlights) · [Schnellstart](#schnellstart) · [Ablauf](#ablauf) · [Einblicke](#einblicke) · [Architektur](#architektur) · [Grenzen](#grenzen) · **[Anleitung](docs/anleitung.md)** · **[Für Entwickler](docs/entwicklung.md)**

## Highlights

- **Risikobasiert:** Jeder Testfall wird nach ISTQB-Verfahren abgeleitet und gehört zu einem Risiko. Risiken ohne Testfall weist der Bericht als „nicht geprüft“ aus.
- **Kontrolliert:** Testplan, riskante Testfälle und die Einordnung von Abweichungen entscheidet immer ein Mensch.
- **Nachvollziehbar:** Zu Abweichungen gibt es Bilder und, außer bei Testfällen mit Zugangsdaten, Traces. Ein Protokoll mit Hash-Kette macht Änderungen an einzelnen Einträgen erkennbar.
- **Auch ohne KI nutzbar:** Feste Regeln liefern wiederholbare Testfälle. Claude ergänzt auf Wunsch fachliche Vorschläge.

<details>
<summary><b>Alle Funktionen</b></summary>

| Bereich | Was das Cockpit kann |
|---|---|
| **Erkunden** | Seiten, Formulare und Links lesen, `robots.txt` beachten, Cookie-Banner ablehnen |
| **Risiken bewerten** | Risiken nach Eintritt und Auswirkung einstufen und daraus einen Testplan entwerfen |
| **Testfälle entwerfen** | Testfälle nach ISTQB-Verfahren ableiten, jeweils mit Bezug zu einem Risiko |
| **Aufträge per Text** | Weitere Testfälle in eigenen Worten anfordern, mit begründeter Empfehlung |
| **Ausführen** | Playwright-Code erzeugen und starten, im Hintergrund oder mit sichtbarem Browser |
| **Prüfen** | Anmeldung, Formulare, Suche, Links, Skriptfehler, Barrierefreiheit und mobile Ansicht |
| **Abweichungen klären** | Erwartetes und tatsächliches Ergebnis vergleichen, einordnen und nachtesten |
| **Berichten** | Stakeholder-Bericht mit Diagrammen, dazu ein Allure-Bericht je Lauf |
| **Anpassen** | Modell, Aufwand, Grenzen und eigene Skills einstellen, je Projekt oder für alle |
| **Kontrollieren** | Freigaben, Pause, Stopp und Protokoll |

</details>

## Schnellstart

Voraussetzung ist [Node.js](https://nodejs.org) ab Version 22.18. Im Projektordner:

```bash
npm install
npm start
```

Beim ersten Start wird einmalig der Testbrowser geladen. Danach öffnet sich `http://localhost:4300`. Zum Kennenlernen eignet sich die Übungsseite: [Erster Test in acht Schritten](docs/anleitung.md#erster-test).

> [!IMPORTANT]
> Teste nur Websites, für die du die Erlaubnis hast.

## Ablauf

```mermaid
flowchart TD
    A[Adresse eingeben] --> B["Testmanagement<br/>erkundet und bewertet Risiken"]
    B --> C{"Mensch gibt den<br/>Testplan frei"}
    C --> D["Testfallerstellung<br/>leitet Testfälle ab"]
    D -->|harmlos| F["E2E-Tests<br/>führt Playwright aus"]
    D -->|riskant| E{"Mensch entscheidet<br/>jeden Testfall einzeln"}
    E -->|freigegeben| F
    F --> G[Bericht und Allure]
    F -->|fehlgeschlagen| H{"Mensch ordnet die<br/>Abweichung ein"}
    H -->|Nachtest| F
    G -->|neuer Auftrag per Text| D
```

Rauten markieren Entscheidungen, die immer ein Mensch trifft.

## Einblicke

### Zwei Berichte für zwei Zielgruppen

| | Stakeholder-Bericht | Allure-Bericht |
|---|---|---|
| **Zielgruppe** | Auftraggeber und Projektleitung | Tester und Entwickler |
| **Umfang** | aktueller Stand über alle Läufe | ein einzelner Lauf |
| **Inhalt** | Risiken, Abweichungen, Endekriterien, Verlauf | Schritte, Dauer, Fehlermeldungen, Wiederholungen, Anhänge |

Der Stakeholder-Bericht nennt auch, was **nicht** geprüft wurde:

![Bericht mit Gesamtergebnis und Ergebnis je Risiko](docs/bilder/bericht.png)

Der [Allure-3-Bericht](https://allurereport.org) gruppiert die Testfälle nach Risiko. So ist sofort zu sehen, welches Risiko betroffen ist:

![Allure-Bericht: 23 von 27 Tests bestanden, gruppiert nach Risiko](docs/bilder/allure.png)

<details>
<summary><b>Detailansicht eines fehlgeschlagenen Tests</b></summary>

Fehlermeldung, Schritte und Belege zu einem Testfall:

![Allure-Detailansicht eines fehlgeschlagenen Tests](docs/bilder/allure-detail.png)

</details>

### Abweichungen klären

Jede Abweichung stellt erwartetes und tatsächliches Ergebnis mit Bild gegenüber. Schließen kann sie nur ein Mensch.

![Abweichung mit Bildschirmfoto und Einordnung](docs/bilder/abweichungen.png)

<details>
<summary><b>Neue Testfälle per Text beauftragen</b></summary>

Der Agent schlägt Testfälle vor und empfiehlt, womit man beginnt. Übernommen wird nur, was ausgewählt wurde.

![Auftrag mit Empfehlung und Vorschlägen](docs/bilder/auftrag.png)

</details>

<details>
<summary><b>Agenten steuern</b></summary>

Zu jedem Agenten ist sichtbar, was er darf und was nie.

![Reiter Agenten mit Rechten, KI-Schalter und Einstellungen](docs/bilder/agenten.png)

</details>

## Architektur

```mermaid
flowchart LR
    UI["Oberfläche<br/>im Browser"] <--> S["Server<br/>Express"]
    S --> R["Kontrollstelle<br/>Regeln, Freigaben, Stopp"]
    R --> AG[Drei Agenten]
    AG -.->|optional| KI[Claude API]
    AG --> PW["Playwright<br/>und axe-core"]
    PW --> W["Website<br/>im Netzwerkschutz"]
    PW --> AL[Allure 3]
    S --> P[("Projektdaten<br/>und Protokoll")]
```

### Entwurfsentscheidungen

| Entscheidung | Grund |
|---|---|
| Agenten schlagen vor, der Server übernimmt | Kein Agent kann sich selbst etwas freigeben. |
| Eine feste Regel stuft Testfälle als harmlos oder riskant ein, nie die KI | Die Einstufung bleibt vorhersehbar und testbar. |
| Eine Freigabe gilt für den genauen Inhalt | Ändert sich der Testfall, verfällt sie. |
| Der Browser blockiert bei harmlosen Tests sendende HTTP-Anfragen | Der Schutz wirkt unabhängig vom Testcode. |
| KI ist optional | Ohne KI entstehen wiederholbare Testfälle ohne Kosten. |
| KI-Vorschläge werden geprüft | Testfälle mit Elementen, die es auf der Seite nicht gibt, werden verworfen. |
| Oberfläche ohne Framework und Build-Schritt | Wenige Abhängigkeiten, sofort startklar. |

Das Cockpit selbst ist mit 38 automatisierten Tests abgesichert, darunter Systemtests im echten Browser gegen die Übungsseite.

## Grenzen

- Getestet werden die ohne Anmeldung erreichbaren Bereiche und die Anmeldung selbst.
- Die Tests laufen nur in Chromium. Last-, Performance- und Sicherheitstests gehören nicht zum Umfang.
- Ohne Anforderungen werden allgemeine Qualitätsregeln geprüft, keine Fachlogik.
- axe-core findet nur den automatisch prüfbaren Teil der Barrieren.

Details zu Netzwerkschutz und Protokoll stehen in der [Anleitung](docs/anleitung.md#grenzen).

## Dokumentation

| Dokument | Inhalt |
|---|---|
| [Anleitung](docs/anleitung.md) | Erster Test, eigene Websites, Bedienung, KI, Skills, Datenschutz, Problemlösung |
| [Für Entwickler](docs/entwicklung.md) | Projektaufbau, eigene Agenten, Tests ohne Cockpit, Open-Source-Bausteine |
