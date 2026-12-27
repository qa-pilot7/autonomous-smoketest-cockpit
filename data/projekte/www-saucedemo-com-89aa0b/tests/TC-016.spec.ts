// Erzeugt vom E2E-Agenten aus dem freigegebenen Testfall TC-016. Änderungen hier werden beim nächsten Lauf überschrieben.
// Risiko:        R-11 Skriptfehler machen Funktionen unbrauchbar
// Testbedingung: Laden ohne unbehandelten JavaScript-Fehler
// Testverfahren: Intuitive Testfallermittlung
import { test, expect } from "../../../../runner/cockpit.ts";

test.use({ caseInfo: { id: "TC-016", riskId: "R-11", risk: "Skriptfehler machen Funktionen unbrauchbar", level: 2, technique: "Intuitive Testfallermittlung", readOnly: true } });

test("TC-016 Seite / löst keinen Skriptfehler aus", async ({ page, cockpit }) => {
  await cockpit.step(0, "Seite / öffnen", () => cockpit.open("/"));

  // Erwartetes Ergebnis
  await cockpit.step(1, "Es tritt kein unbehandelter Skriptfehler auf", () => cockpit.expectNoScriptErrors());
});
