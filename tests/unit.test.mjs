import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { parseTargetUrl, isAllowedUrl, classifyCase, mayRun, decideStep, fingerprint, hasSideEffectName } from '../src/rules.mjs';
import { Audit } from '../src/audit.mjs';
import { Control, StoppedError } from '../src/control.mjs';
import { generateSpec, proposeRepair, applyRepair } from '../src/agents/e2e/spec.mjs';
import { validateAiCases } from '../src/ai.mjs';

test('Adressen: gültige werden ergänzt, gefährliche abgelehnt', () => {
  assert.equal(parseTargetUrl('beispiel.de').href, 'https://beispiel.de/');
  assert.equal(parseTargetUrl('localhost:3000/a').href, 'http://localhost:3000/a');
  assert.equal(parseTargetUrl('https://a.de/x#teil').href, 'https://a.de/x');
  for (const bad of ['', 'file:///etc/passwd', 'javascript:alert(1)', 'ftp://a.de', 'https://u:p@a.de', 'nurwort']) assert.throws(() => parseTargetUrl(bad), undefined, bad);
});

test('Domainregel: www gehört dazu, Subdomain und ähnliche Namen nicht', () => {
  const h = ['www.shop.de'];
  const table = [['https://shop.de/a', true], ['https://www.shop.de', true], ['https://SHOP.de', true], ['https://login.shop.de', false], ['https://shop.de.evil.com', false], ['https://evilshop.de', false], ['https://shop.de@evil.com', false], ['https://shop.de:8443', false], ['file:///a', false], ['about:blank', true]];
  for (const [url, want] of table) assert.equal(isAllowedUrl(url, h), want, url);
});

const T = (desc) => ({ css: '#x', desc });
const base = (steps) => ({ id: 'TC-001', path: '/', title: 't', condition: 'c', technique: 'x', steps: [{ type: 'open', path: '/' }, ...steps], expected: [{ type: 'statusOk' }], status: 'freigegeben' });
const approve = (tc, mode) => ({ ...tc, approval: { mode, fingerprint: fingerprint(tc) } });

test('Entscheidungstabelle der Freigaben', () => {
  const read = base([{ type: 'fill', target: T('Name'), value: 'a' }]);
  const click = base([{ type: 'click', target: T('Kaufen') }]);
  const search = base([{ type: 'enter', target: T('Suche'), readOnly: true }]);
  assert.equal(classifyCase(read).level, 'harmlos');
  assert.equal(classifyCase(search).level, 'harmlos');
  assert.equal(classifyCase(click).level, 'riskant');
  assert.equal(mayRun(approve(read, 'plan')).ok, true);
  assert.equal(mayRun(approve(click, 'plan')).ok, false, 'Planfreigabe reicht nicht für riskante Fälle');
  assert.equal(mayRun(approve(click, 'einzeln')).ok, true);
  assert.equal(mayRun({ ...approve(read, 'plan'), status: 'wartet' }).ok, false);
  const changed = approve(click, 'einzeln');
  changed.steps = [...changed.steps, { type: 'click', target: T('Löschen') }];
  assert.equal(mayRun(changed).ok, false, 'Änderung nach Freigabe macht sie ungültig');
});

test('Schritt zu fremder Domain ist auch mit Freigabe gesperrt', () => {
  const tc = base([]);
  tc.steps = [{ type: 'open', path: 'https://evil.com/' }];
  assert.equal(decideStep(approve(tc, 'einzeln'), 0, { baseUrl: 'https://a.de', allowedHosts: ['a.de'] }).ok, false);
});

test('Links mit Wirkung werden erkannt', () => {
  for (const s of ['/logout', 'Abmelden', '/artikel/1/delete', '/checkout']) assert.equal(hasSideEffectName(s), true, s);
  assert.equal(hasSideEffectName('/produkte'), false);
});

