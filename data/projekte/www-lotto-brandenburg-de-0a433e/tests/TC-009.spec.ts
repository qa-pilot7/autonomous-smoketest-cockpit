// Erzeugt vom E2E-Agenten aus dem freigegebenen Testfall TC-009. Änderungen hier werden beim nächsten Lauf überschrieben.
// Risiko:        R-05 Preis des Spielauftrags ist falsch oder weicht zwischen Angebot und Checkout ab
// Testbedingung: Die Startseite zeigt zu den Quicktipps einen Preis mit Gebührenhinweis. Die Beträge vergleicht ein Mensch mit dem gültigen Tarif.
// Testverfahren: Checklistenbasiertes Testen
import { test, expect } from "../../../../runner/cockpit.ts";

test.use({ caseInfo: { id: "TC-009", riskId: "R-05", risk: "Preis des Spielauftrags ist falsch oder weicht zwischen Angebot und Checkout ab", level: 6, technique: "Checklistenbasiertes Testen", readOnly: true } });

test("TC-009 Quicktipp-Angebote nennen den Preis inklusive Gebühren", async ({ page, cockpit }) => {
  await cockpit.step(0, "Seite /home öffnen", () => cockpit.open("/home"));

  // Erwartetes Ergebnis
  await cockpit.step(1, "Der Text „7er QUICKTIPP“ ist sichtbar", () => expect(page.getByText("7er QUICKTIPP").first()).toBeVisible());
  await cockpit.step(2, "Der Text „11er QUICKTIPP“ ist sichtbar", () => expect(page.getByText("11er QUICKTIPP").first()).toBeVisible());
  await cockpit.step(3, "Der Text „inkl. Gebühren“ ist sichtbar", () => expect(page.getByText("inkl. Gebühren").first()).toBeVisible());
});
