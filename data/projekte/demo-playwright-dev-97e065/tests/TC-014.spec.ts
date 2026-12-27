// Erzeugt vom E2E-Agenten aus dem freigegebenen Testfall TC-014. Änderungen hier werden beim nächsten Lauf überschrieben.
// Risiko:        R-10 Skriptfehler machen Funktionen unbrauchbar
// Testbedingung: Laden ohne unbehandelten JavaScript-Fehler
// Testverfahren: Intuitive Testfallermittlung
import { test, expect } from "../../../../runner/cockpit.ts";

test.use({ caseInfo: { id: "TC-014", riskId: "R-10", risk: "Skriptfehler machen Funktionen unbrauchbar", level: 2, technique: "Intuitive Testfallermittlung", readOnly: true } });

test("TC-014 Seite /todomvc/#/ löst keinen Skriptfehler aus", async ({ page, cockpit }) => {
  await cockpit.step(0, "Seite /todomvc/#/ öffnen", () => cockpit.open("/todomvc/#/"));

  // Erwartetes Ergebnis
  await cockpit.step(1, "Es tritt kein unbehandelter Skriptfehler auf", () => cockpit.expectNoScriptErrors());
});
