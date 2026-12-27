// Agent 3: E2E-Tests. Übersetzt freigegebene Testfälle in Playwright-Code und schlägt Locator-Reparaturen vor.
// Erwartete Ergebnisse darf er nie ändern.
import { describeStep } from '../design/cases.mjs';
import { expectationHash, fingerprint } from '../../rules.mjs';

const q = (v) => JSON.stringify(v).replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
const oneLine = (s) => String(s).replace(/[\r\n\u2028\u2029]+/g, ' ');

export function locatorCode(t) {
  if (t.role) return `page.getByRole(${q(t.role)}, { name: ${q(t.name)}, exact: true })`;
  if (t.label) return `page.getByLabel(${q(t.label)}, { exact: true })`;
  if (t.placeholder) return `page.getByPlaceholder(${q(t.placeholder)}, { exact: true })`;
  return `page.locator(${q(t.css)})`;
}

function stepCode(s) {
  const l = s.target && locatorCode(s.target);
  switch (s.type) {
    case 'open': return `cockpit.open(${q(s.path)})`;
    case 'viewport': return `page.setViewportSize({ width: ${+s.width}, height: ${+s.height} })`;
    case 'fill': return `${l}.fill(${s.secret ? `cockpit.secret(${q(s.secret)})` : q(s.value)})`;
    case 'click': return `cockpit.submit(() => ${l}.click())`;
    case 'enter': return `cockpit.submit(() => ${l}.press('Enter'))`;
    case 'statusOk': return 'cockpit.expectStatusOk()';
    case 'status': return `cockpit.expectStatus(${+s.code})`;
    case 'hasContent': return 'cockpit.expectContent()';
    case 'noJsErrors': return 'cockpit.expectNoScriptErrors()';
    case 'a11y': return 'cockpit.expectAccessible()';
    case 'noSideScroll': return 'cockpit.expectNoSideScroll()';
    case 'linksOk': return `cockpit.expectLinksOk(${q(s.urls)})`;
    case 'rejected': return `cockpit.expectRejected(${l})`;
    case 'gone': return `expect(${l}).toBeHidden()`;
    case 'masked': return `expect(${l}).toHaveAttribute('type', 'password')`;
    case 'invalid': return `cockpit.expectValidity(${l}, false)`;
    case 'valid': return `cockpit.expectValidity(${l}, true)`;
    case 'visible': return `expect(${l}).toBeVisible()`;
    case 'text': return `expect(page.getByText(${q(s.value)}).first()).toBeVisible()`;
    case 'urlContains': return `expect.poll(() => page.url()).toContain(${q(s.value)})`;
    default: throw new Error(`Unbekannter Schritt: ${s.type}`);
  }
}

export function generateSpec(tc, risk, runnerImport) {
  const all = [...tc.steps, ...tc.expected];
  const usesSecret = tc.steps.some((s) => s.secret);
  const risky = tc.control === 'riskant';
  return `// Erzeugt vom E2E-Agenten aus dem freigegebenen Testfall ${tc.id}. Änderungen hier werden beim nächsten Lauf überschrieben.
// Risiko:        ${oneLine(`${risk.id} ${risk.title}`)}
// Testbedingung: ${oneLine(tc.condition)}
// Testverfahren: ${oneLine(tc.technique)}
import { test, expect } from ${q(runnerImport)};

${risky ? '// Sendet Daten: läuft genau einmal, ohne automatische Wiederholung.\ntest.describe.configure({ retries: 0 });\n' : ''}${usesSecret ? '// Nutzt Zugangsdaten: ohne Trace, damit das Passwort in keiner Datei landet.\ntest.use({ trace: \'off\' });\n' : ''}test.use({ caseInfo: { id: ${q(tc.id)}, riskId: ${q(risk.id)}, risk: ${q(risk.title)}, level: ${risk.likelihood * risk.impact}, technique: ${q(tc.technique)}, readOnly: ${!risky} } });

test(${q(`${tc.id} ${tc.title}`)}, async ({ page, cockpit }) => {
${all.map((s, i) => `${i === tc.steps.length ? '\n  // Erwartetes Ergebnis\n' : ''}  await cockpit.step(${i}, ${q(describeStep(s))}, () => ${stepCode(s)});`).join('\n')}
});
`;
}

// ---------- Reparaturvorschlag ----------
const words = (s) => new Set(String(s).toLowerCase().split(/[^a-z0-9äöüß]+/).filter(Boolean));
function similarity(a, b) {
  const x = words(a), y = words(b);
  if (!x.size || !y.size) return 0;
  return [...x].filter((w) => y.has(w)).length / Math.max(x.size, y.size);
}

/** Sucht für einen nicht gefundenen Locator das wahrscheinlichste Ersatzelement. */
export function proposeRepair(tc, failedIndex, original, current) {
  const step = tc.steps[failedIndex];
  if (!step?.target || !original) return null;
  const taken = new Set(tc.steps.filter((s, i) => i !== failedIndex && s.target).map((s) => JSON.stringify({ ...s.target, desc: 0 })));
  const scored = current
    .filter((e) => e.kind === original.kind && !taken.has(JSON.stringify({ ...e.target, desc: 0 })))
    .map((e) => {
      const reasons = [];
      let score = 0;
      if (e.type === original.type) { score += 3; reasons.push(`gleiche Art (${e.type})`); }
      if (e.form === original.form) { score += 2; reasons.push('gleiches Formular'); }
      if (e.name && e.name === original.name) { score += 4; reasons.push('gleicher technischer Name'); }
      if (e.id && e.id === original.id) { score += 4; reasons.push('gleiche ID'); }
      const sim = similarity(e.target.desc, original.target.desc);
      if (sim) { score += 3 * sim; reasons.push('ähnliche Beschriftung'); }
      return { e, score, reasons };
    })
    .sort((a, b) => b.score - a.score);
  const [best, second] = scored;
  if (!best || best.score < 5) return null;
  return {
    stepIndex: failedIndex,
    from: step.target,
    to: best.e.target,
    reasons: best.reasons,
    // Zwei gleich gute Treffer sind ein typischer Weg zu einer Falschreparatur.
    ambiguous: !!second && best.score - second.score < 2,
  };
}

/** Übernimmt eine vom Nutzer freigegebene Reparatur. Ändert nachweislich nur den Locator. */
export function applyRepair(tc, repair) {
  const before = expectationHash(tc);
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  for (const s of tc.steps) if (s.target && same(s.target, repair.from)) s.target = repair.to;
  if (expectationHash(tc) !== before) throw new Error('Reparatur würde das erwartete Ergebnis ändern und wurde abgelehnt.');
  tc.approval = { mode: 'einzeln', fingerprint: fingerprint(tc), at: new Date().toISOString(), note: 'Reparatur freigegeben' };
  tc.status = 'freigegeben';
}
