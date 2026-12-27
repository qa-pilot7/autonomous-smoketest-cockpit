// Erzeugt vom E2E-Agenten aus dem freigegebenen Testfall TC-008. Änderungen hier werden beim nächsten Lauf überschrieben.
// Risiko:        R-03 Anmeldung wird schon vor dem Checkout verlangt oder fehlt beim Checkout
// Testbedingung: Nicht angemeldeter Anwender öffnet die Startseite. Laut Anforderung wird die Anmeldung erst beim Checkout verlangt.
// Testverfahren: Äquivalenzklassenbildung
import { test, expect } from "../../../../runner/cockpit.ts";

test.use({ caseInfo: { id: "TC-008", riskId: "R-03", risk: "Anmeldung wird schon vor dem Checkout verlangt oder fehlt beim Checkout", level: 6, technique: "Äquivalenzklassenbildung", readOnly: true } });

test("TC-008 Spielangebote sind ohne Anmeldung sichtbar", async ({ page, cockpit }) => {
  await cockpit.step(0, "Seite /home öffnen", () => cockpit.open("/home"));

  // Erwartetes Ergebnis
  await cockpit.step(1, "Die Seite antwortet ohne Fehlercode", () => cockpit.expectStatusOk());
  await cockpit.step(2, "Der Text „JETZT SPIELEN“ ist sichtbar", () => expect(page.getByText("JETZT SPIELEN").first()).toBeVisible());
  await cockpit.step(3, "Der Text „QUICKTIPP“ ist sichtbar", () => expect(page.getByText("QUICKTIPP").first()).toBeVisible());
});
