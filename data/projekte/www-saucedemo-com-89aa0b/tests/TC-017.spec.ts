// Erzeugt vom E2E-Agenten aus dem freigegebenen Testfall TC-017. Änderungen hier werden beim nächsten Lauf überschrieben.
// Risiko:        R-01 Anmeldung lässt falsche Personen hinein oder sperrt richtige aus
// Testbedingung: Übergang von abgewiesen zu angemeldet ohne Neuladen der Seite
// Testverfahren: Zustandsübergangstest
import { test, expect } from "../../../../runner/cockpit.ts";

// Sendet Daten: läuft genau einmal, ohne automatische Wiederholung.
test.describe.configure({ retries: 0 });
test.use({ caseInfo: { id: "TC-017", riskId: "R-01", risk: "Anmeldung lässt falsche Personen hinein oder sperrt richtige aus", level: 6, technique: "Zustandsübergangstest", readOnly: false } });

test("TC-017 Anmeldung gelingt nach einem Fehlversuch mit richtigem Passwort", async ({ page, cockpit }) => {
  await cockpit.step(0, "Seite / öffnen", () => cockpit.open("/"));
  await cockpit.step(1, "„Username“ mit „standard_user“ ausfüllen", () => page.locator("[data-test=\"username\"]").fill("standard_user"));
  await cockpit.step(2, "„Password“ mit „falsches_passwort“ ausfüllen", () => page.locator("[data-test=\"password\"]").fill("falsches_passwort"));
  await cockpit.step(3, "„Login“ drücken", () => cockpit.submit(() => page.locator("[data-test=\"login-button\"]").click()));
  await cockpit.step(4, "„Password“ mit „secret_sauce“ ausfüllen", () => page.locator("[data-test=\"password\"]").fill("secret_sauce"));
  await cockpit.step(5, "„Login“ drücken", () => cockpit.submit(() => page.locator("[data-test=\"login-button\"]").click()));

  // Erwartetes Ergebnis
  await cockpit.step(6, "Die Seite antwortet ohne Fehlercode", () => cockpit.expectStatusOk());
  await cockpit.step(7, "„Login“ ist nicht mehr sichtbar, die Anmeldung ist durch", () => expect(page.locator("[data-test=\"login-button\"]")).toBeHidden());
});
