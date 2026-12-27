// Erzeugt vom E2E-Agenten aus dem freigegebenen Testfall TC-003. Änderungen hier werden beim nächsten Lauf überschrieben.
// Risiko:        R-01 Anmeldung lässt falsche Personen hinein oder sperrt richtige aus
// Testbedingung: Benutzername ausgefüllt, Passwort leer
// Testverfahren: Entscheidungstabellentest
import { test, expect } from "../../../../runner/cockpit.ts";

// Sendet Daten: läuft genau einmal, ohne automatische Wiederholung.
test.describe.configure({ retries: 0 });
test.use({ caseInfo: { id: "TC-003", riskId: "R-01", risk: "Anmeldung lässt falsche Personen hinein oder sperrt richtige aus", level: 6, technique: "Entscheidungstabellentest", readOnly: false } });

test("TC-003 Anmeldung ohne Passwort wird abgewiesen", async ({ page, cockpit }) => {
  await cockpit.step(0, "Seite /home öffnen", () => cockpit.open("/home"));
  await cockpit.step(1, "„Benutzername / E-Mail-Adresse“ mit „qa-cockpit@example.com“ ausfüllen", () => page.locator("[id=\"loginUsername\"]").fill("qa-cockpit@example.com"));
  await cockpit.step(2, "„Anmelden“ drücken", () => cockpit.submit(() => page.locator("[id=\"loginSubmit\"]").click()));

  // Erwartetes Ergebnis
  await cockpit.step(3, "Eingabe wird abgewiesen und eine Rückmeldung ist sichtbar", () => cockpit.expectRejected(page.locator("[id=\"loginPassword\"]")));
});
