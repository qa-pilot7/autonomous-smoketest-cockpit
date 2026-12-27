# Für Entwickler

[← Zurück zur Projektübersicht](../README.md)

[Aufbau](#aufbau) · [Tests des Cockpits](#tests-des-cockpits) · [Neuen Agenten entwickeln](#neuen-agenten-entwickeln) · [Erzeugte Tests ohne Cockpit ausführen](#erzeugte-tests-ohne-cockpit-ausführen) · [Open-Source-Bausteine](#open-source-bausteine)

## Aufbau

```text
src/rules.mjs      Kontrollregeln und Einstufung
src/control.mjs    Pause und Stopp
src/guard.mjs      Netzwerkschutz im Browser
src/audit.mjs      Protokoll mit Hash-Kette
src/agents/        registry.mjs und je Agent ein Ordner
src/config.mjs     Einstellungen der Agenten
src/skills.mjs     Skills lesen und speichern
src/server.mjs     Server, startet Agenten und übernimmt Ergebnisse
skills/            mitgelieferte Skills
runner/            Verbindung zwischen Playwright und Kontrollstelle
demo/              Übungsseite
docs/              Anleitung und Entwicklerdokumentation
docs/bilder/       Bilder für die README
data/skills/       eigene Skills
data/agenten.json  Einstellungen für alle Projekte
data/projekte/     Projekte, erzeugte Tests, Belege (entsteht beim Start)
```

Einen Überblick über das Zusammenspiel gibt die [Architektur](../README.md#architektur).

## Tests des Cockpits

```bash
npm test
```

Die 38 Tests dauern etwa anderthalb Minuten.

## Neuen Agenten entwickeln

1. Lege den Ordner `src/agents/<id>/` mit `agent.json` an, am einfachsten als Kopie eines vorhandenen Agenten. Die Datei wird beim Start geprüft.
2. Exportiere in `index.mjs` die Funktion `run(ctx)`, mit KI auch `preview` und `trial`.
3. Lege in `src/server.mjs` fest, wann der Agent startet und was von seinem Ergebnis übernommen wird.

`ctx` enthält nur, was unter `capabilities` steht.

> [!IMPORTANT]
> Rufe vor jeder Aktion `ctx.step()` auf, damit Pause, Stopp und Protokoll wirken.

## Erzeugte Tests ohne Cockpit ausführen

Der erzeugte Code liegt in `data/projekte/<Projekt>/tests`. So läuft er allein (macOS, Linux):

```bash
QA_TEST_DIR="$PWD/data/projekte/<Projekt>/tests" \
QA_BASE_URL=https://www.beispiel.de \
QA_ALLOWED_HOSTS='["www.beispiel.de"]' \
npx playwright test -c runner/playwright.config.ts
```

Pause, Stopp und Protokoll fehlen dann. Domain- und Lesesperre gelten weiter.

## Open-Source-Bausteine

| Baustein | Wofür | Lizenz |
|---|---|---|
| Playwright | Browser, Testausführung, Traces | Apache 2.0 |
| Allure 3 | Technischer Testbericht | Apache 2.0 |
| axe-core | Barrierefreiheit | MPL 2.0 |
| robots-parser | `robots.txt` beachten | MIT |
| Express, Zod, tree-kill | Server, Datenprüfung, Prozesse beenden | MIT |

Selbst entwickelt sind Kontrollstelle, Protokoll, Risikobezug und Oberfläche.

**Warum nicht die Playwright Test Agents?** Ihr Healer darf erwartete Ergebnisse ändern und Tests überspringen, und sie brauchen ein zusätzliches KI-Werkzeug.
