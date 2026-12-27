// Erzeugt vom E2E-Agenten aus dem freigegebenen Testfall TC-012. Änderungen hier werden beim nächsten Lauf überschrieben.
// Risiko:        R-02 Neue Tasks werden nicht oder falsch angelegt
// Testbedingung: Gültige Klasse: Text, der ausschließlich aus Ziffern besteht, wird unverändert als Task angezeigt
// Testverfahren: Äquivalenzklassenbildung
import { test, expect } from "../../../../runner/cockpit.ts";

// Sendet Daten: läuft genau einmal, ohne automatische Wiederholung.
test.describe.configure({ retries: 0 });
test.use({ caseInfo: { id: "TC-012", riskId: "R-02", risk: "Neue Tasks werden nicht oder falsch angelegt", level: 6, technique: "Äquivalenzklassenbildung", readOnly: false } });

test("TC-012 Task nur aus Ziffern anlegen", async ({ page, cockpit }) => {
  await cockpit.step(0, "Seite /todomvc/#/ öffnen", () => cockpit.open("/todomvc/#/"));
  await cockpit.step(1, "„What needs to be done?“ mit „0012345“ ausfüllen", () => page.getByPlaceholder("What needs to be done?", { exact: true }).fill("0012345"));
  await cockpit.step(2, "In „What needs to be done?“ die Eingabetaste drücken", () => cockpit.submit(() => page.getByPlaceholder("What needs to be done?", { exact: true }).press('Enter')));

  // Erwartetes Ergebnis
  await cockpit.step(3, "Der Text „0012345“ ist sichtbar", () => expect(page.getByText("0012345").first()).toBeVisible());
});
