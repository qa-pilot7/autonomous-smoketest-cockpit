// Erzeugt vom E2E-Agenten aus dem freigegebenen Testfall TC-010. Änderungen hier werden beim nächsten Lauf überschrieben.
// Risiko:        R-06 Gewinnprüfung liefert zu einer Spielauftragsnummer eine falsche oder unverständliche Auskunft
// Testbedingung: Ungültige Klasse: Die Spielauftragsnummer besteht nur aus Buchstaben. Annahme: Das Format schließt reine Buchstabenfolgen aus.
// Testverfahren: Äquivalenzklassenbildung
import { test, expect } from "../../../../runner/cockpit.ts";

// Sendet Daten: läuft genau einmal, ohne automatische Wiederholung.
test.describe.configure({ retries: 0 });
test.use({ caseInfo: { id: "TC-010", riskId: "R-06", risk: "Gewinnprüfung liefert zu einer Spielauftragsnummer eine falsche oder unverständliche Auskunft", level: 6, technique: "Äquivalenzklassenbildung", readOnly: false } });

test("TC-010 Gewinnprüfung mit Buchstaben statt Spielauftragsnummer wird abgewiesen", async ({ page, cockpit }) => {
  await cockpit.step(0, "Seite /home öffnen", () => cockpit.open("/home"));
  await cockpit.step(1, "„Spielauftragsnummer“ mit „abcdef“ ausfüllen", () => page.locator("[id=\"spielauftragsnummer\"]").fill("abcdef"));
  await cockpit.step(2, "In „Spielauftragsnummer“ die Eingabetaste drücken", () => cockpit.submit(() => page.locator("[id=\"spielauftragsnummer\"]").press('Enter')));

  // Erwartetes Ergebnis
  await cockpit.step(3, "Eingabe wird abgewiesen und eine Rückmeldung ist sichtbar", () => cockpit.expectRejected(page.locator("[id=\"spielauftragsnummer\"]")));
});
