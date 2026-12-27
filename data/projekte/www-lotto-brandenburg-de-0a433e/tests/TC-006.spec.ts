// Erzeugt vom E2E-Agenten aus dem freigegebenen Testfall TC-006. Änderungen hier werden beim nächsten Lauf überschrieben.
// Risiko:        R-01 Anmeldung lässt falsche Personen hinein oder sperrt richtige aus
// Testbedingung: Ungültige Klasse: Das Pflichtfeld Benutzername enthält nur Leerzeichen, das Passwort ist gefüllt.
// Testverfahren: Äquivalenzklassenbildung
import { test, expect } from "../../../../runner/cockpit.ts";

// Sendet Daten: läuft genau einmal, ohne automatische Wiederholung.
test.describe.configure({ retries: 0 });
test.use({ caseInfo: { id: "TC-006", riskId: "R-01", risk: "Anmeldung lässt falsche Personen hinein oder sperrt richtige aus", level: 6, technique: "Äquivalenzklassenbildung", readOnly: false } });

test("TC-006 Anmeldung nur mit Leerzeichen als Benutzername wird abgewiesen", async ({ page, cockpit }) => {
  await cockpit.step(0, "Seite /home öffnen", () => cockpit.open("/home"));
  await cockpit.step(1, "„Anmeldung“ drücken", () => cockpit.submit(() => page.getByRole("button", { name: "Anmeldung", exact: true }).click()));
  await cockpit.step(2, "„Benutzername / E-Mail-Adresse“ mit „   “ ausfüllen", () => page.locator("[id=\"loginUsername\"]").fill("   "));
  await cockpit.step(3, "„Passwort“ mit „Test-Passwort-123“ ausfüllen", () => page.locator("[id=\"loginPassword\"]").fill("Test-Passwort-123"));
  await cockpit.step(4, "„Anmelden“ drücken", () => cockpit.submit(() => page.locator("[id=\"loginSubmit\"]").click()));

  // Erwartetes Ergebnis
  await cockpit.step(5, "Eingabe wird abgewiesen und eine Rückmeldung ist sichtbar", () => cockpit.expectRejected(page.locator("[id=\"loginUsername\"]")));
});
