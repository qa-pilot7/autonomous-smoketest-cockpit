// Erzeugt vom E2E-Agenten aus dem freigegebenen Testfall TC-019. Änderungen hier werden beim nächsten Lauf überschrieben.
// Risiko:        R-12 Skriptfehler machen Funktionen unbrauchbar
// Testbedingung: Laden ohne unbehandelten JavaScript-Fehler
// Testverfahren: Intuitive Testfallermittlung
import { test, expect } from "../../../../runner/cockpit.ts";

test.use({ caseInfo: { id: "TC-019", riskId: "R-12", risk: "Skriptfehler machen Funktionen unbrauchbar", level: 2, technique: "Intuitive Testfallermittlung", readOnly: true } });

test("TC-019 Seite /home löst keinen Skriptfehler aus", async ({ page, cockpit }) => {
  await cockpit.step(0, "Seite /home öffnen", () => cockpit.open("/home"));

  // Erwartetes Ergebnis
  await cockpit.step(1, "Es tritt kein unbehandelter Skriptfehler auf", () => cockpit.expectNoScriptErrors());
});
