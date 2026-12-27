// Erzeugt vom E2E-Agenten aus dem freigegebenen Testfall TC-016. Änderungen hier werden beim nächsten Lauf überschrieben.
// Risiko:        R-10 Jackpot, Ziehungstermin oder Gewinnzahlen sind veraltet oder widersprüchlich
// Testbedingung: Jackpot, aktuelle Gewinnzahlen und die Auswahl weiterer Ziehungen sind vorhanden. Die Aktualität der Werte prüft ein Mensch.
// Testverfahren: Checklistenbasiertes Testen
import { test, expect } from "../../../../runner/cockpit.ts";

test.use({ caseInfo: { id: "TC-016", riskId: "R-10", risk: "Jackpot, Ziehungstermin oder Gewinnzahlen sind veraltet oder widersprüchlich", level: 4, technique: "Checklistenbasiertes Testen", readOnly: true } });

test("TC-016 Jackpot und Gewinnzahlen werden auf der Startseite angezeigt", async ({ page, cockpit }) => {
  await cockpit.step(0, "Seite /home öffnen", () => cockpit.open("/home"));

  // Erwartetes Ergebnis
  await cockpit.step(1, "Der Text „JACKPOT“ ist sichtbar", () => expect(page.getByText("JACKPOT").first()).toBeVisible());
  await cockpit.step(2, "Der Text „Aktuelle Gewinnzahlen“ ist sichtbar", () => expect(page.getByText("Aktuelle Gewinnzahlen").first()).toBeVisible());
  await cockpit.step(3, "„Weitere Ziehungen“ ist sichtbar", () => expect(page.locator("[id=\"lottoDraws\"]")).toBeVisible());
});
