// Erzeugt vom E2E-Agenten aus dem freigegebenen Testfall TC-007. Änderungen hier werden beim nächsten Lauf überschrieben.
// Risiko:        R-02 Menschen mit Einschränkungen können die Website nicht bedienen
// Testbedingung: WCAG 2.1 A und AA, automatisch prüfbarer Teil
// Testverfahren: Checklistenbasiertes Testen
import { test, expect } from "../../../../runner/cockpit.ts";

test.use({ caseInfo: { id: "TC-007", riskId: "R-02", risk: "Menschen mit Einschränkungen können die Website nicht bedienen", level: 6, technique: "Checklistenbasiertes Testen", readOnly: true } });

test("TC-007 Seite /home hat keine schweren Barrieren", async ({ page, cockpit }) => {
  await cockpit.step(0, "Seite /home öffnen", () => cockpit.open("/home"));

  // Erwartetes Ergebnis
  await cockpit.step(1, "Keine schweren oder kritischen Barrieren (axe-core)", () => cockpit.expectAccessible());
});
