// Agent 1: Testmanagement. Erkundet die Website und schlägt Risiken und Testplan vor.
import { baseRisks, buildPlan } from './plan.mjs';
import { aiRisks, risksPrompt } from '../../ai.mjs';

export async function run(ctx) {
  const { project } = ctx;
  const result = await ctx.explore();
  const first = result.pages[0];
  if (first?.blockedByBotProtection) throw new Error(`Die Website blockiert automatisierte Zugriffe (Status ${first.status}). Das Cockpit umgeht solche Sperren nicht. Frage den Betreiber nach einem Zugang für Tests.`);
  await ctx.step('Produktrisiken bewerten');
  const risks = baseRisks(result.pages);
  const extra = await ctx.suggest?.('Risiken', (ai) => aiRisks({ project, pages: result.pages, existing: risks, ...ai }));
  if (extra) risks.push(...extra.risks);
  await ctx.step('Testplan entwerfen');
  return { exploration: result, risks, plan: buildPlan(project, result, risks) };
}

/** Für Vorschau und Probelauf: gleiche Eingaben wie im echten Ablauf, ohne etwas zu übernehmen. */
const input = (project) => ({ project, pages: project.exploration.pages, existing: baseRisks(project.exploration.pages) });
export const preview = (project, config) => risksPrompt({ ...input(project), config });
export async function trial(project, ai) {
  const r = await aiRisks({ ...input(project), ...ai });
  return { usage: r.usage, items: r.risks.map((x) => ({ title: x.title, detail: `${x.likelihood} × ${x.impact} · ${x.why}` })), rejected: [] };
}
