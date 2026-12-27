// Agent 2: Testfallerstellung. Schlägt Testfälle vor, die Einstufung trifft danach die Kontrollstelle.
import { baseCases, describeStep } from './cases.mjs';
import { ruleTask, withoutKnown } from './task.mjs';
import { aiCases, aiTask, casesPrompt } from '../../ai.mjs';

export async function run(ctx) {
  const { project } = ctx;
  const pages = project.exploration.pages;
  await ctx.step('Testbedingungen und Testfälle ableiten');
  const cases = baseCases(pages, { hasLoginData: ctx.hasLoginData });
  const extra = await ctx.suggest?.('Testfälle', (ai) => aiCases({ project, pages, risks: project.risks, existing: cases, ...ai }));
  if (extra) {
    cases.push(...extra.ok);
    for (const x of extra.rejected) ctx.reject(`${x.title}: ${x.reason}`);
  }
  await ctx.step('Testfälle nach Risiko ordnen und einstufen');
  return { cases };
}

/** Auftrag des Nutzers: neue Testfälle mit Empfehlung. Liefert nur Vorschläge. */
export async function task(ctx, text) {
  const { project } = ctx;
  await ctx.step('Auftrag bearbeiten', text);
  let note = null;
  const r = await ctx.suggest?.('Testfälle', (ai) => aiTask({ project, text, ...ai }), (reason) => { note = `Die KI war nicht nutzbar: ${reason} Die Vorschläge stammen aus festen Regeln.`; });
  if (r) {
    for (const x of r.rejected) ctx.reject(`${x.title}: ${x.reason}`);
    const cases = withoutKnown(r.ok, project.cases);
    const known = r.ok.length - cases.length;
    return { source: 'KI', note, cases, rejected: r.rejected, recommendation: r.recommendation, openPoints: [...r.openPoints, ...(known ? [`${known === 1 ? 'Ein Vorschlag war' : `${known} Vorschläge waren`} schon als Testfall vorhanden.`] : [])] };
  }
  return { source: 'Regeln', note, rejected: [], ...ruleTask({ text, project, hasLoginData: ctx.hasLoginData, max: ctx.config.limits.maxCases }) };
}

const input = (project) => ({ project, pages: project.exploration.pages, risks: project.risks, existing: baseCases(project.exploration.pages, { hasLoginData: false }) });
export const preview = (project, config) => casesPrompt({ ...input(project), config });
export async function trial(project, ai) {
  const r = await aiCases({ ...input(project), ...ai });
  return { usage: r.usage, rejected: r.rejected, items: r.ok.map((c) => ({ title: c.title, detail: `${c.technique} · ${[...c.steps, ...c.expected].map(describeStep).join(' → ')}` })) };
}
