// Startet Cockpit und Übungsseite für einen Systemtest.
import { before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export const PORT = 4700 + (process.pid % 300) * 4;
process.env.QA_TEST_PORT = PORT;
// Absichtlich über einen Symlink: Testläufe müssen auch dann funktionieren.
const real = fs.mkdtempSync(path.join(os.tmpdir(), 'qa-cockpit-'));
fs.mkdirSync(path.join(real, 'daten'));
fs.symlinkSync(path.join(real, 'daten'), path.join(real, 'link'), 'junction');
process.env.QA_DATA_DIR = path.join(real, 'link');
delete process.env.ANTHROPIC_API_KEY;
const { createCockpit } = await import('../src/server.mjs');
const { createDemo } = await import('../demo/server.mjs');
export const demo = createDemo();
const servers = [];
export const DEMO = `http://localhost:${PORT + 2}`;
export const PW = 'geheim123';

export const api = async (method, url, body, headers = {}) => {
  const r = await fetch(`http://localhost:${PORT}/api${url}`, { method, headers: { 'content-type': 'application/json', 'x-qa-cockpit': '1', ...headers }, body: body && JSON.stringify(body) });
  return { code: r.status, body: await r.json() };
};
export const ok = async (...a) => { const r = await api(...a); assert.equal(r.code, 200, JSON.stringify(r.body)); return r.body; };
export const idle = async (ms = 240000) => { const end = Date.now() + ms; while ((await ok('GET', '/status')).job) { if (Date.now() > end) throw new Error('Zeitüberschreitung'); await new Promise((r) => setTimeout(r, 200)); } };
export const create = async (x) => { const { id } = await ok('POST', '/projects', { url: DEMO, permission: true, maxPages: 5, ...x }); return id; };
export const get = (id) => ok('GET', `/projects/${id}`);

before(async () => {
  const c = createCockpit({ port: PORT });
  for (const [a, p] of [[c.app, PORT], [c.reports, PORT + 1], [demo, PORT + 2]]) servers.push(await new Promise((r) => { const s = a.listen(p, '127.0.0.1', () => r(s)); }));
});
after(() => { for (const s of servers) { s.closeAllConnections(); s.close(); } });

