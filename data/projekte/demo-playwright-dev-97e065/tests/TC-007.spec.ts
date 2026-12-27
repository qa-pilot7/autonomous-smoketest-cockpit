// Erzeugt vom E2E-Agenten aus dem freigegebenen Testfall TC-007. Änderungen hier werden beim nächsten Lauf überschrieben.
// Risiko:        R-05 Leere Eingaben oder reine Leerzeichen erzeugen Tasks
// Testbedingung: Ungültige Klasse: Eingabe besteht nur aus Leerzeichen (abgeleitet aus Risiko R-05)
// Testverfahren: Äquivalenzklassenbildung
import { test, expect } from "../../../../runner/cockpit.ts";

// Sendet Daten: läuft genau einmal, ohne automatische Wiederholung.
test.describe.configure({ retries: 0 });
test.use({ caseInfo: { id: "TC-007", riskId: "R-05", risk: "Leere Eingaben oder reine Leerzeichen erzeugen Tasks", level: 4, technique: "Äquivalenzklassenbildung", readOnly: false } });

test("TC-007 Reine Leerzeichen erzeugen keinen Task", async ({ page, cockpit }) => {
  await cockpit.step(0, "Seite /todomvc/#/ öffnen", () => cockpit.open("/todomvc/#/"));
  await cockpit.step(1, "„What needs to be done?“ mit „     “ ausfüllen", () => page.getByPlaceholder("What needs to be done?", { exact: true }).fill("     "));
  await cockpit.step(2, "In „What needs to be done?“ die Eingabetaste drücken", () => cockpit.submit(() => page.getByPlaceholder("What needs to be done?", { exact: true }).press('Enter')));

  // Erwartetes Ergebnis
  await cockpit.step(3, "Eingabe wird abgewiesen und eine Rückmeldung ist sichtbar", () => cockpit.expectRejected(page.getByPlaceholder("What needs to be done?", { exact: true })));
});
