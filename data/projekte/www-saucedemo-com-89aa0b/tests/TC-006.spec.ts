// Erzeugt vom E2E-Agenten aus dem freigegebenen Testfall TC-006. Änderungen hier werden beim nächsten Lauf überschrieben.
// Risiko:        R-01 Anmeldung lässt falsche Personen hinein oder sperrt richtige aus
// Testbedingung: Gültige Klasse: standard_user mit dem auf der Seite genannten Passwort
// Testverfahren: Äquivalenzklassenbildung
import { test, expect } from "../../../../runner/cockpit.ts";

// Sendet Daten: läuft genau einmal, ohne automatische Wiederholung.
test.describe.configure({ retries: 0 });
test.use({ caseInfo: { id: "TC-006", riskId: "R-01", risk: "Anmeldung lässt falsche Personen hinein oder sperrt richtige aus", level: 6, technique: "Äquivalenzklassenbildung", readOnly: false } });

test("TC-006 Anmeldung mit gültigem Benutzer und gültigem Passwort gelingt", async ({ page, cockpit }) => {
  await cockpit.step(0, "Seite / öffnen", () => cockpit.open("/"));
  await cockpit.step(1, "„Username“ mit „standard_user“ ausfüllen", () => page.locator("[data-test=\"username\"]").fill("standard_user"));
  await cockpit.step(2, "„Password“ mit „secret_sauce“ ausfüllen", () => page.locator("[data-test=\"password\"]").fill("secret_sauce"));
  await cockpit.step(3, "„Login“ drücken", () => cockpit.submit(() => page.locator("[data-test=\"login-button\"]").click()));

  // Erwartetes Ergebnis
  await cockpit.step(4, "Die Seite antwortet ohne Fehlercode", () => cockpit.expectStatusOk());
  await cockpit.step(5, "„Login“ ist nicht mehr sichtbar, die Anmeldung ist durch", () => expect(page.locator("[data-test=\"login-button\"]")).toBeHidden());
});
