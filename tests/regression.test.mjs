// Regressionstests zu gefundenen Fehlern. Eigene kleine Website mit den Sonderfällen, die die Übungsseite nicht hat.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import express from 'express';
import { api, ok, idle, create, get } from './harness.mjs';

const { baseCases, finalizeCases } = await import('../src/agents/design/cases.mjs');
const { validateAiCases } = await import('../src/ai.mjs');
const { summarize, TestRun } = await import('../src/run.mjs');
const { headline } = await import('../src/report.mjs');
const PASS = 'ab"c &d1';
const hits = { intern: 0 };
let site, url, hang, broken = true;

before(async () => {
  const app = express();
  const page = (body) => `<!doctype html><html lang="de"><title>Laden</title><h1>Laden</h1>${body}</html>`;
  app.get('/robots.txt', (_q, r) => r.type('text').send('User-agent: *\nDisallow: /intern'));
  app.get('/', (_q, r) => r.send(page('<a href="/login">Anmelden</a> <a href="/intern">Intern</a><form method="post" action="/suche"><label>Suche <input type="search" name="q"></label></form>')));
  app.get('/intern', (_q, r) => { hits.intern++; r.send(page('intern')); });
  // Formular ohne method="post": Das Passwort landet in der Adresse. Danach ein Serverfehler.
  app.get('/login', (q, r) => (q.query.pass ? r.status(broken ? 500 : 200).send(page(broken ? 'Serverfehler' : 'Willkommen')) : r.send(page('<form><label>Name <input name="user"></label><label>Passwort <input type="password" name="pass"></label><button>Anmelden</button></form>'))));
  site = await new Promise((r) => { const s = app.listen(0, '127.0.0.1', () => r(s)); });
  url = `http://127.0.0.1:${site.address().port}/`;
  hang = http.createServer(() => {}); // KI-Dienst, der nie antwortet
  await new Promise((r) => hang.listen(0, '127.0.0.1', r));
});
after(() => { for (const s of [site, hang]) { s.closeAllConnections(); s.close(); } });

const el = (x) => ({ kind: 'field', tag: 'input', type: 'text', label: '', text: '', placeholder: '', id: '', name: '', form: 0, min: '', max: '', step: '', disabled: false, readOnly: false, required: false, nativeRequired: false, ref: 'S1e1', target: { css: '#x', desc: 'X' }, ...x });
const pageOf = (elements, method = 'get') => ({ id: 'S1', path: '/', errors: [], safeLinks: [], forms: [{ method }], elements });

test('Suche per POST gilt nicht als harmlos', () => {
  const risks = [{ id: 'R-01', key: 'suche', likelihood: 1, impact: 2, included: true }];
  const level = (m) => finalizeCases(baseCases([pageOf([el({ type: 'search' })], m)], {}), risks)[0].control;
  assert.deepEqual([level('get'), level('post')], ['harmlos', 'riskant']);
});

test('Felder, die sich nicht leeren lassen, bekommen keinen Pflichtfeld-Test', () => {
  const titles = baseCases([pageOf([el({ type: 'file', required: true, nativeRequired: true })])], {}).map((c) => c.title);
  assert.ok(!titles.some((t) => t.startsWith('Pflichtfeld')));
});

test('KI-Testfälle mit unpassender Aktion werden verworfen', () => {
  const pages = [pageOf([el({}), el({ ref: 'b', kind: 'button', type: 'submit' }), el({ ref: 's', tag: 'select', type: 'select' }), el({ ref: 'd', disabled: true })])];
  const one = (action, ref) => ({ riskId: 'R-01', title: `${action} ${ref}`, condition: '', technique: '', path: '/', steps: [{ action, ref, value: 'x' }], expected: [{ check: 'statusOk', ref: '', value: '' }] });
  const { ok: good } = validateAiCases([one('fill', 'S1e1'), one('fill', 'b'), one('fill', 's'), one('fill', 'd'), one('enter', 'b'), one('click', 'b')], { pages, risks: [{ id: 'R-01', key: 'k', included: true }], baseUrl: 'http://x.de/', allowedHosts: ['x.de'] });
  assert.deepEqual(good.map((c) => c.title), ['fill S1e1', 'click b']);
});

