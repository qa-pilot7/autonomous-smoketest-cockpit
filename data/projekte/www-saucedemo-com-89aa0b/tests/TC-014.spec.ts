// Erzeugt vom E2E-Agenten aus dem freigegebenen Testfall TC-014. Änderungen hier werden beim nächsten Lauf überschrieben.
// Risiko:        R-10 Wichtige Seiten sind nicht erreichbar oder leer
// Testbedingung: Antwort ohne Fehlercode, Seitentitel und Inhalt vorhanden
// Testverfahren: Checklistenbasiertes Testen
import { test, expect } from "../../../../runner/cockpit.ts";

test.use({ caseInfo: { id: "TC-014", riskId: "R-10", risk: "Wichtige Seiten sind nicht erreichbar oder leer", level: 3, technique: "Checklistenbasiertes Testen", readOnly: true } });

test("TC-014 Seite / wird fehlerfrei geladen", async ({ page, cockpit }) => {
  await cockpit.step(0, "Seite / öffnen", () => cockpit.open("/"));

  // Erwartetes Ergebnis
  await cockpit.step(1, "Die Seite antwortet ohne Fehlercode", () => cockpit.expectStatusOk());
  await cockpit.step(2, "Titel und sichtbarer Inhalt sind vorhanden", () => cockpit.expectContent());
});
