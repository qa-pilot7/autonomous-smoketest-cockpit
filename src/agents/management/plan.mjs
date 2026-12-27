// Agent 1: Testmanagement. Leitet aus der Erkundung Produktrisiken und einen Testplan ab.
import { riskLevel } from '../../rules.mjs';
import { LOGIN_RISKS } from '../design/risk.mjs';
import { findLogin, findSearch, fieldForms } from '../analysis.mjs';

/** Regelbasierte Risiken. Eintrittswahrscheinlichkeit und Auswirkung jeweils 1 bis 3. */
export function baseRisks(pages) {
  const risks = [];
  const add = (key, title, likelihood, impact, why) => risks.push({ key, title, likelihood, impact, why, source: 'Regeln', included: true });
  const login = findLogin(pages);
  if (login) for (const [key, title] of Object.entries(LOGIN_RISKS)) add(key, title, 2, 3, `Anmeldeformular auf ${login.page.path} gefunden.`);
  add('erreichbar', 'Wichtige Seiten sind nicht erreichbar oder leer', 1, 3, `Erkundete Seiten: ${pages.length}.`);
  const jsPages = pages.filter((p) => p.errors.length);
  add('skriptfehler', 'Skriptfehler machen Funktionen unbrauchbar', jsPages.length ? 3 : 1, 2, jsPages.length ? `Bei der Erkundung aufgetreten auf: ${jsPages.map((p) => p.path).join(', ')}.` : 'Bei der Erkundung nicht aufgetreten.');
  add('barrierefrei', 'Menschen mit Einschränkungen können die Website nicht bedienen', 2, 3, 'Auf Websites häufig und teils gesetzlich geregelt.');
  const forms = fieldForms(pages);
  if (forms.length) add('eingaben', 'Formulare nehmen ungültige Eingaben an', 2, 2, `Gefundene Formulare mit Eingabefeldern: ${forms.length}.`);
  if (findSearch(pages)) add('suche', 'Die Suche funktioniert nicht', 1, 2, 'Suchfeld gefunden.');
  add('links', 'Interne Links führen ins Leere', 2, 2, `${pages.reduce((n, p) => n + p.linkCount, 0)} Links auf den erkundeten Seiten.`);
  add('mobil', 'Die Website ist auf dem Smartphone schlecht bedienbar', 2, 2, 'Ein großer Teil der Zugriffe kommt vom Smartphone.');
  return risks;
}

export function buildPlan(project, exploration, risks) {
  const { pages, skipped } = exploration;
  risks.sort((a, b) => riskLevel(b) - riskLevel(a));
  risks.forEach((r, i) => { r.id = `R-${String(i + 1).padStart(2, '0')}`; });
  const notInScope = [
    'Bereiche hinter einer Anmeldung, ausgenommen die Anmeldung selbst',
    'Last-, Performance- und Sicherheitstests',
    'Andere Browser als Chromium, echte Mobilgeräte',
  ];
  if (skipped.limit) notInScope.push(`Weitere gefundene Seiten oberhalb der Grenze von ${project.maxPages}: ${skipped.limit}`);
  if (skipped.robots) notInScope.push(`Seiten, die robots.txt für automatische Besucher sperrt: ${skipped.robots}`);
  if (skipped.sideEffect) notInScope.push(`Links, die beim Aufruf etwas verändern könnten, zum Beispiel Abmelden oder Löschen: ${skipped.sideEffect}`);
  return {
    basis: project.requirements?.trim() || 'Keine Anforderungen angegeben. Grundlage ist das beobachtete Verhalten der Website, erwartete Ergebnisse sind deshalb allgemeine Qualitätsregeln.',
    scope: pages.map((p) => p.path),
    notInScope,
    approach: 'Risikobasierter Systemtest von außen (Black Box). Tests zu hohen Risiken laufen zuerst.',
    entry: ['Die Website ist erreichbar und blockiert automatisierte Zugriffe nicht.', 'Der Testplan ist freigegeben.'],
    exit: ['Alle freigegebenen Testfälle zu hohen Risiken sind ausgeführt.', 'Zu hohen Risiken ist keine Abweichung offen oder nicht eingeordnet.'],
  };
}
