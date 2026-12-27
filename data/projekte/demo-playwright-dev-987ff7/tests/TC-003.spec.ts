// Erzeugt vom E2E-Agenten aus dem freigegebenen Testfall TC-003. Änderungen hier werden beim nächsten Lauf überschrieben.
// Risiko:        R-02 Neue Tasks werden nicht oder falsch angelegt
// Testbedingung: Weitere Tasks ersetzen oder verändern bereits angelegte Tasks nicht
// Testverfahren: Intuitive Testfallermittlung
import { test, expect } from "../../../../runner/cockpit.ts";

// Sendet Daten: läuft genau einmal, ohne automatische Wiederholung.
test.describe.configure({ retries: 0 });
test.use({ caseInfo: { id: "TC-003", riskId: "R-02", risk: "Neue Tasks werden nicht oder falsch angelegt", level: 6, technique: "Intuitive Testfallermittlung", readOnly: false } });

test("TC-003 Mehrere Tasks nacheinander anlegen", async ({ page, cockpit }) => {
  await cockpit.step(0, "Seite /todomvc/#/ öffnen", () => cockpit.open("/todomvc/#/"));
  await cockpit.step(1, "„What needs to be done?“ mit „Bericht schreiben“ ausfüllen", () => page.getByPlaceholder("What needs to be done?", { exact: true }).fill("Bericht schreiben"));
  await cockpit.step(2, "In „What needs to be done?“ die Eingabetaste drücken", () => cockpit.submit(() => page.getByPlaceholder("What needs to be done?", { exact: true }).press('Enter')));
  await cockpit.step(3, "„What needs to be done?“ mit „Termin absagen“ ausfüllen", () => page.getByPlaceholder("What needs to be done?", { exact: true }).fill("Termin absagen"));
  await cockpit.step(4, "In „What needs to be done?“ die Eingabetaste drücken", () => cockpit.submit(() => page.getByPlaceholder("What needs to be done?", { exact: true }).press('Enter')));
  await cockpit.step(5, "„What needs to be done?“ mit „Blumen gießen“ ausfüllen", () => page.getByPlaceholder("What needs to be done?", { exact: true }).fill("Blumen gießen"));
  await cockpit.step(6, "In „What needs to be done?“ die Eingabetaste drücken", () => cockpit.submit(() => page.getByPlaceholder("What needs to be done?", { exact: true }).press('Enter')));

  // Erwartetes Ergebnis
  await cockpit.step(7, "Der Text „Bericht schreiben“ ist sichtbar", () => expect(page.getByText("Bericht schreiben").first()).toBeVisible());
  await cockpit.step(8, "Der Text „Termin absagen“ ist sichtbar", () => expect(page.getByText("Termin absagen").first()).toBeVisible());
  await cockpit.step(9, "Der Text „Blumen gießen“ ist sichtbar", () => expect(page.getByText("Blumen gießen").first()).toBeVisible());
});
