// Erzeugt vom E2E-Agenten aus dem freigegebenen Testfall TC-002. Änderungen hier werden beim nächsten Lauf überschrieben.
// Risiko:        R-01 Anmeldung lässt falsche Personen hinein oder sperrt richtige aus
// Testbedingung: Benutzername leer, Passwort ausgefüllt
// Testverfahren: Entscheidungstabellentest
import { test, expect } from "../../../../runner/cockpit.ts";

// Sendet Daten: läuft genau einmal, ohne automatische Wiederholung.
test.describe.configure({ retries: 0 });
test.use({ caseInfo: { id: "TC-002", riskId: "R-01", risk: "Anmeldung lässt falsche Personen hinein oder sperrt richtige aus", level: 6, technique: "Entscheidungstabellentest", readOnly: false } });

test("TC-002 Anmeldung ohne Benutzername wird abgewiesen", async ({ page, cockpit }) => {
  await cockpit.step(0, "Seite / öffnen", () => cockpit.open("/"));
  await cockpit.step(1, "„Password“ mit „Falsch-123!“ ausfüllen", () => page.locator("[data-test=\"password\"]").fill("Falsch-123!"));
  await cockpit.step(2, "„Login“ drücken", () => cockpit.submit(() => page.locator("[data-test=\"login-button\"]").click()));

  // Erwartetes Ergebnis
  await cockpit.step(3, "Eingabe wird abgewiesen und eine Rückmeldung ist sichtbar", () => cockpit.expectRejected(page.locator("[data-test=\"password\"]")));
});
