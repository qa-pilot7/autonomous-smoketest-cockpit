// Verbindet jeden Playwright-Test mit der Kontrollstelle: erst fragen, dann handeln, dann belegen.
import fs from 'node:fs';
import path from 'node:path';
import { test as base, expect, type Locator, type Page, type TestInfo } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import * as allure from 'allure-js-commons';
import { installGuard, contextOptions, settle, rejectCookies, looksBlocked } from '../src/guard.mjs';
import { isAllowedUrl } from '../src/rules.mjs';
import { takeInventory } from '../src/inventory.mjs';

const env = process.env;
const hosts: string[] = JSON.parse(env.QA_ALLOWED_HOSTS ?? '[]');
const runDir = env.QA_RUN_DIR ?? './lauf';

type CaseInfo = { id: string; riskId: string; risk: string; level: number; technique: string; readOnly: boolean };

/** Ruft die Kontrollstelle. Antwortet sie nicht, wird nicht gehandelt. */
async function gate(kind: string, body: object): Promise<any> {
  if (!env.QA_GATE_URL) return { decision: 'erlaubt' };
  const res = await fetch(`${env.QA_GATE_URL}/${kind}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${env.QA_GATE_TOKEN}` },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Kontrollstelle nicht verfügbar (${res.status}). Der Schritt wurde nicht ausgeführt.`);
  return res.json();
}

class Cockpit {
  status = 0;
  errors: string[] = [];
  blocked: { why: string; method: string; url: string }[] = [];
  failedIndex = -1;
  private linesBefore = new Set<string>();

  constructor(private page: Page, private info: TestInfo, private c: CaseInfo) {
    page.on('pageerror', (e) => this.errors.push(String(e.message).split('\n')[0].slice(0, 200)));
    page.on('response', (r) => {
      try { if (r.request().isNavigationRequest() && r.frame() === page.mainFrame()) this.status = r.status(); } catch { /* Frame ist weg */ }
    });
  }

  async step(index: number, title: string, action: () => Promise<unknown>) {
    for (;;) {
      const { decision, reason } = await gate('before', { caseId: this.c.id, index, attempt: this.info.retry });
      if (decision === 'erlaubt') break;
      if (decision !== 'warten') throw new Error(`Von der Kontrollstelle gesperrt: ${reason}`);
      this.info.setTimeout(this.info.timeout + 600); // Pause zählt nicht als Testzeit
      await new Promise((r) => setTimeout(r, 500));
    }
    this.failedIndex = index;
    await base.step(title, async () => { await action(); });
    this.failedIndex = -1;
    await this.evidence(index);
  }

  async evidence(index: number) {
    const name = `${this.c.id}-${this.info.retry}-${index}.jpg`;
    const ok = await this.page.screenshot({ path: path.join(runDir, 'bilder', name), type: 'jpeg', quality: 55, timeout: 4000 }).then(() => true, () => false);
    await gate('after', { caseId: this.c.id, index, attempt: this.info.retry, image: ok ? name : null });
  }

  secret(key: 'username' | 'password'): string {
    const v = key === 'password' ? env.QA_PASSWORD : env.QA_USERNAME;
    if (!v) throw new Error('Testzugangsdaten fehlen. Bitte in den Einstellungen eintragen.');
    return v;
  }

  async open(target: string) {
    const res = await this.page.goto(target, { waitUntil: 'domcontentloaded' });
    this.status = res?.status() ?? 0;
    if (hosts.length && !isAllowedUrl(this.page.url(), hosts)) {
      const host = new URL(this.page.url()).host;
      await this.page.goto('about:blank');
      throw new Error(`Weiterleitung auf eine nicht erlaubte Domain: ${host}`);
    }
    await settle(this.page);
    if (looksBlocked(this.status, await this.page.title())) throw new Error(`Die Website blockiert automatisierte Zugriffe (Status ${this.status}).`);
    if (env.QA_REJECT_COOKIES === '1') await rejectCookies(this.page);
  }

  private async lines() {
    const text = await this.page.evaluate(() => document.body?.innerText ?? '').catch(() => '');
    return text.split('\n').map((l) => l.trim()).filter(Boolean);
  }

  async submit(action: () => Promise<unknown>) {
    this.linesBefore = new Set(await this.lines());
    await action();
    await this.page.waitForTimeout(300);
    await settle(this.page);
  }

  async expectStatusOk() { expect(this.status, 'Unerwarteter Antwortstatus').toBeGreaterThanOrEqual(200); expect(this.status, 'Unerwarteter Antwortstatus').toBeLessThan(400); }
  async expectStatus(code: number) { expect(this.status, 'Unerwarteter Antwortstatus').toBe(code); }

  async expectContent() {
    await expect(this.page, 'Der Seitentitel fehlt').toHaveTitle(/\S/);
    await expect.poll(async () => (await this.lines()).length, { message: 'Die Seite zeigt keinen Text' }).toBeGreaterThan(0);
  }

  async expectNoScriptErrors() {
    // Vom Netzwerkschutz verursachte Fehler sind kein Fehler der Website.
    const own = this.blocked.length ? this.errors.filter((e) => !/fetch|network|load failed|xhr|axios/i.test(e)) : this.errors;
    expect(own, 'Diese Skriptfehler sind aufgetreten').toEqual([]);
  }

  async expectAccessible() {
    const result = await new AxeBuilder({ page: this.page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    const bad = result.violations.filter((v) => ['serious', 'critical'].includes(v.impact ?? ''));
    expect(bad.map((v) => `${v.id}: ${v.help} (${v.nodes.length}×, z. B. ${v.nodes[0]?.target.join(' ')})`), 'Diese Barrieren wurden gefunden').toEqual([]);
  }

  async expectNoSideScroll() {
    const over = await this.page.evaluate(() => {
      const root = document.scrollingElement!;
      const start = window.scrollX;
      window.scrollTo(10_000, window.scrollY);
      const moved = window.scrollX;
      window.scrollTo(start, window.scrollY);
      return moved > 0 ? root.scrollWidth - root.clientWidth : 0;
    });
    expect(over, 'So viele Pixel ragen seitlich heraus').toBeLessThanOrEqual(1);
  }

  /** Dateien werden nicht heruntergeladen: Ein großer Download wäre sonst ein scheinbar kaputter Link. */
  private async linkStatus(url: string) {
    const opts = { maxRedirects: 0, timeout: 10_000 };
    if (/\.(pdf|zip|gz|dmg|exe|mp4|mp3|docx?|xlsx?|pptx?)$/i.test(new URL(url).pathname)) {
      const head = await this.page.request.head(url, opts).then((r) => r.status(), () => 0);
      if (head >= 200 && head < 400) return head;
    }
    return this.page.request.get(url, opts).then((r) => r.status(), () => 0);
  }

  async expectLinksOk(urls: string[]) {
    const broken: string[] = [];
    this.info.setTimeout(this.info.timeout + urls.length * 10_500);
    for (const url of urls) {
      if (!isAllowedUrl(url, hosts)) throw new Error(`Link außerhalb der erlaubten Domains: ${url}`);
      const status = await this.linkStatus(url);
      // 401, 403 und 429 sagen nichts über einen kaputten Link aus.
      if ((status === 0 || status >= 400) && ![401, 403, 429].includes(status)) broken.push(`${url} (${status || 'keine Antwort'})`);
      await this.page.waitForTimeout(150);
    }
    expect(broken, 'Diese Links funktionieren nicht').toEqual([]);
  }

  /** Abgewiesen heißt: Das Formular ist noch da UND der Mensch sieht, warum. */
  async expectRejected(field: Locator) {
    await expect(field, 'Das Formular ist nach dem Absenden verschwunden, die Eingabe wurde also angenommen').toBeVisible();
    await expect.poll(async () => {
      const invalid = await field.evaluate((el: HTMLInputElement) => [...(el.form ?? document).querySelectorAll('input,select,textarea')].some((e) => !(e as HTMLInputElement).validity.valid || e.getAttribute('aria-invalid') === 'true'));
      return invalid || (await this.lines()).some((l) => !this.linesBefore.has(l));
    }, { message: 'Nach dem Absenden erscheint keine Rückmeldung' }).toBe(true);
  }

  async expectValidity(field: Locator, valid: boolean) {
    expect(await field.evaluate((e: HTMLInputElement) => e.validity.valid), valid ? 'Eine gültige Eingabe wird abgelehnt' : 'Eine ungültige Eingabe wird angenommen').toBe(valid);
  }
}

export const test = base.extend<{ caseInfo: CaseInfo; cockpit: Cockpit }>({
  caseInfo: [{ id: 'TC-000', riskId: '', risk: '', level: 1, technique: '', readOnly: true }, { option: true }],
  contextOptions: async ({}, use) => { await use(contextOptions as any); },
  viewport: { width: 1280, height: 800 },
  locale: 'de-DE',
  serviceWorkers: 'block',
  cockpit: async ({ page, context, caseInfo }, use, info) => {
    fs.mkdirSync(path.join(runDir, 'bilder'), { recursive: true });
    const cockpit = new Cockpit(page, info, caseInfo);
    await installGuard(context, { allowedHosts: hosts, readOnly: caseInfo.readOnly, onBlocked: (b: any) => cockpit.blocked.push(b) });
    await allure.severity(caseInfo.level >= 6 ? 'critical' : caseInfo.level >= 3 ? 'normal' : 'minor');
    await allure.parentSuite(`${caseInfo.riskId} ${caseInfo.risk}`);
    await allure.tag(caseInfo.technique);
    await use(cockpit);

    let inventory: unknown = null;
    let image: string | null = null;
    if (info.status !== 'passed') {
      const name = `${caseInfo.id}-${info.retry}-fehler.jpg`;
      const file = path.join(runDir, 'bilder', name);
      const ok = await page.screenshot({ path: file, type: 'jpeg', quality: 70, timeout: 4000 }).then(() => true, () => false);
      if (ok) image = name;
      if (ok) await info.attach('Bild beim Fehler', { path: file, contentType: 'image/jpeg' });
      inventory = await takeInventory(page).then((i: any) => i.elements, () => null);
    }
    await gate('end', {
      caseId: caseInfo.id, attempt: info.retry, status: info.status, failedIndex: cockpit.failedIndex, durationMs: info.duration,
      error: info.error?.message?.replace(/\u001b\[[0-9;]*m/g, '').slice(0, 1500) ?? null,
      blocked: cockpit.blocked.slice(0, 20), url: page.url(), inventory, image,
    });
  },
});

export { expect };
