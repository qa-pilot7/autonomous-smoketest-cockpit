// Aufträge: Testfälle per Texteingabe, mit Empfehlung, ohne und mit KI.
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { api, ok, idle, create, get, PW } from './harness.mjs';

let reply, seen;
const ai = http.createServer((q, r) => { let b = ''; q.on('data', (d) => { b += d; }); q.on('end', () => { seen = JSON.parse(b); const [code, data] = reply; r.writeHead(code, { 'content-type': 'application/json' }); r.end(JSON.stringify(data)); }); });
await new Promise((r) => ai.listen(0, '127.0.0.1', r));
after(() => { ai.closeAllConnections(); ai.close(); });
const message = (o) => [200, { id: 'm', type: 'message', role: 'assistant', model: 'm', stop_reason: 'end_turn', stop_sequence: null, content: [{ type: 'text', text: JSON.stringify(o) }], usage: { input_tokens: 10, output_tokens: 5 } }];
const order = async (id, text, useAi = false) => { await ok('POST', `/projects/${id}/tasks`, { text, useAi }); await idle(); return (await get(id)).tasks.at(-1); };

test('Auftrag ohne KI: Vorschläge, Empfehlung, Übernahme und Lauf', { timeout: 120000 }, async () => {
  const id = await create({ maxPages: 5 });
  await idle();
  assert.equal((await api('POST', `/projects/${id}/tasks`, { text: 'Prüfe das Tablet' })).code, 400, 'erst nach Planfreigabe');
  await ok('POST', `/projects/${id}/plan/approve`);
  await idle();
  const before = (await get(id)).cases;
  for (const text of ['', 'abc', 'x'.repeat(2001)]) assert.equal((await api('POST', `/projects/${id}/tasks`, { text })).code, 400);

  const t = await order(id, 'Bitte die Darstellung auf dem Tablet von /kontakt prüfen.');
  assert.ok(t.proposals.length && t.proposals.every((v) => v.case.path === '/kontakt'), 'nur die genannte Seite');
  assert.ok(t.recommendation && t.proposals.some((v) => v.recommended && v.reason));
  assert.deepEqual((await get(id)).cases, before, 'nichts ohne Entscheidung übernommen');
  const tablet = t.proposals.find((v) => /Tablet/.test(v.case.title));
  await ok('POST', `/projects/${id}/tasks/${t.id}/decide`, { ids: [tablet.id], decision: 'uebernehmen' });
  assert.equal((await api('POST', `/projects/${id}/tasks/${t.id}/decide`, { ids: [tablet.id], decision: 'uebernehmen' })).code, 400, 'nur einmal');
  let p = await get(id);
  assert.deepEqual(p.cases.slice(0, -1), before);
  const tc = p.cases.at(-1);
  assert.equal(tc.id, `TC-${String(before.length + 1).padStart(3, '0')}`);
  assert.equal(tc.status, 'freigegeben');
  await ok('POST', `/projects/${id}/run`, { ids: [tc.id] });
  await idle();
  assert.equal((await get(id)).runs[0].results[tc.id].status, 'bestanden');
  assert.ok(!(await order(id, 'Tablet /kontakt')).proposals.some((v) => v.case.title === tablet.case.title), 'Vorhandenes nicht doppelt');

  // Testzugang erst später eingetragen: gültige Anmeldung kommt nach, bleibt aber riskant.
  assert.match((await order(id, 'Prüfe die Anmeldung')).openPoints.join(), /Testzugang/);
  await ok('POST', `/projects/${id}/secrets`, { username: 'demo@example.com', password: PW });
  const login = await order(id, 'Prüfe die Anmeldung');
  const valid = login.proposals.find((v) => v.case.title === 'Anmeldung mit gültigen Testdaten gelingt');
  assert.equal(valid.control, 'riskant');
  assert.equal((await ok('POST', `/projects/${id}/tasks/${login.id}/decide`, { ids: [valid.id], decision: 'uebernehmen' })).waiting, 1);
  p = await get(id);
  assert.equal(p.cases.at(-1).status, 'wartet', 'riskant braucht weiter die Einzelfreigabe');

  const none = await order(id, 'Rechne die Steuer nach');
  assert.equal(none.proposals.length, 0);
  assert.match(none.openPoints[0], /nur diese Themen/);
});

test('Auftrag mit KI: geprüfte Vorschläge, bei Ausfall feste Regeln', async () => {
  const id = await create({ maxPages: 1 });
  await idle();
  await ok('POST', `/projects/${id}/plan/approve`);
  await idle();
  process.env.ANTHROPIC_BASE_URL = `http://127.0.0.1:${ai.address().port}`;
  process.env.ANTHROPIC_API_KEY = 'test';
  const c = { riskId: 'R-01', title: 'Begrüßung ist sichtbar', condition: 'Startseite', technique: 'Checklistenbasiertes Testen', path: '/', steps: [], expected: [{ check: 'text', ref: '', value: 'Willkommen' }], recommended: true, reason: 'Kern des Auftrags.' };
  reply = message({ recommendation: 'Beginne mit der Begrüßung.', openPoints: ['Preise fehlen.'], cases: [c, { ...c, title: 'Erfunden', path: '/gibt-es-nicht' }] });
  const t = await order(id, 'Ist die Begrüßung da?', true);
  assert.deepEqual([t.source, t.recommendation, t.openPoints[0], t.proposals.length, t.rejected.length], ['KI', 'Beginne mit der Begrüßung.', 'Preise fehlen.', 1, 1]);
  assert.match(seen.messages[0].content, /<auftrag>Ist die Begrüßung da\?<\/auftrag>/);
  assert.equal((await get(id)).ai.by.design.calls, 1);
  reply = [401, { type: 'error', error: { type: 'authentication_error', message: 'x' } }];
  const f = await order(id, 'Prüfe das Tablet', true);
  assert.equal(f.source, 'Regeln');
  assert.match(f.note, /Schlüssel/);
  assert.ok(f.proposals.length);
});