test('Überschrift und Endekriterien passen zu den Ergebnissen', () => {
  const p = { risks: [{ id: 'R-01', title: 'a', likelihood: 1, impact: 2, included: true }], cases: [{ id: 'TC-001', riskId: 'R-01', status: 'freigegeben', last: { status: 'fehlgeschlagen' } }], findings: [{ caseId: 'TC-001', status: 'geschlossen', cause: 'Duplikat' }], runs: [] };
  assert.doesNotMatch(headline(summarize(p), p), /wie erwartet/);
  assert.ok(summarize(p).exit.every((e) => e.met), 'ohne hohe Risiken ist kein Kriterium zu hohen Risiken offen');
  assert.ok(summarize({ ...p, cases: [], findings: [] }).exit.every((e) => !e.met), 'ohne Testfälle ist nichts erfüllt');
});

test('Passwort wird in jeder Schreibweise entfernt, Berichtsdaten bleiben lesbar', () => {
  const run = (password) => new TestRun({ project: { id: 'x' }, run: { id: 'L-001' }, cases: [], secrets: { password } });
  for (const t of [PASS, encodeURIComponent(PASS), String(new URLSearchParams({ p: PASS })).slice(2), JSON.stringify(PASS).slice(1, -1), 'ab&quot;c &amp;d1']) assert.equal(run(PASS).redact(`x ${t} y`), 'x ••• y', t);
  const clean = JSON.parse(run('test').redactJson(JSON.stringify({ testCaseId: 'test1', name: 'mein test', status: 'passed' })));
  assert.deepEqual(clean, { testCaseId: 'test1', name: 'mein •••', status: 'passed' });
});

test('Testzugang: halbe Angaben werden abgelehnt statt still gelöscht', async () => {
  assert.equal((await api('POST', '/projects', { url, permission: true, username: 'nur-name' })).code, 400);
  const id = await create({ url, maxPages: 1, username: 'u', password: 'geheim' });
  await idle();
  assert.equal((await api('POST', `/projects/${id}/secrets`, { username: 'u' })).code, 400);
  assert.equal((await get(id)).hasSecrets, true);
  await ok('POST', `/projects/${id}/secrets`, {});
  assert.equal((await get(id)).hasSecrets, false);
});

test('Stopp beim Testentwurf nimmt die Planfreigabe zurück', async () => {
  const id = await create({ url, maxPages: 1 });
  await idle();
  const old = { ...process.env };
  Object.assign(process.env, { ANTHROPIC_BASE_URL: `http://127.0.0.1:${hang.address().port}`, ANTHROPIC_API_KEY: 'test' });
  try {
    await ok('PATCH', `/projects/${id}/agents/design`, { useAi: true });
    await ok('POST', `/projects/${id}/plan/approve`);
    await new Promise((r) => setTimeout(r, 500));
    await ok('POST', '/control/stop');
    await idle();
  } finally { for (const k of ['ANTHROPIC_BASE_URL', 'ANTHROPIC_API_KEY']) if (old[k] === undefined) delete process.env[k]; else process.env[k] = old[k]; }
  const p = await get(id);
  assert.equal(p.phase, 'plan');
  assert.equal(p.plan.approvedAt, null);
});

