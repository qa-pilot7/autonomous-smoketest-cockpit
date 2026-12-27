// Erzeugt vom E2E-Agenten aus dem freigegebenen Testfall TC-013. Änderungen hier werden beim nächsten Lauf überschrieben.
// Risiko:        R-07 Die Website ist auf dem Smartphone schlecht bedienbar
// Testbedingung: Breite 375 Pixel ohne seitliches Scrollen
// Testverfahren: Checklistenbasiertes Testen
import { test, expect } from "../../../../runner/cockpit.ts";

test.use({ caseInfo: { id: "TC-013", riskId: "R-07", risk: "Die Website ist auf dem Smartphone schlecht bedienbar", level: 4, technique: "Checklistenbasiertes Testen", readOnly: true } });

test("TC-013 Seite / passt auf ein Smartphone", async ({ page, cockpit }) => {
  await cockpit.step(0, "Fenster auf 375 × 812 Pixel stellen", () => page.setViewportSize({ width: 375, height: 812 }));
  await cockpit.step(1, "Seite / öffnen", () => cockpit.open("/"));

  // Erwartetes Ergebnis
  await cockpit.step(2, "Kein seitliches Scrollen nötig", () => cockpit.expectNoSideScroll());
});
