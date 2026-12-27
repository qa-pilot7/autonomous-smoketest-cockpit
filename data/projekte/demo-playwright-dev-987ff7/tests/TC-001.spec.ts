// Erzeugt vom E2E-Agenten aus dem freigegebenen Testfall TC-001. Änderungen hier werden beim nächsten Lauf überschrieben.
// Risiko:        R-01 Menschen mit Einschränkungen können die Website nicht bedienen
// Testbedingung: WCAG 2.1 A und AA, automatisch prüfbarer Teil
// Testverfahren: Checklistenbasiertes Testen
import { test, expect } from "../../../../runner/cockpit.ts";

test.use({ caseInfo: { id: "TC-001", riskId: "R-01", risk: "Menschen mit Einschränkungen können die Website nicht bedienen", level: 6, technique: "Checklistenbasiertes Testen", readOnly: true } });

test("TC-001 Seite /todomvc/#/ hat keine schweren Barrieren", async ({ page, cockpit }) => {
  await cockpit.step(0, "Seite /todomvc/#/ öffnen", () => cockpit.open("/todomvc/#/"));

  // Erwartetes Ergebnis
  await cockpit.step(1, "Keine schweren oder kritischen Barrieren (axe-core)", () => cockpit.expectAccessible());
});
