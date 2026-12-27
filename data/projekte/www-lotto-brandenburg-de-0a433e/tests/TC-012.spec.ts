// Erzeugt vom E2E-Agenten aus dem freigegebenen Testfall TC-012. Änderungen hier werden beim nächsten Lauf überschrieben.
// Risiko:        R-07 Formulare nehmen ungültige Eingaben an
// Testbedingung: Gültige Klasse: fünfstellige Postleitzahl aus Brandenburg (14467 Potsdam).
// Testverfahren: Äquivalenzklassenbildung
import { test, expect } from "../../../../runner/cockpit.ts";

// Sendet Daten: läuft genau einmal, ohne automatische Wiederholung.
test.describe.configure({ retries: 0 });
test.use({ caseInfo: { id: "TC-012", riskId: "R-07", risk: "Formulare nehmen ungültige Eingaben an", level: 4, technique: "Äquivalenzklassenbildung", readOnly: false } });

test("TC-012 Shop-Suche nimmt eine gültige Postleitzahl an", async ({ page, cockpit }) => {
  await cockpit.step(0, "Seite /home öffnen", () => cockpit.open("/home"));
  await cockpit.step(1, "„PLZ / Ort“ mit „14467“ ausfüllen", () => page.locator("[id=\"lottoShop\"]").fill("14467"));
  await cockpit.step(2, "„Finden Sie den Lotto-Shop in Ihrer Nähe“ drücken", () => cockpit.submit(() => page.getByRole("button", { name: "Finden Sie den Lotto-Shop in Ihrer Nähe", exact: true }).click()));

  // Erwartetes Ergebnis
  await cockpit.step(3, "Die Seite antwortet ohne Fehlercode", () => cockpit.expectStatusOk());
});