test('Lauf: Serverfehler nach Anmeldung, Passwort in der Adresse, robots.txt, Bild nach Nachtest, Abbruch', { timeout: 200000 }, async () => {
  hits.intern = 0;
  const id = await create({ url, maxPages: 3, username: 'u', password: PASS });
  await idle();
  await ok('POST', `/projects/${id}/plan/approve`);
  await idle();
  let p = await get(id);
  const links = p.cases.find((c) => c.title.startsWith('Interne Links'));
  const login = p.cases.find((c) => c.title === 'Anmeldung mit gültigen Testdaten gelingt');
  await ok('POST', `/projects/${id}/cases/decide`, { ids: [login.id], decision: 'freigeben' });
  await ok('POST', `/projects/${id}/run`, { ids: [login.id, links.id] });
  await idle();
  p = await get(id);
  const result = p.runs[0].results;
  const checks = {
    'Serverfehler ist keine gelungene Anmeldung': () => assert.equal(result[login.id].status, 'fehlgeschlagen'),
    'robots.txt gilt auch für den Linktest': () => assert.equal(hits.intern, 0),
    'Passwort steht in keiner Datei': () => {
      const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
      const forms = [PASS, encodeURIComponent(PASS), String(new URLSearchParams({ p: PASS })).slice(2), JSON.stringify(PASS).slice(1, -1)];
      const leaks = walk(path.join(process.env.QA_DATA_DIR, id)).filter((f) => { const t = fs.readFileSync(f, 'utf8'); return forms.some((x) => t.includes(x)); }).map((f) => path.basename(f));
      assert.deepEqual(leaks, []);
    },
  };
  const bad = [];
  for (const [name, fn] of Object.entries(checks)) try { fn(); } catch (e) { bad.push(`${name}: ${e.message.split('\n').slice(0, 6).join(' ')}`); }
  assert.deepEqual(bad, []);

  broken = false;
  await ok('POST', `/projects/${id}/run`, { ids: [login.id] });
  await idle();
  p = await get(id);
  const f = p.findings.find((x) => x.caseId === login.id);
  assert.equal(f.retestPassed, true);
  assert.equal((await fetch(`http://localhost:${process.env.QA_TEST_PORT}/files/${id}/laeufe/${f.evidenceRun}/bilder/${f.image}`)).status, 200, 'Fehlerbild bleibt nach bestandenem Nachtest sichtbar');

  // Der Testprozess startet gar nicht: Das muss gemeldet werden.
  const old = process.env.NODE_OPTIONS;
  process.env.NODE_OPTIONS = '--gibt-es-nicht';
  try { await ok('POST', `/projects/${id}/run`, { ids: [links.id] }); await idle(); } finally { if (old === undefined) delete process.env.NODE_OPTIONS; else process.env.NODE_OPTIONS = old; }
  p = await get(id);
  assert.equal(p.runs.at(-1).status, 'abgebrochen');
  assert.match(p.notice.text, /nicht gestartet/);
});

test('Bericht: Stand, ältere Ergebnisse, laufende und gestoppte Läufe, ungeprüfte Risiken', async () => {
  const { stakeholderReport } = await import('../src/report.mjs');
  const res = (o) => Object.fromEntries(Object.entries(o).map(([k, status]) => [k, { status }]));
  const run = (nr, status, results, day) => ({ id: `L-00${nr}`, kind: 'Test', status, startedAt: `2026-01-0${day}T10:00:00Z`, finishedAt: status === 'laeuft' ? undefined : `2026-01-0${day}T10:05:00Z`, caseIds: Object.keys(results), results: res(results) });
  const tc = (id, riskId, runId, status) => ({ id, title: id, riskId, status: 'freigegeben', last: runId && { runId, status, at: '2026-01-01T10:00:00Z' } });
  const p = {
    id: 'x', name: 'x.de', baseUrl: 'http://x.de/', plan: { notInScope: [] }, findings: [],
    risks: ['R-01', 'R-02'].map((id) => ({ id, title: `Risiko ${id}`, likelihood: 2, impact: 3, included: true })),
    cases: [tc('TC-001', 'R-01', 'L-002', 'bestanden'), tc('TC-002', 'R-01', 'L-001', 'bestanden')],
    runs: [run(1, 'fertig', { 'TC-001': 'fehlgeschlagen', 'TC-002': 'bestanden' }, 1), run(2, 'gestoppt', { 'TC-001': 'bestanden', 'TC-002': 'abgebrochen' }, 2), run(3, 'gestoppt', { 'TC-001': 'nicht ausgeführt' }, 3), run(4, 'laeuft', {}, 4)],
  };
  const s = summarize(p);
  assert.deepEqual([s.asOf.runId, s.older, s.running, s.incomplete.runId], ['L-002', 1, 'L-004', 'L-003']);
  assert.deepEqual(s.untested.map((c) => c.riskId), ['R-02']);
  assert.equal(s.exit.at(-1).met, false, 'hohes Risiko ohne Testfall');
  assert.match(headline(s, p), /ein Risiko ist nicht geprüft/);
  const html = stakeholderReport(p, { live: true });
  assert.match(html, /Lauf L-002<\/p>/);
  assert.match(html, /R-02[^<]*<\/td><td>hoch<\/td><td class="wide"><strong>Nicht geprüft/);
  assert.match(html, /http-equiv="refresh"/);
  assert.doesNotMatch(stakeholderReport(p), /http-equiv="refresh"/, 'Datei zum Verschicken lädt nicht neu');
});

