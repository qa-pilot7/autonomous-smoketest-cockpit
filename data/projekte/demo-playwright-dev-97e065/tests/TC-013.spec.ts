// Erzeugt vom E2E-Agenten aus dem freigegebenen Testfall TC-013. Änderungen hier werden beim nächsten Lauf überschrieben.
// Risiko:        R-09 Sonderzeichen, HTML oder sehr lange Texte werden falsch verarbeitet
// Testbedingung: Sonderzeichen und Emoji im Freitext werden unverändert angezeigt
// Testverfahren: Äquivalenzklassenbildung
import { test, expect } from "../../../../runner/cockpit.ts";

// Sendet Daten: läuft genau einmal, ohne automatische Wiederholung.
test.describe.configure({ retries: 0 });
test.use({ caseInfo: { id: "TC-013", riskId: "R-09", risk: "Sonderzeichen, HTML oder sehr lange Texte werden falsch verarbeitet", level: 3, technique: "Äquivalenzklassenbildung", readOnly: false } });

test("TC-013 Task mit Sonderzeichen und Emoji anlegen", async ({ page, cockpit }) => {
  await cockpit.step(0, "Seite /todomvc/#/ öffnen", () => cockpit.open("/todomvc/#/"));
  await cockpit.step(1, "„What needs to be done?“ mit „Test & Prüfung: 100 % \"fertig\" 🚀“ ausfüllen", () => page.getByPlaceholder("What needs to be done?", { exact: true }).fill("Test & Prüfung: 100 % \"fertig\" 🚀"));
  await cockpit.step(2, "In „What needs to be done?“ die Eingabetaste drücken", () => cockpit.submit(() => page.getByPlaceholder("What needs to be done?", { exact: true }).press('Enter')));

  // Erwartetes Ergebnis
  await cockpit.step(3, "Der Text „Test & Prüfung: 100 % \"fertig\" 🚀“ ist sichtbar", () => expect(page.getByText("Test & Prüfung: 100 % \"fertig\" 🚀").first()).toBeVisible());
});
