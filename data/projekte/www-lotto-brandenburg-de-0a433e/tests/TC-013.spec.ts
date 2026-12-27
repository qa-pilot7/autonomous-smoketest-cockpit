// Erzeugt vom E2E-Agenten aus dem freigegebenen Testfall TC-013. Änderungen hier werden beim nächsten Lauf überschrieben.
// Risiko:        R-07 Formulare nehmen ungültige Eingaben an
// Testbedingung: Ungültige Klasse: Die Eingabe ist weder Postleitzahl noch Ort.
// Testverfahren: Intuitive Testfallermittlung
import { test, expect } from "../../../../runner/cockpit.ts";

// Sendet Daten: läuft genau einmal, ohne automatische Wiederholung.
test.describe.configure({ retries: 0 });
test.use({ caseInfo: { id: "TC-013", riskId: "R-07", risk: "Formulare nehmen ungültige Eingaben an", level: 4, technique: "Intuitive Testfallermittlung", readOnly: false } });

test("TC-013 Shop-Suche mit reinen Sonderzeichen wird abgewiesen", async ({ page, cockpit }) => {
  await cockpit.step(0, "Seite /home öffnen", () => cockpit.open("/home"));
  await cockpit.step(1, "„PLZ / Ort“ mit „###“ ausfüllen", () => page.locator("[id=\"lottoShop\"]").fill("###"));
  await cockpit.step(2, "„Finden Sie den Lotto-Shop in Ihrer Nähe“ drücken", () => cockpit.submit(() => page.getByRole("button", { name: "Finden Sie den Lotto-Shop in Ihrer Nähe", exact: true }).click()));

  // Erwartetes Ergebnis
  await cockpit.step(3, "Eingabe wird abgewiesen und eine Rückmeldung ist sichtbar", () => cockpit.expectRejected(page.locator("[id=\"lottoShop\"]")));
});
