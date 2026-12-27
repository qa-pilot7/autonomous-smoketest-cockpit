// Erzeugt vom E2E-Agenten aus dem freigegebenen Testfall TC-011. Änderungen hier werden beim nächsten Lauf überschrieben.
// Risiko:        R-06 Gewinnprüfung liefert zu einer Spielauftragsnummer eine falsche oder unverständliche Auskunft
// Testbedingung: Ungültige Klasse: Das Feld Spielauftragsnummer ist leer. Ohne Nummer ist keine Auskunft möglich.
// Testverfahren: Äquivalenzklassenbildung
import { test, expect } from "../../../../runner/cockpit.ts";

// Sendet Daten: läuft genau einmal, ohne automatische Wiederholung.
test.describe.configure({ retries: 0 });
test.use({ caseInfo: { id: "TC-011", riskId: "R-06", risk: "Gewinnprüfung liefert zu einer Spielauftragsnummer eine falsche oder unverständliche Auskunft", level: 6, technique: "Äquivalenzklassenbildung", readOnly: false } });

test("TC-011 Gewinnprüfung ohne Spielauftragsnummer wird abgewiesen", async ({ page, cockpit }) => {
  await cockpit.step(0, "Seite /home öffnen", () => cockpit.open("/home"));
  await cockpit.step(1, "„Spielauftragsnummer“ leeren", () => page.locator("[id=\"spielauftragsnummer\"]").fill(""));
  await cockpit.step(2, "In „Spielauftragsnummer“ die Eingabetaste drücken", () => cockpit.submit(() => page.locator("[id=\"spielauftragsnummer\"]").press('Enter')));

  // Erwartetes Ergebnis
  await cockpit.step(3, "Eingabe wird abgewiesen und eine Rückmeldung ist sichtbar", () => cockpit.expectRejected(page.locator("[id=\"spielauftragsnummer\"]")));
});
