// Systemtest für Netzwerkschutz, Pause und Stopp.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { PORT, DEMO, demo, api, ok, idle, create, get } from './harness.mjs';

import { chromium } from '@playwright/test';
import { installGuard, contextOptions } from '../src/guard.mjs';

test('Netzwerkschutz blockiert Senden und fremde Domains im echten Browser', async () => {
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext(contextOptions);
    const blocked = [];
    await installGuard(context, { allowedHosts: [`localhost:${PORT + 2}`], readOnly: true, onBlocked: (b) => blocked.push(b.why) });
    const page = await context.newPage();
    await page.goto(`${DEMO}/kontakt`);
    await page.getByLabel('Name').fill('x');
    await page.getByLabel('E-Mail').fill('x@example.com');
    await page.getByRole('button', { name: 'Absenden' }).click();
    await page.waitForTimeout(500);
    assert.equal(demo.locals.messages.length, 0, 'Formular darf nicht ankommen');
    await page.goto(`${DEMO}/`);
    await page.evaluate((u) => { location.href = u; }, `http://127.0.0.1:${PORT + 2}/kontakt`);
    await page.waitForTimeout(500);
    assert.ok(!page.url().includes('127.0.0.1'));
    assert.deepEqual([...new Set(blocked)].sort(), ['domain', 'write']);
  } finally { await browser.close(); }
});

test('Pause hält an, Stopp beendet, danach beginnt kein Schritt mehr', { timeout: 200000 }, async () => {
  const id = await create({ maxPages: 3 });
  await idle();
  await ok('POST', `/projects/${id}/plan/approve`);
  await idle();
  await ok('POST', `/projects/${id}/run`, {});
  const log = () => fs.readFileSync(path.join(process.env.QA_DATA_DIR, id, 'protokoll.jsonl'), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
  const steps = () => log().filter((e) => e.actor === 'E2E-Tests' && e.status === 'erlaubt').length;
  const from = Date.now();
  while (steps() < 5) { assert.ok(Date.now() - from < 60000); await new Promise((r) => setTimeout(r, 50)); }
  await ok('POST', '/control/pause');
  const paused = steps();
  await new Promise((r) => setTimeout(r, 2500));
  assert.equal(steps(), paused, 'in der Pause beginnt kein Schritt');
  await ok('POST', '/control/resume');
  while (steps() === paused) { assert.ok(Date.now() - from < 90000); await new Promise((r) => setTimeout(r, 50)); }
  await ok('POST', '/control/stop');
  const stopped = steps();
  await idle(60000);
  assert.equal(steps(), stopped, 'nach Stopp beginnt kein Schritt');
  const p = await get(id);
  assert.equal(p.runs[0].status, 'gestoppt');
  assert.ok(Object.values(p.runs[0].results).some((r) => r.status === 'nicht ausgeführt'));
});
