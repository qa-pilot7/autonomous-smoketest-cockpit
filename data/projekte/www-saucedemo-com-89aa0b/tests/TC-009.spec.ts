// Erzeugt vom E2E-Agenten aus dem freigegebenen Testfall TC-009. Änderungen hier werden beim nächsten Lauf überschrieben.
// Risiko:        R-04 Anmeldung dauert für einzelne Benutzer zu lange
// Testbedingung: Benutzer mit möglicher Verzögerung kommt hinein. Eine zulässige Dauer ist nicht vorgegeben und muss fachlich festgelegt werden.
// Testverfahren: Äquivalenzklassenbildung
import { test, expect } from "../../../../runner/cockpit.ts";

// Sendet Daten: läuft genau einmal, ohne automatische Wiederholung.
test.describe.configure({ retries: 0 });
test.use({ caseInfo: { id: "TC-009", riskId: "R-04", risk: "Anmeldung dauert für einzelne Benutzer zu lange", level: 6, technique: "Äquivalenzklassenbildung", readOnly: false } });

test("TC-009 Anmeldung mit performance_glitch_user gelingt", async ({ page, cockpit }) => {
  await cockpit.step(0, "Seite / öffnen", () => cockpit.open("/"));
  await cockpit.step(1, "„Username“ mit „performance_glitch_user“ ausfüllen", () => page.locator("[data-test=\"username\"]").fill("performance_glitch_user"));
  await cockpit.step(2, "„Password“ mit „secret_sauce“ ausfüllen", () => page.locator("[data-test=\"password\"]").fill("secret_sauce"));
  await cockpit.step(3, "„Login“ drücken", () => cockpit.submit(() => page.locator("[data-test=\"login-button\"]").click()));

  // Erwartetes Ergebnis
  await cockpit.step(4, "Die Seite antwortet ohne Fehlercode", () => cockpit.expectStatusOk());
  await cockpit.step(5, "„Login“ ist nicht mehr sichtbar, die Anmeldung ist durch", () => expect(page.locator("[data-test=\"login-button\"]")).toBeHidden());
});
