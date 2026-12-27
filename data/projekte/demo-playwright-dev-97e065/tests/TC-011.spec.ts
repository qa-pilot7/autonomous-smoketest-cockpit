// Erzeugt vom E2E-Agenten aus dem freigegebenen Testfall TC-011. Änderungen hier werden beim nächsten Lauf überschrieben.
// Risiko:        R-09 Sonderzeichen, HTML oder sehr lange Texte werden falsch verarbeitet
// Testbedingung: Harmlose HTML-Tags im Freitext werden als Text angezeigt und nicht als Formatierung ausgewertet
// Testverfahren: Intuitive Testfallermittlung
import { test, expect } from "../../../../runner/cockpit.ts";

// Sendet Daten: läuft genau einmal, ohne automatische Wiederholung.
test.describe.configure({ retries: 0 });
test.use({ caseInfo: { id: "TC-011", riskId: "R-09", risk: "Sonderzeichen, HTML oder sehr lange Texte werden falsch verarbeitet", level: 3, technique: "Intuitive Testfallermittlung", readOnly: false } });

test("TC-011 HTML-Auszeichnung im Task erscheint als Text", async ({ page, cockpit }) => {
  await cockpit.step(0, "Seite /todomvc/#/ öffnen", () => cockpit.open("/todomvc/#/"));
  await cockpit.step(1, "„What needs to be done?“ mit „<b>Testaufgabe fett</b>“ ausfüllen", () => page.getByPlaceholder("What needs to be done?", { exact: true }).fill("<b>Testaufgabe fett</b>"));
  await cockpit.step(2, "In „What needs to be done?“ die Eingabetaste drücken", () => cockpit.submit(() => page.getByPlaceholder("What needs to be done?", { exact: true }).press('Enter')));

  // Erwartetes Ergebnis
  await cockpit.step(3, "Der Text „<b>Testaufgabe fett</b>“ ist sichtbar", () => expect(page.getByText("<b>Testaufgabe fett</b>").first()).toBeVisible());
});
