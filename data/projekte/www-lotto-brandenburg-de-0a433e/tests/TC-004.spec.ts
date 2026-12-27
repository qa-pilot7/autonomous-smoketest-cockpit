// Erzeugt vom E2E-Agenten aus dem freigegebenen Testfall TC-004. Änderungen hier werden beim nächsten Lauf überschrieben.
// Risiko:        R-01 Anmeldung lässt falsche Personen hinein oder sperrt richtige aus
// Testbedingung: Benutzername unbekannt, Passwort falsch
// Testverfahren: Entscheidungstabellentest
import { test, expect } from "../../../../runner/cockpit.ts";

// Sendet Daten: läuft genau einmal, ohne automatische Wiederholung.
test.describe.configure({ retries: 0 });
test.use({ caseInfo: { id: "TC-004", riskId: "R-01", risk: "Anmeldung lässt falsche Personen hinein oder sperrt richtige aus", level: 6, technique: "Entscheidungstabellentest", readOnly: false } });

test("TC-004 Anmeldung mit unbekanntem Konto wird abgewiesen", async ({ page, cockpit }) => {
  await cockpit.step(0, "Seite /home öffnen", () => cockpit.open("/home"));
  await cockpit.step(1, "„Benutzername / E-Mail-Adresse“ mit „qa-cockpit-unbekannt@example.com“ ausfüllen", () => page.locator("[id=\"loginUsername\"]").fill("qa-cockpit-unbekannt@example.com"));
  await cockpit.step(2, "„Passwort“ mit „Falsch-123!“ ausfüllen", () => page.locator("[id=\"loginPassword\"]").fill("Falsch-123!"));
  await cockpit.step(3, "„Anmelden“ drücken", () => cockpit.submit(() => page.locator("[id=\"loginSubmit\"]").click()));

  // Erwartetes Ergebnis
  await cockpit.step(4, "Eingabe wird abgewiesen und eine Rückmeldung ist sichtbar", () => cockpit.expectRejected(page.locator("[id=\"loginPassword\"]")));
});
