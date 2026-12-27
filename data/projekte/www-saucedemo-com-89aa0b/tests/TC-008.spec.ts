// Erzeugt vom E2E-Agenten aus dem freigegebenen Testfall TC-008. Änderungen hier werden beim nächsten Lauf überschrieben.
// Risiko:        R-02 Menschen mit Einschränkungen können die Website nicht bedienen
// Testbedingung: Bedienung ohne Maus: Absenden mit der Eingabetaste im Passwortfeld
// Testverfahren: Checklistenbasiertes Testen
import { test, expect } from "../../../../runner/cockpit.ts";

// Sendet Daten: läuft genau einmal, ohne automatische Wiederholung.
test.describe.configure({ retries: 0 });
test.use({ caseInfo: { id: "TC-008", riskId: "R-02", risk: "Menschen mit Einschränkungen können die Website nicht bedienen", level: 6, technique: "Checklistenbasiertes Testen", readOnly: false } });

test("TC-008 Anmeldung lässt sich mit der Eingabetaste absenden", async ({ page, cockpit }) => {
  await cockpit.step(0, "Seite / öffnen", () => cockpit.open("/"));
  await cockpit.step(1, "„Username“ mit „standard_user“ ausfüllen", () => page.locator("[data-test=\"username\"]").fill("standard_user"));
  await cockpit.step(2, "„Password“ mit „secret_sauce“ ausfüllen", () => page.locator("[data-test=\"password\"]").fill("secret_sauce"));
  await cockpit.step(3, "In „Password“ die Eingabetaste drücken", () => cockpit.submit(() => page.locator("[data-test=\"password\"]").press('Enter')));

  // Erwartetes Ergebnis
  await cockpit.step(4, "Die Seite antwortet ohne Fehlercode", () => cockpit.expectStatusOk());
  await cockpit.step(5, "„Login“ ist nicht mehr sichtbar, die Anmeldung ist durch", () => expect(page.locator("[data-test=\"login-button\"]")).toBeHidden());
});
