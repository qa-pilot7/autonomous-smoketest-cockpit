// Erzeugt vom E2E-Agenten aus dem freigegebenen Testfall TC-018. Änderungen hier werden beim nächsten Lauf überschrieben.
// Risiko:        R-11 Wichtige Seiten sind nicht erreichbar oder leer
// Testbedingung: Nicht vorhandene Seite antwortet mit 404
// Testverfahren: Intuitive Testfallermittlung
import { test, expect } from "../../../../runner/cockpit.ts";

test.use({ caseInfo: { id: "TC-018", riskId: "R-11", risk: "Wichtige Seiten sind nicht erreichbar oder leer", level: 3, technique: "Intuitive Testfallermittlung", readOnly: true } });

test("TC-018 Unbekannte Adresse liefert eine Fehlerseite", async ({ page, cockpit }) => {
  await cockpit.step(0, "Seite /qa-cockpit-gibt-es-nicht öffnen", () => cockpit.open("/qa-cockpit-gibt-es-nicht"));

  // Erwartetes Ergebnis
  await cockpit.step(1, "Die Seite antwortet mit Status 404", () => cockpit.expectStatus(404));
});
