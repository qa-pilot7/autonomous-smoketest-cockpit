// Erzeugt vom E2E-Agenten aus dem freigegebenen Testfall TC-013. Änderungen hier werden beim nächsten Lauf überschrieben.
// Risiko:        R-02 Neue Tasks werden nicht oder falsch angelegt
// Testbedingung: Gültige Klasse: Text mit Leerzeichen am Rand wird als Task angelegt, der eigentliche Text bleibt vollständig
// Testverfahren: Äquivalenzklassenbildung
import { test, expect } from "../../../../runner/cockpit.ts";

// Sendet Daten: läuft genau einmal, ohne automatische Wiederholung.
test.describe.configure({ retries: 0 });
test.use({ caseInfo: { id: "TC-013", riskId: "R-02", risk: "Neue Tasks werden nicht oder falsch angelegt", level: 6, technique: "Äquivalenzklassenbildung", readOnly: false } });

test("TC-013 Task mit Leerzeichen am Anfang und Ende anlegen", async ({ page, cockpit }) => {
  await cockpit.step(0, "Seite /todomvc/#/ öffnen", () => cockpit.open("/todomvc/#/"));
  await cockpit.step(1, "„What needs to be done?“ mit „  Arzt anrufen  “ ausfüllen", () => page.getByPlaceholder("What needs to be done?", { exact: true }).fill("  Arzt anrufen  "));
  await cockpit.step(2, "In „What needs to be done?“ die Eingabetaste drücken", () => cockpit.submit(() => page.getByPlaceholder("What needs to be done?", { exact: true }).press('Enter')));

  // Erwartetes Ergebnis
  await cockpit.step(3, "Der Text „Arzt anrufen“ ist sichtbar", () => expect(page.getByText("Arzt anrufen").first()).toBeVisible());
});
