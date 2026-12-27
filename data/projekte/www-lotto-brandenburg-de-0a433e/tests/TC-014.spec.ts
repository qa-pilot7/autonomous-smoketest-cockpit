// Erzeugt vom E2E-Agenten aus dem freigegebenen Testfall TC-014. Änderungen hier werden beim nächsten Lauf überschrieben.
// Risiko:        R-08 Interne Links führen ins Leere
// Testbedingung: 25 noch nicht geprüfte interne Links, Antwort ohne Fehlercode
// Testverfahren: Checklistenbasiertes Testen
import { test, expect } from "../../../../runner/cockpit.ts";

test.use({ caseInfo: { id: "TC-014", riskId: "R-08", risk: "Interne Links führen ins Leere", level: 4, technique: "Checklistenbasiertes Testen", readOnly: true } });

test("TC-014 Interne Links auf /home funktionieren", async ({ page, cockpit }) => {
  await cockpit.step(0, "Seite /home öffnen", () => cockpit.open("/home"));

  // Erwartetes Ergebnis
  await cockpit.step(1, "Keiner der 25 Links antwortet mit einem Fehlercode", () => cockpit.expectLinksOk(["https://www.lotto-brandenburg.de/registration","https://www.lotto-brandenburg.de/newsroom","https://www.lotto-brandenburg.de/lotto-foerdert","https://www.lotto-brandenburg.de/kontakt","https://www.lotto-brandenburg.de/home","https://www.lotto-brandenburg.de/lotto","https://www.lotto-brandenburg.de/lotto/systemschein","https://www.lotto-brandenburg.de/lotto/zahlen-quoten","https://www.lotto-brandenburg.de/lotto/gewinncheck","https://www.lotto-brandenburg.de/lotto/gewinnchancen","https://www.lotto-brandenburg.de/lotto/preis","https://www.lotto-brandenburg.de/lotto/spielinformationen-normalspiel","https://www.lotto-brandenburg.de/lotto/statistik","https://www.lotto-brandenburg.de/lotto/","https://www.lotto-brandenburg.de/eurojackpot","https://www.lotto-brandenburg.de/eurojackpot/zahlen-quoten","https://www.lotto-brandenburg.de/eurojackpot/gewinncheck","https://www.lotto-brandenburg.de/eurojackpot/gewinnchancen","https://www.lotto-brandenburg.de/eurojackpot/preise","https://www.lotto-brandenburg.de/eurojackpot/spielinformationen","https://www.lotto-brandenburg.de/eurojackpot/statistik","https://www.lotto-brandenburg.de/eurojackpot/spielinformationen-eurojackpot-system","https://www.lotto-brandenburg.de/eurojackpot/","https://www.lotto-brandenburg.de/gluecksspirale","https://www.lotto-brandenburg.de/gluecksspirale/jahreslos"]));
});
