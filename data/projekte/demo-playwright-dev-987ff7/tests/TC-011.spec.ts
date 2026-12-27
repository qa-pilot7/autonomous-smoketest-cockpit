// Erzeugt vom E2E-Agenten aus dem freigegebenen Testfall TC-011. Änderungen hier werden beim nächsten Lauf überschrieben.
// Risiko:        R-02 Neue Tasks werden nicht oder falsch angelegt
// Testbedingung: Wird der Text vor dem Absenden ersetzt, wird der Task mit dem zuletzt eingegebenen Text angelegt
// Testverfahren: Intuitive Testfallermittlung
import { test, expect } from "../../../../runner/cockpit.ts";

// Sendet Daten: läuft genau einmal, ohne automatische Wiederholung.
test.describe.configure({ retries: 0 });
test.use({ caseInfo: { id: "TC-011", riskId: "R-02", risk: "Neue Tasks werden nicht oder falsch angelegt", level: 6, technique: "Intuitive Testfallermittlung", readOnly: false } });

test("TC-011 Eingabe vor dem Absenden korrigieren", async ({ page, cockpit }) => {
  await cockpit.step(0, "Seite /todomvc/#/ öffnen", () => cockpit.open("/todomvc/#/"));
  await cockpit.step(1, "„What needs to be done?“ mit „Milch kaufen“ ausfüllen", () => page.getByPlaceholder("What needs to be done?", { exact: true }).fill("Milch kaufen"));
  await cockpit.step(2, "„What needs to be done?“ mit „Brot holen“ ausfüllen", () => page.getByPlaceholder("What needs to be done?", { exact: true }).fill("Brot holen"));
  await cockpit.step(3, "In „What needs to be done?“ die Eingabetaste drücken", () => cockpit.submit(() => page.getByPlaceholder("What needs to be done?", { exact: true }).press('Enter')));

  // Erwartetes Ergebnis
  await cockpit.step(4, "Der Text „Brot holen“ ist sichtbar", () => expect(page.getByText("Brot holen").first()).toBeVisible());
});
