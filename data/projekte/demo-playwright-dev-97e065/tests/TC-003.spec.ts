// Erzeugt vom E2E-Agenten aus dem freigegebenen Testfall TC-003. Änderungen hier werden beim nächsten Lauf überschrieben.
// Risiko:        R-02 Neue Tasks werden nicht oder falsch angelegt
// Testbedingung: Nach dem Anlegen eines Tasks lässt sich ein weiterer anlegen, der erste bleibt erhalten
// Testverfahren: Zustandsübergangstest
import { test, expect } from "../../../../runner/cockpit.ts";

// Sendet Daten: läuft genau einmal, ohne automatische Wiederholung.
test.describe.configure({ retries: 0 });
test.use({ caseInfo: { id: "TC-003", riskId: "R-02", risk: "Neue Tasks werden nicht oder falsch angelegt", level: 6, technique: "Zustandsübergangstest", readOnly: false } });

test("TC-003 Zwei Tasks nacheinander anlegen", async ({ page, cockpit }) => {
  await cockpit.step(0, "Seite /todomvc/#/ öffnen", () => cockpit.open("/todomvc/#/"));
  await cockpit.step(1, "„What needs to be done?“ mit „Testaufgabe Alpha“ ausfüllen", () => page.getByPlaceholder("What needs to be done?", { exact: true }).fill("Testaufgabe Alpha"));
  await cockpit.step(2, "In „What needs to be done?“ die Eingabetaste drücken", () => cockpit.submit(() => page.getByPlaceholder("What needs to be done?", { exact: true }).press('Enter')));
  await cockpit.step(3, "„What needs to be done?“ mit „Testaufgabe Beta“ ausfüllen", () => page.getByPlaceholder("What needs to be done?", { exact: true }).fill("Testaufgabe Beta"));
  await cockpit.step(4, "In „What needs to be done?“ die Eingabetaste drücken", () => cockpit.submit(() => page.getByPlaceholder("What needs to be done?", { exact: true }).press('Enter')));

  // Erwartetes Ergebnis
  await cockpit.step(5, "Der Text „Testaufgabe Alpha“ ist sichtbar", () => expect(page.getByText("Testaufgabe Alpha").first()).toBeVisible());
  await cockpit.step(6, "Der Text „Testaufgabe Beta“ ist sichtbar", () => expect(page.getByText("Testaufgabe Beta").first()).toBeVisible());
});
