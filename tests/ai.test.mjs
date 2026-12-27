// KI-Anbindung gegen einen nachgebauten Dienst. Prüft Anfrageformat, Auswertung und Fehlerfälle ohne Kosten.
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';

let reply, seen;
const server = http.createServer((q, r) => { let b = ''; q.on('data', (d) => { b += d; }); q.on('end', () => { seen = { headers: q.headers, body: b && JSON.parse(b) }; const [code, data] = reply; r.writeHead(code, { 'content-type': 'application/json' }); r.end(JSON.stringify(data)); }); });
await new Promise((r) => server.listen(0, '127.0.0.1', r));
process.env.ANTHROPIC_BASE_URL = `http://127.0.0.1:${server.address().port}`;
process.env.ANTHROPIC_API_KEY = 'test';
after(() => { server.closeAllConnections(); server.close(); });
const { aiRisks, checkAi, explainAiError } = await import('../src/ai.mjs');
const msg = (text, stop = 'end_turn') => [200, { id: 'm', type: 'message', role: 'assistant', model: 'claude-opus-5-6', stop_reason: stop, stop_sequence: null, content: text ? [{ type: 'text', text }] : [], usage: { input_tokens: 10, output_tokens: 5 } }];
const args = { project: { requirements: 'Kunden melden sich an' }, pages: [{ id: 'S1', path: '/', title: 'T', headings: [], text: 'x', errors: [], elements: [] }], existing: [] };

test('Antwort wird übernommen und auf 1 bis 3 begrenzt', async () => {
  reply = msg(JSON.stringify({ risks: [{ title: 'Neu', likelihood: 9, impact: 0, why: 'w' }] }));
  const { risks, usage } = await aiRisks(args);
  assert.deepEqual([risks[0].likelihood, risks[0].impact, risks[0].source], [3, 1, 'KI']);
  assert.deepEqual(usage, { input: 10, output: 5 });
  assert.equal(seen.body.output_config.format.type, 'json_schema');
  assert.equal(seen.body.output_config.effort, 'medium');
});

test('Ablehnung und falscher Schlüssel werden verständlich gemeldet', async () => {
  reply = msg('', 'refusal');
  await assert.rejects(aiRisks(args), /Keine verwertbare Antwort/);
  reply = [401, { type: 'error', error: { type: 'authentication_error', message: 'x' } }];
  await assert.rejects(aiRisks(args), (e) => explainAiError(e) === 'Der API-Schlüssel wird nicht akzeptiert.');
});

test('Fehlendes Guthaben und andere Ablehnungen nennen den Grund, auch bei der Verbindungsprüfung', async () => {
  const bad = (message) => [400, { type: 'error', error: { type: 'invalid_request_error', message } }];
  reply = bad('Your credit balance is too low to access the Anthropic API.');
  await assert.rejects(aiRisks(args), (e) => /Guthaben/.test(explainAiError(e)));
  reply = bad('Etwas anderes.');
  await assert.rejects(aiRisks(args), (e) => explainAiError(e) === 'Der KI-Dienst meldet einen Fehler (400): Etwas anderes.');
  reply = [200, { id: 'claude-opus-5-6', type: 'model', display_name: 'Opus' }];
  assert.equal(await checkAi(), 'Opus');
  assert.equal(seen.body.max_tokens, 16, 'prüft mit einer echten Anfrage');
});
