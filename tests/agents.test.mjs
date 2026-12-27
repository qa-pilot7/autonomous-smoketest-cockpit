// Registry, Einstellungen, Skills und Probelauf. Die KI ist ein nachgebauter Dienst.
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { api, ok, idle, create, get } from './harness.mjs';

const DATA = process.env.QA_DATA_DIR;
const { AgentSchema, agents, agentById } = await import('../src/agents/registry.mjs');
const { effectiveConfig, checkSettings } = await import('../src/config.mjs');
let seen, answer;
const ai = http.createServer((q, r) => { let b = ''; q.on('data', (d) => { b += d; }); q.on('end', () => { seen = JSON.parse(b); r.writeHead(200, { 'content-type': 'application/json' }); r.end(JSON.stringify({ id: 'm', type: 'message', role: 'assistant', model: seen.model, stop_reason: 'end_turn', stop_sequence: null, content: [{ type: 'text', text: JSON.stringify(answer) }], usage: { input_tokens: 10, output_tokens: 5 } })); }); });
await new Promise((r) => ai.listen(0, '127.0.0.1', r));
after(() => { ai.closeAllConnections(); ai.close(); });

test('Registry: drei geprüfte Agenten, falsche Beschreibungen werden abgelehnt', () => {
  assert.deepEqual(agents.map((a) => a.id), ['management', 'design', 'e2e']);
  const { run, preview, trial, task, ...def } = agentById('design');
  assert.ok(AgentSchema.safeParse(def).success);
  assert.ok(!AgentSchema.safeParse({ ...def, capabilities: ['alles'] }).success);
  assert.ok(!AgentSchema.safeParse({ ...def, extra: 1 }).success);
  assert.ok(!AgentSchema.safeParse({ ...def, capabilities: [] }).success, 'KI ohne Fähigkeit');
});

test('Einstellungen können Rechte nicht erweitern', () => {
  const def = agentById('design');
  assert.throws(() => checkSettings(def, { capabilities: ['tests.run'] }), /Nicht einstellbar/);
  assert.throws(() => checkSettings(def, { limits: { maxCases: 999 } }), /1 bis 20/);
  assert.throws(() => checkSettings(def, { model: 'anderes' }), /model/);
  assert.throws(() => checkSettings(agentById('e2e'), { skills: [] }), /Nicht einstellbar/);
});

test('Skills: anlegen, ändern, schützen, löschen', async () => {
  const s = { name: 'mein-skill', description: 'Mit: "Sonderzeichen"', body: 'Achte auf Umlaute.' };
  await ok('POST', '/skills', s);
  assert.equal((await api('POST', '/skills', s)).code, 400, 'Name vergeben');
  for (const name of ['../boese', 'Gross', '']) assert.equal((await api('POST', '/skills', { ...s, name })).code, 400, name);
  assert.equal((await api('PUT', '/skills/grenzwertanalyse', s)).code, 400, 'mitgeliefert');
  assert.equal((await api('DELETE', '/skills/grenzwertanalyse')).code, 400);
  const find = async () => (await ok('GET', '/skills')).find((x) => x.name === s.name);
  const old = await find();
  assert.equal(old.description, s.description);
  await ok('PUT', '/skills/mein-skill', { ...s, body: 'Neu.' });
  assert.notEqual((await find()).version, old.version);
  await ok('PUT', '/agents/design/config', { skills: ['mein-skill'] });
  assert.equal((await api('DELETE', '/skills/mein-skill')).code, 400, 'wird verwendet');
  await ok('DELETE', '/agents/design/config');
  await ok('DELETE', '/skills/mein-skill');
  assert.equal(await find(), undefined);
});

test('Defekte Einstellungsdatei: Standard gilt, nichts wird überschrieben', async () => {
  const file = path.join(DATA, 'agenten.json');
  fs.writeFileSync(file, '{kaputt');
  assert.equal((await ok('GET', '/agents')).problems.length, 1);
  assert.equal(effectiveConfig(agentById('design')).limits.maxCases, 10);
  assert.equal((await api('PUT', '/agents/design/config', {})).code, 400);
  assert.equal(fs.readFileSync(file, 'utf8'), '{kaputt');
  fs.rmSync(file);
});

test('Rangfolge, Vorschau und Probelauf', async () => {
  const id = await create({ maxPages: 1 });
  await idle();
  const cfg = async () => (await ok('GET', `/projects/${id}/agents`)).management.config;
  await ok('PUT', '/agents/management/config', { effort: 'low', limits: { maxRisks: 3 } });
  await ok('PUT', `/projects/${id}/agents/management/config`, { model: 'claude-haiku-5-5', limits: { maxRisks: 1 }, skills: ['risikobewertung'] });
  const c = await cfg();
  assert.deepEqual([c.model, c.effort, c.limits.maxRisks], ['claude-haiku-5-5', 'low', 1]);
  const pre = await ok('GET', `/projects/${id}/agents/management/preview`);
  assert.match(pre.system, /<anleitung name="risikobewertung">/);
  assert.match(pre.prompt, /höchstens 1 /);

  process.env.ANTHROPIC_BASE_URL = `http://127.0.0.1:${ai.address().port}`;
  process.env.ANTHROPIC_API_KEY = 'test';
  answer = { risks: [1, 2].map((n) => ({ title: `Risiko ${n}`, likelihood: 2, impact: 2, why: 'w' })) };
  const before = await get(id);
  await ok('POST', `/projects/${id}/agents/management/trial`);
  await idle();
  const p = await get(id);
  assert.equal(p.trials.management.items.length, 1, 'Grenze gilt auch, wenn die KI mehr liefert');
  assert.deepEqual(p.risks, before.risks, 'nichts übernommen');
  assert.deepEqual(p.ai.by.management, { calls: 1, input: 10, output: 5 });
  assert.equal(seen.system, pre.system, 'Vorschau entspricht der Anfrage');
  assert.equal(seen.output_config.effort, 'low');
  assert.equal(seen.fallbacks, undefined, 'Haiku ohne serverseitigen Ersatz');

  // Echter Ablauf mit KI: Skill-Version steht im Protokoll.
  await ok('PATCH', `/projects/${id}/agents/design`, { useAi: true });
  answer = { cases: [] };
  await ok('POST', `/projects/${id}/plan/approve`);
  await idle();
  assert.equal(seen.fallbacks, 'default');
  const { entries } = await ok('GET', `/projects/${id}/audit`);
  assert.ok(entries.some((e) => e.action === 'Einstellungen' && /grenzwertanalyse@[0-9a-f]{8}/.test(e.detail)));
  await ok('DELETE', `/projects/${id}/agents/management/config`);
  assert.equal((await cfg()).limits.maxRisks, 3);
});
