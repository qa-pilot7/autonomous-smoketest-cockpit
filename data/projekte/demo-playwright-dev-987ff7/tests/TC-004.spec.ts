// Erzeugt vom E2E-Agenten aus dem freigegebenen Testfall TC-004. Änderungen hier werden beim nächsten Lauf überschrieben.
// Risiko:        R-02 Neue Tasks werden nicht oder falsch angelegt
// Testbedingung: Umlaute und Sonderzeichen im Task-Text werden unverändert angezeigt
// Testverfahren: Äquivalenzklassenbildung
import { test, expect } from "../../../../runner/cockpit.ts";

// Sendet Daten: läuft genau einmal, ohne automatische Wiederholung.
test.describe.configure({ retries: 0 });
test.use({ caseInfo: { id: "TC-004", riskId: "R-02", risk: "Neue Tasks werden nicht oder falsch angelegt", level: 6, technique: "Äquivalenzklassenbildung", readOnly: false } });

test("TC-004 Task mit Umlauten und Sonderzeichen anlegen", async ({ page, cockpit }) => {
  await cockpit.step(0, "Seite /todomvc/#/ öffnen", () => cockpit.open("/todomvc/#/"));
  await cockpit.step(1, "„What needs to be done?“ mit „Grüße an Müller & Söhne: 5 < 7, 100 % \"fertig\"“ ausfüllen", () => page.getByPlaceholder("What needs to be done?", { exact: true }).fill("Grüße an Müller & Söhne: 5 < 7, 100 % \"fertig\""));
  await cockpit.step(2, "In „What needs to be done?“ die Eingabetaste drücken", () => cockpit.submit(() => page.getByPlaceholder("What needs to be done?", { exact: true }).press('Enter')));

  // Erwartetes Ergebnis
  await cockpit.step(3, "Der Text „Grüße an Müller & Söhne: 5 < 7, 100 % \"fertig\"“ ist sichtbar", () => expect(page.getByText("Grüße an Müller & Söhne: 5 < 7, 100 % \"fertig\"").first()).toBeVisible());
});
