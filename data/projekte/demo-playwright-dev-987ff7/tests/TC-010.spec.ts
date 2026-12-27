// Erzeugt vom E2E-Agenten aus dem freigegebenen Testfall TC-010. Änderungen hier werden beim nächsten Lauf überschrieben.
// Risiko:        R-02 Neue Tasks werden nicht oder falsch angelegt
// Testbedingung: Nach dem Absenden eines leeren Eingabefelds lässt sich weiterhin ein gültiger Task anlegen
// Testverfahren: Intuitive Testfallermittlung
import { test, expect } from "../../../../runner/cockpit.ts";

// Sendet Daten: läuft genau einmal, ohne automatische Wiederholung.
test.describe.configure({ retries: 0 });
test.use({ caseInfo: { id: "TC-010", riskId: "R-02", risk: "Neue Tasks werden nicht oder falsch angelegt", level: 6, technique: "Intuitive Testfallermittlung", readOnly: false } });

test("TC-010 Task nach leerer Eingabe anlegen", async ({ page, cockpit }) => {
  await cockpit.step(0, "Seite /todomvc/#/ öffnen", () => cockpit.open("/todomvc/#/"));
  await cockpit.step(1, "In „What needs to be done?“ die Eingabetaste drücken", () => cockpit.submit(() => page.getByPlaceholder("What needs to be done?", { exact: true }).press('Enter')));
  await cockpit.step(2, "„What needs to be done?“ mit „Rechnung prüfen“ ausfüllen", () => page.getByPlaceholder("What needs to be done?", { exact: true }).fill("Rechnung prüfen"));
  await cockpit.step(3, "In „What needs to be done?“ die Eingabetaste drücken", () => cockpit.submit(() => page.getByPlaceholder("What needs to be done?", { exact: true }).press('Enter')));

  // Erwartetes Ergebnis
  await cockpit.step(4, "Der Text „Rechnung prüfen“ ist sichtbar", () => expect(page.getByText("Rechnung prüfen").first()).toBeVisible());
  await cockpit.step(5, "„What needs to be done?“ ist sichtbar", () => expect(page.getByPlaceholder("What needs to be done?", { exact: true })).toBeVisible());
});
