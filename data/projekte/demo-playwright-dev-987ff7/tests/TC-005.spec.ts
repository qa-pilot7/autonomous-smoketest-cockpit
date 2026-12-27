// Erzeugt vom E2E-Agenten aus dem freigegebenen Testfall TC-005. Änderungen hier werden beim nächsten Lauf überschrieben.
// Risiko:        R-02 Neue Tasks werden nicht oder falsch angelegt
// Testbedingung: Ein langer Task-Text wird vollständig übernommen; eine Längengrenze ist nicht bekannt
// Testverfahren: Intuitive Testfallermittlung
import { test, expect } from "../../../../runner/cockpit.ts";

// Sendet Daten: läuft genau einmal, ohne automatische Wiederholung.
test.describe.configure({ retries: 0 });
test.use({ caseInfo: { id: "TC-005", riskId: "R-02", risk: "Neue Tasks werden nicht oder falsch angelegt", level: 6, technique: "Intuitive Testfallermittlung", readOnly: false } });

test("TC-005 Task mit langem Text anlegen", async ({ page, cockpit }) => {
  await cockpit.step(0, "Seite /todomvc/#/ öffnen", () => cockpit.open("/todomvc/#/"));
  await cockpit.step(1, "„What needs to be done?“ mit „Unterlagen für das Quartalsgespräch zusammenstellen, mit dem Team abstimmen, offene Fragen notieren, Zahlen aus dem Vormonat prüfen und die fertige Fassung bis Freitagmittag an alle Beteiligten verteilen“ ausfüllen", () => page.getByPlaceholder("What needs to be done?", { exact: true }).fill("Unterlagen für das Quartalsgespräch zusammenstellen, mit dem Team abstimmen, offene Fragen notieren, Zahlen aus dem Vormonat prüfen und die fertige Fassung bis Freitagmittag an alle Beteiligten verteilen"));
  await cockpit.step(2, "In „What needs to be done?“ die Eingabetaste drücken", () => cockpit.submit(() => page.getByPlaceholder("What needs to be done?", { exact: true }).press('Enter')));

  // Erwartetes Ergebnis
  await cockpit.step(3, "Der Text „Unterlagen für das Quartalsgespräch zusammenstellen, mit dem Team abstimmen, offene Fragen notieren, Zahlen aus dem Vormonat prüfen und die fertige Fassung bis Freitagmittag an alle Beteiligten vertei“ ist sichtbar", () => expect(page.getByText("Unterlagen für das Quartalsgespräch zusammenstellen, mit dem Team abstimmen, offene Fragen notieren, Zahlen aus dem Vormonat prüfen und die fertige Fassung bis Freitagmittag an alle Beteiligten vertei").first()).toBeVisible());
});
