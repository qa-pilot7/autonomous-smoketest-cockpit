// Erzeugt vom E2E-Agenten aus dem freigegebenen Testfall TC-005. Änderungen hier werden beim nächsten Lauf überschrieben.
// Risiko:        R-01 Anmeldung lässt falsche Personen hinein oder sperrt richtige aus
// Testbedingung: Passwortfeld zeigt keine Klartexteingabe
// Testverfahren: Checklistenbasiertes Testen
import { test, expect } from "../../../../runner/cockpit.ts";

test.use({ caseInfo: { id: "TC-005", riskId: "R-01", risk: "Anmeldung lässt falsche Personen hinein oder sperrt richtige aus", level: 6, technique: "Checklistenbasiertes Testen", readOnly: true } });

test("TC-005 Passwort ist bei der Eingabe verdeckt", async ({ page, cockpit }) => {
  await cockpit.step(0, "Seite /home öffnen", () => cockpit.open("/home"));
  await cockpit.step(1, "„Passwort“ mit „Sichtbar?“ ausfüllen", () => page.locator("[id=\"loginPassword\"]").fill("Sichtbar?"));

  // Erwartetes Ergebnis
  await cockpit.step(2, "„Passwort“ verdeckt die Eingabe", () => expect(page.locator("[id=\"loginPassword\"]")).toHaveAttribute('type', 'password'));
});