test('KI-Testfall „verschwunden“ verlangt auch eine Antwort ohne Fehlercode', () => {
  const pages = [pageOf([el({})])];
  const { ok: good } = validateAiCases([{ riskId: 'R-01', title: 't', condition: '', technique: '', path: '/', steps: [], expected: [{ check: 'gone', ref: 'S1e1', value: '' }] }], { pages, risks: [{ id: 'R-01', key: 'k', included: true }], baseUrl: 'http://x.de/', allowedHosts: ['x.de'] });
  assert.deepEqual(good[0].expected.map((x) => x.type), ['statusOk', 'gone']);
});

test('Zuordnung: gelungene und abgewiesene Anmeldung sind zwei Risiken, auch wenn die KI es anders angibt', async () => {
  const { splitLoginRisk } = await import('../src/agents/design/risk.mjs');
  const { ruleTask } = await import('../src/agents/design/task.mjs');
  const { baseRisks, buildPlan } = await import('../src/agents/management/plan.mjs');
  const t = (css) => ({ css, desc: css });
  const login = { ...pageOf([el({ ref: 'u', target: t('#u') }), el({ ref: 'p', type: 'password', target: t('#p') }), el({ ref: 'b', kind: 'button', type: 'submit', target: t('#b') })]), linkCount: 0 };
  const risks = baseRisks([login]);
  buildPlan({ maxPages: 1 }, { pages: [login], skipped: {} }, risks);
  const id = (key) => risks.find((r) => r.key === key).id;
  const raw = (check, riskId) => ({ riskId, title: check, condition: '', technique: '', path: '/', steps: [{ action: 'click', ref: 'b', value: '' }], expected: [{ check, ref: 'u', value: '' }] });
  const { ok: good } = validateAiCases([raw('gone', id('login')), raw('rejected', id('login-ok')), raw('gone', id('mobil'))], { pages: [login], risks, baseUrl: 'http://x.de/', allowedHosts: ['x.de'] });
  assert.deepEqual(good.map((c) => c.riskId), [id('login-ok'), id('login'), id('login-ok')]);

  // Projekt von früher: Das gemeinsame Risiko wird geteilt, IDs und Freigaben bleiben.
  const old = { exploration: { pages: [login] }, risks: [{ id: 'R-01', key: 'login', title: 'alt', likelihood: 2, impact: 3, included: true }, { id: 'R-02', key: 'mobil' }], cases: good.map((c, i) => ({ ...c, id: `TC-${i}`, riskId: 'R-01', approval: 'x' })) };
  assert.deepEqual(splitLoginRisk(old), { id: 'R-03', moved: ['TC-0', 'TC-2'] });
  assert.deepEqual(old.cases.map((c) => [c.riskId, c.approval]), [['R-03', 'x'], ['R-01', 'x'], ['R-03', 'x']]);
  assert.equal(splitLoginRisk(old), null, 'nur einmal');

  const project = { risks, cases: [], exploration: { pages: [login] } };
  const keys = (text, hasLoginData) => [...new Set(ruleTask({ text, project, hasLoginData, max: 20 }).cases.map((c) => risks.find((r) => r.id === c.riskId).key))].sort();
  assert.deepEqual(keys('Erstelle positive Testfälle mit gültigen Login Daten', true), ['login-ok']);
  assert.deepEqual(keys('Erstelle positive Testfälle mit gültigen Login Daten', false), []);
  assert.deepEqual(keys('Anmeldung mit ungültigen Daten', true), ['login']);
  assert.deepEqual(keys('Prüfe die Anmeldung', true), ['login', 'login-ok']);
});
