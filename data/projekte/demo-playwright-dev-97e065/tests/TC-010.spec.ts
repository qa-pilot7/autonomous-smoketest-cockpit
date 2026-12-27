// Erzeugt vom E2E-Agenten aus dem freigegebenen Testfall TC-010. Änderungen hier werden beim nächsten Lauf überschrieben.
// Risiko:        R-09 Sonderzeichen, HTML oder sehr lange Texte werden falsch verarbeitet
// Testbedingung: Umlaute und ß im Freitext werden unverändert angezeigt
// Testverfahren: Äquivalenzklassenbildung
import { test, expect } from "../../../../runner/cockpit.ts";

// Sendet Daten: läuft genau einmal, ohne automatische Wiederholung.
test.describe.configure({ retries: 0 });
test.use({ caseInfo: { id: "TC-010", riskId: "R-09", risk: "Sonderzeichen, HTML oder sehr lange Texte werden falsch verarbeitet", level: 3, technique: "Äquivalenzklassenbildung", readOnly: false } });

test("TC-010 Task mit Umlauten und Eszett anlegen", async ({ page, cockpit }) => {
  await cockpit.step(0, "Seite /todomvc/#/ öffnen", () => cockpit.open("/todomvc/#/"));
  await cockpit.step(1, "„What needs to be done?“ mit „Äpfel, Öl und Übergrößen prüfen“ ausfüllen", () => page.getByPlaceholder("What needs to be done?", { exact: true }).fill("Äpfel, Öl und Übergrößen prüfen"));
  await cockpit.step(2, "In „What needs to be done?“ die Eingabetaste drücken", () => cockpit.submit(() => page.getByPlaceholder("What needs to be done?", { exact: true }).press('Enter')));

  // Erwartetes Ergebnis
  await cockpit.step(3, "Der Text „Äpfel, Öl und Übergrößen prüfen“ ist sichtbar", () => expect(page.getByText("Äpfel, Öl und Übergrößen prüfen").first()).toBeVisible());
});
