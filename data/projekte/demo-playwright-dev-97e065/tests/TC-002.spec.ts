// Erzeugt vom E2E-Agenten aus dem freigegebenen Testfall TC-002. Änderungen hier werden beim nächsten Lauf überschrieben.
// Risiko:        R-02 Neue Tasks werden nicht oder falsch angelegt
// Testbedingung: Gültiger einfacher Text im Eingabefeld wird als Task angelegt (Anforderung: Anwender können Tasks anlegen)
// Testverfahren: Äquivalenzklassenbildung
import { test, expect } from "../../../../runner/cockpit.ts";

// Sendet Daten: läuft genau einmal, ohne automatische Wiederholung.
test.describe.configure({ retries: 0 });
test.use({ caseInfo: { id: "TC-002", riskId: "R-02", risk: "Neue Tasks werden nicht oder falsch angelegt", level: 6, technique: "Äquivalenzklassenbildung", readOnly: false } });

test("TC-002 Einzelnen Task mit Enter anlegen", async ({ page, cockpit }) => {
  await cockpit.step(0, "Seite /todomvc/#/ öffnen", () => cockpit.open("/todomvc/#/"));
  await cockpit.step(1, "„What needs to be done?“ mit „Testaufgabe Milch kaufen“ ausfüllen", () => page.getByPlaceholder("What needs to be done?", { exact: true }).fill("Testaufgabe Milch kaufen"));
  await cockpit.step(2, "In „What needs to be done?“ die Eingabetaste drücken", () => cockpit.submit(() => page.getByPlaceholder("What needs to be done?", { exact: true }).press('Enter')));

  // Erwartetes Ergebnis
  await cockpit.step(3, "Der Text „Testaufgabe Milch kaufen“ ist sichtbar", () => expect(page.getByText("Testaufgabe Milch kaufen").first()).toBeVisible());
});