test('Protokoll erkennt nachträgliche Änderungen', () => {
  const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'qa-')), 'p.jsonl');
  const a = new Audit(f);
  a.log({ actor: 'x', action: 'eins' }); a.log({ actor: 'x', action: 'zwei' });
  new Audit(f).log({ actor: 'x', action: 'drei' });
  assert.deepEqual(new Audit(f).verify(), { ok: true, count: 3 });
  fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace('zwei', 'ZWEI'));
  assert.deepEqual(new Audit(f).verify(), { ok: false, line: 2 });
});

test('Stopp und Pause: nach Stopp beginnt keine Aktion', async () => {
  for (let i = 0; i < 20; i++) {
    const c = new Control();
    c.start({ onStop: [] });
    let done = 0;
    const worker = (async () => { for (;;) { await c.before(); done++; await new Promise((r) => setImmediate(r)); } })();
    for (let k = 0; k < i; k++) await new Promise((r) => setImmediate(r));
    if (i % 2) c.pause();
    // Eine bereits erlaubte Aktion darf noch beginnen, danach keine mehr.
    for (let k = 0; k < 5; k++) await Promise.resolve();
    const at = done;
    c.stop();
    await assert.rejects(worker, StoppedError);
    assert.equal(done, at);
  }
});

test('Erzeugter Code: Texte fremder Websites können nicht ausbrechen', () => {
  const evil = `"); process.exit(1); //\n\u2028*/ \`\${1}`;
  const tc = { ...base([{ type: 'fill', target: { label: evil, desc: evil }, value: evil }]), title: evil, condition: evil, control: 'harmlos' };
  const code = generateSpec(tc, { id: 'R-01', title: evil, likelihood: 1, impact: 1 }, './x.ts');
  const js = code.replace(/^import .*$/gm, '');
  const calls = [];
  const fakeTest = Object.assign((title, fn) => calls.push([title, fn]), { use() {}, describe: { configure() {} } });
  new Function('test', 'expect', js)(fakeTest, () => {});
  assert.equal(calls[0][0], `TC-001 ${evil}`);
});

test('Reparatur ändert nur den Locator, nie das erwartete Ergebnis', () => {
  const old = { role: 'button', name: 'Anmelden', desc: 'Anmelden' };
  const neu = { role: 'button', name: 'Einloggen', desc: 'Einloggen' };
  const tc = approve(base([{ type: 'click', target: old }]), 'einzeln');
  const expected = JSON.stringify(tc.expected);
  const el = (target, x = {}) => ({ kind: 'button', type: 'submit', form: 0, name: '', id: '', target, ...x });
  const r = proposeRepair(tc, 1, el(old), [el(neu), el({ role: 'button', name: 'Menü', desc: 'Menü' }, { type: 'button', form: -1 })]);
  assert.deepEqual(r.to, neu);
  assert.equal(r.ambiguous, false);
  applyRepair(tc, r);
  assert.deepEqual(tc.steps[1].target, neu);
  assert.equal(JSON.stringify(tc.expected), expected);
  assert.equal(mayRun(tc).ok, true);
  assert.equal(proposeRepair(tc, 1, el(neu), []), null, 'ohne Kandidaten kein Vorschlag');
});

test('KI-Testfälle mit erfundenen Elementen oder fremden Seiten werden verworfen', () => {
  const ctx = { baseUrl: 'https://a.de/', allowedHosts: ['a.de'], risks: [{ id: 'R-01', key: 'login', included: true }], pages: [{ path: '/', elements: [{ ref: 'S1e1', target: T('Senden') }] }] };
  const c = (x) => ({ riskId: 'R-01', title: 't', condition: 'c', technique: 'Grenzwertanalyse', path: '/', steps: [{ action: 'click', ref: 'S1e1', value: '' }], expected: [{ check: 'statusOk', ref: '', value: '' }], ...x });
  const { ok, rejected } = validateAiCases([c({}), c({ steps: [{ action: 'click', ref: 'S9e9', value: '' }] }), c({ path: 'https://evil.com/' }), c({ expected: [] }), c({ riskId: 'R-99' })], ctx);
  assert.equal(ok.length, 1);
  assert.equal(rejected.length, 4);
  assert.equal(classifyCase(ok[0]).level, 'riskant', 'Einstufung kommt von der Regel, nicht von der KI');
});
