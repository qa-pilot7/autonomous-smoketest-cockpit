// Erzeugt vom E2E-Agenten aus dem freigegebenen Testfall TC-004. Änderungen hier werden beim nächsten Lauf überschrieben.
// Risiko:        R-02 Neue Tasks werden nicht oder falsch angelegt
// Testbedingung: Gültiger Text mit führenden Leerzeichen wird als Task angelegt, der Text bleibt vollständig
// Testverfahren: Äquivalenzklassenbildung
import { test, expect } from "../../../../runner/cockpit.ts";

// Sendet Daten: läuft genau einmal, ohne automatische Wiederholung.
test.describe.configure({ retries: 0 });
test.use({ caseInfo: { id: "TC-004", riskId: "R-02", risk: "Neue Tasks werden nicht oder falsch angelegt", level: 6, technique: "Äquivalenzklassenbildung", readOnly: false } });

test("TC-004 Task mit führenden Leerzeichen anlegen", async ({ page, cockpit }) => {
  await cockpit.step(0, "Seite /todomvc/#/ öffnen", () => cockpit.open("/todomvc/#/"));
  await cockpit.step(1, "„What needs to be done?“ mit „   Testaufgabe mit Einzug“ ausfüllen", () => page.getByPlaceholder("What needs to be done?", { exact: true }).fill("   Testaufgabe mit Einzug"));
  await cockpit.step(2, "In „What needs to be done?“ die Eingabetaste drücken", () => cockpit.submit(() => page.getByPlaceholder("What needs to be done?", { exact: true }).press('Enter')));

  // Erwartetes Ergebnis
  await cockpit.step(3, "Der Text „Testaufgabe mit Einzug“ ist sichtbar", () => expect(page.getByText("Testaufgabe mit Einzug").first()).toBeVisible());
});
