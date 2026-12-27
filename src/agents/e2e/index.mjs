// Agent 3: E2E-Tests. Führt freigegebene Testfälle aus. Jeder Schritt fragt vorher die Kontrollstelle (src/run.mjs).
export async function run(ctx) {
  await ctx.step('Testlauf vorbereiten', ctx.runId);
  await ctx.runTests();
}
