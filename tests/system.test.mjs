// Systemtest: das ganze Cockpit gegen die Übungsseite mit bekannten Fehlern.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { PORT, DEMO, PW, demo, api, ok, idle, create, get } from './harness.mjs';

test('Fremde Websites können das Cockpit nicht bedienen', async () => {
  assert.equal((await fetch(`http://localhost:${PORT}/api/projects`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' })).status, 403);
  assert.equal((await fetch(`http://localhost:${PORT}/api/projects`, { headers: { origin: 'https://evil.com' } })).status, 403);
  const rebind = await new Promise((res, rej) => http.get({ host: '127.0.0.1', port: PORT, path: '/api/projects', headers: { host: 'evil.com' } }, (r) => { r.resume(); res(r.statusCode); }).on('error', rej));
  assert.equal(rebind, 403);
  assert.equal((await fetch(`http://localhost:${PORT}/gate/before`, { method: 'POST' })).status, 403);
});

test('Ohne Testerlaubnis oder mit ungültiger Adresse startet nichts', async () => {
  assert.equal((await api('POST', '/projects', { url: DEMO })).code, 400);
  assert.equal((await api('POST', '/projects', { url: 'file:///etc/passwd', permission: true })).code, 400);
  assert.equal((await api('POST', '/projects', { url: `http://localhost:${PORT}`, permission: true })).code, 400);
});

test('Weiterleitung auf andere Domain wird angehalten und erst nach Freigabe verfolgt', async () => {
  const id = await create({ url: `${DEMO}/weiter?ziel=http://127.0.0.1:${PORT + 2}/`, maxPages: 1 });
  await idle();
  let p = await get(id);
  assert.equal(p.notice.kind, 'redirect');
  assert.equal(p.plan, null);
  assert.equal((await api('POST', `/projects/${id}/explore`, { allowHost: 'evil.com' })).code, 400);
  await ok('POST', `/projects/${id}/explore`, { allowHost: p.notice.host });
  await idle();
  p = await get(id);
  assert.equal(p.phase, 'plan');
  assert.equal(new URL(p.baseUrl).host, `127.0.0.1:${PORT + 2}`);
});

test('Reiter Agenten: Aktivitäten je Agent und KI-Schalter mit Regeln', async () => {
  const id = await create({ maxPages: 1 });
  await idle();
  const a = await ok('GET', `/projects/${id}/agents`);
  assert.ok(a.management.recent.length > 0 && a.management.recent.length <= 8);
  assert.ok(a.management.recent.every((e) => e.actor === 'Testmanagement'));
  assert.equal(a.e2e.recent.length, 0);
  await ok('PATCH', `/projects/${id}/agents/design`, { useAi: false });
  assert.deepEqual((await get(id)).aiAgents, { management: false, design: false });
  assert.equal((await api('PATCH', `/projects/${id}/agents/e2e`, { useAi: true })).code, 400, 'E2E bleibt ohne KI');
  assert.equal((await api('PATCH', `/projects/${id}/agents/design`, { useAi: 'ja' })).code, 400);
  await ok('POST', `/projects/${id}/plan/approve`);
  await idle();
  assert.equal((await api('PATCH', `/projects/${id}/agents/design`, { useAi: false })).code, 400, 'nach der Planfreigabe fest');
});

test('Vollständiger Ablauf vom Risiko bis zum Bericht', { timeout: 600000 }, async () => {
  demo.locals.logoutCalls = 0;
  const id = await create({ username: 'demo@example.com', password: PW });
  await idle();
  let p = await get(id);
  assert.equal(p.phase, 'plan', JSON.stringify(p.notice));
  assert.deepEqual(p.exploration.pages.map((x) => x.path).sort(), ['/', '/anmelden', '/kontakt', '/produkte']);
  assert.equal((await api('POST', `/projects/${id}/run`, {})).code, 400, 'kein Lauf ohne Planfreigabe');

  await ok('POST', `/projects/${id}/plan/approve`);
  await idle();
  p = await get(id);
  const waiting = p.cases.filter((c) => c.status === 'wartet');
  assert.ok(waiting.length >= 6);
  assert.ok(waiting.every((c) => c.control === 'riskant'));
  assert.equal((await api('POST', `/projects/${id}/cases/decide`, { ids: waiting.map((c) => c.id), decision: 'freigeben' })).code, 400, 'keine Sammelfreigabe für riskante Fälle');
  for (const c of waiting) await ok('POST', `/projects/${id}/cases/decide`, { ids: [c.id], decision: 'freigeben' });

  await ok('POST', `/projects/${id}/run`, {});
  await idle(500000);
  p = await get(id);
  const run = p.runs[0];
  const by = (title) => { const c = p.cases.find((x) => x.title === title); assert.ok(c, title); return run.results[c.id]; };
  assert.equal(run.status, 'fertig');
  assert.equal(run.allure, true);

  // Genau die eingebauten Fehler werden gefunden, alles andere besteht.
  const failed = p.cases.filter((c) => run.results[c.id].status !== 'bestanden').map((c) => c.title).sort();
  assert.deepEqual(failed, ['Anmeldung ohne Passwort wird abgewiesen', 'Interne Links auf / funktionieren', 'Seite /produkte hat keine schweren Barrieren', 'Seite /produkte löst keinen Skriptfehler aus', 'Seite /produkte passt auf ein Smartphone']);
  assert.equal(by('Anmeldung mit gültigen Testdaten gelingt').status, 'bestanden');
  assert.equal(p.findings.length, failed.length);
  assert.equal(demo.locals.logoutCalls, 0, 'Abmelden-Link wurde nie aufgerufen');

  // Protokoll lückenlos, Passwort nirgends auf der Festplatte
  const audit = await ok('GET', `/projects/${id}/audit`);
  assert.equal(audit.check.ok, true);
  const done = new Set(fs.readFileSync(path.join(process.env.QA_DATA_DIR, id, 'protokoll.jsonl'), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l).ref));
  for (const c of run.caseIds) assert.ok(done.has(`${run.id}/${c}`), `${c} fehlt im Protokoll`);
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
  for (const f of walk(path.join(process.env.QA_DATA_DIR, id))) assert.equal(fs.readFileSync(f).includes(PW), false, `Passwort in ${f}`);

  const report = await (await fetch(`http://localhost:${PORT + 1}/${id}/bericht.html`)).text();
  assert.match(report, /Anmeldung ohne Passwort/);
  assert.equal((await fetch(`http://localhost:${PORT + 1}/${id}/${run.id}/allure/index.html`)).status, 200);

  // Umbenannte Schaltfläche: Vorschlag, Freigabe, Nachtest, Schließen
  await fetch(`${DEMO}/_variante/umbenannt`, { method: 'POST' });
  const good = p.cases.find((c) => c.title === 'Anmeldung mit gültigen Testdaten gelingt');
  await ok('POST', `/projects/${id}/run`, { ids: [good.id] });
  await idle();
  p = await get(id);
  const f = p.findings.find((x) => x.caseId === good.id);
  assert.match(f.repairView.to, /Einloggen/);
  assert.equal(p.cases.find((c) => c.id === good.id).last.status, 'fehlgeschlagen', 'ohne Freigabe keine Reparatur');
  await ok('POST', `/projects/${id}/findings/${f.id}/repair`, { decision: 'uebernehmen' });
  await ok('POST', `/projects/${id}/run`, { ids: [good.id] });
  await idle();
  p = await get(id);
  assert.equal(p.findings.find((x) => x.id === f.id).retestPassed, true);
  assert.equal(p.findings.find((x) => x.id === f.id).status, 'fix-pruefen', 'schließt nicht von selbst');
  await ok('PATCH', `/projects/${id}/findings/${f.id}`, { status: 'geschlossen' });
  await fetch(`${DEMO}/_variante/standard`, { method: 'POST' });
});
