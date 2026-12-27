// Erzeugt vom E2E-Agenten aus dem freigegebenen Testfall TC-008. Änderungen hier werden beim nächsten Lauf überschrieben.
// Risiko:        R-09 Wichtige Seiten sind nicht erreichbar oder leer
// Testbedingung: Nicht vorhandene Seite antwortet mit 404
// Testverfahren: Intuitive Testfallermittlung
import { test, expect } from "../../../../runner/cockpit.ts";

test.use({ caseInfo: { id: "TC-008", riskId: "R-09", risk: "Wichtige Seiten sind nicht erreichbar oder leer", level: 3, technique: "Intuitive Testfallermittlung", readOnly: true } });

test("TC-008 Unbekannte Adresse liefert eine Fehlerseite", async ({ page, cockpit }) => {
  await cockpit.step(0, "Seite /qa-cockpit-gibt-es-nicht öffnen", () => cockpit.open("/qa-cockpit-gibt-es-nicht"));

  // Erwartetes Ergebnis
  await cockpit.step(1, "Die Seite antwortet mit Status 404", () => cockpit.expectStatus(404));
});
