// Erzeugt vom E2E-Agenten aus dem freigegebenen Testfall TC-012. Änderungen hier werden beim nächsten Lauf überschrieben.
// Risiko:        R-09 Sonderzeichen, HTML oder sehr lange Texte werden falsch verarbeitet
// Testbedingung: Sehr langer Freitext wird ungekürzt angelegt; eine Längengrenze ist am Feld nicht angegeben
// Testverfahren: Intuitive Testfallermittlung
import { test, expect } from "../../../../runner/cockpit.ts";

// Sendet Daten: läuft genau einmal, ohne automatische Wiederholung.
test.describe.configure({ retries: 0 });
test.use({ caseInfo: { id: "TC-012", riskId: "R-09", risk: "Sonderzeichen, HTML oder sehr lange Texte werden falsch verarbeitet", level: 3, technique: "Intuitive Testfallermittlung", readOnly: false } });

test("TC-012 Task mit sehr langem Text anlegen", async ({ page, cockpit }) => {
  await cockpit.step(0, "Seite /todomvc/#/ öffnen", () => cockpit.open("/todomvc/#/"));
  await cockpit.step(1, "„What needs to be done?“ mit „Lange Testaufgabe Anfang: Diese erfundene Aufgabe enthält absichtlich sehr viel Text, damit sichtbar wird, ob die Anwendung lange Eingaben vollständig übernimmt. Sie beschreibt nacheinander das Einkaufen, das Aufräumen, das Sortieren der Unterlagen, das Gießen der Pflanzen und das Vorbereiten der nächsten Woche, ohne dass etwas davon wirklich erledigt werden muss. Ende der langen Testaufgabe“ ausfüllen", () => page.getByPlaceholder("What needs to be done?", { exact: true }).fill("Lange Testaufgabe Anfang: Diese erfundene Aufgabe enthält absichtlich sehr viel Text, damit sichtbar wird, ob die Anwendung lange Eingaben vollständig übernimmt. Sie beschreibt nacheinander das Einkaufen, das Aufräumen, das Sortieren der Unterlagen, das Gießen der Pflanzen und das Vorbereiten der nächsten Woche, ohne dass etwas davon wirklich erledigt werden muss. Ende der langen Testaufgabe"));
  await cockpit.step(2, "In „What needs to be done?“ die Eingabetaste drücken", () => cockpit.submit(() => page.getByPlaceholder("What needs to be done?", { exact: true }).press('Enter')));

  // Erwartetes Ergebnis
  await cockpit.step(3, "Der Text „Lange Testaufgabe Anfang“ ist sichtbar", () => expect(page.getByText("Lange Testaufgabe Anfang").first()).toBeVisible());
  await cockpit.step(4, "Der Text „Ende der langen Testaufgabe“ ist sichtbar", () => expect(page.getByText("Ende der langen Testaufgabe").first()).toBeVisible());
});
