// Erzeugt vom E2E-Agenten aus dem freigegebenen Testfall TC-007. Änderungen hier werden beim nächsten Lauf überschrieben.
// Risiko:        R-09 Wichtige Seiten sind nicht erreichbar oder leer
// Testbedingung: Antwort ohne Fehlercode, Seitentitel und Inhalt vorhanden
// Testverfahren: Checklistenbasiertes Testen
import { test, expect } from "../../../../runner/cockpit.ts";

test.use({ caseInfo: { id: "TC-007", riskId: "R-09", risk: "Wichtige Seiten sind nicht erreichbar oder leer", level: 3, technique: "Checklistenbasiertes Testen", readOnly: true } });

test("TC-007 Seite /todomvc/#/ wird fehlerfrei geladen", async ({ page, cockpit }) => {
  await cockpit.step(0, "Seite /todomvc/#/ öffnen", () => cockpit.open("/todomvc/#/"));

  // Erwartetes Ergebnis
  await cockpit.step(1, "Die Seite antwortet ohne Fehlercode", () => cockpit.expectStatusOk());
  await cockpit.step(2, "Titel und sichtbarer Inhalt sind vorhanden", () => cockpit.expectContent());
});
