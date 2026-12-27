// Erkundung einer unbekannten Website: nur lesend, nur auf der erlaubten Domain, langsam genug für fremde Server.
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';
import robotsParser from 'robots-parser';
import { isAllowedUrl, hasSideEffectName } from './rules.mjs';
import { installGuard, contextOptions, settle, rejectCookies, looksBlocked } from './guard.mjs';
import { takeInventory } from './inventory.mjs';

const FILES = /\.(pdf|zip|gz|dmg|exe|jpe?g|png|gif|svg|webp|mp4|mp3|docx?|xlsx?|pptx?|csv|xml|json|rss|ics)$/i;

export class RedirectError extends Error {
  constructor(host) { super(`Die Website leitet auf eine andere Domain weiter: ${host}`); this.host = host; }
}

function normalize(href) {
  const u = new URL(href);
  if (!u.hash.startsWith('#/')) u.hash = '';
  return u.href;
}
/** /produkt/1 und /produkt/2 sind dieselbe Seitenart. Davon reicht zunächst eine. */
const shapeOf = (href) => { const u = new URL(href); return u.pathname.replace(/\d+/g, '#') + [...u.searchParams.keys()].sort().join() + u.hash.replace(/\d+/g, '#'); };

export async function explore({ project, dir, step, log, onPage, registerStop }) {
  const { baseUrl, allowedHosts, maxPages, rejectCookieBanner } = project;
  fs.mkdirSync(path.join(dir, 'seiten'), { recursive: true });
  const browser = await chromium.launch();
  registerStop(() => browser.close().catch(() => {}));
  try {
    const context = await browser.newContext(contextOptions);
    let blockedNow = 0;
    await installGuard(context, { allowedHosts, readOnly: true, onBlocked: () => { blockedNow++; } });
    const page = await context.newPage();
    page.setDefaultTimeout(8000);
    let errors = [];
    page.on('pageerror', (e) => errors.push(String(e.message).slice(0, 200)));

    let robots = null;
    await step('robots.txt lesen', new URL('/robots.txt', baseUrl).href);
    try {
      const r = await context.request.get(new URL('/robots.txt', baseUrl).href, { timeout: 8000, maxRedirects: 2 });
      if (r.ok() && !/html/i.test(r.headers()['content-type'] ?? '')) robots = robotsParser(new URL('/robots.txt', baseUrl).href, await r.text());
    } catch { /* keine robots.txt */ }

    const queue = [normalize(baseUrl)];
    const seen = new Set(queue);
    const shapes = new Map();
    const pages = [];
    let origin = null;
    const skipped = { robots: 0, sideEffect: 0, foreign: 0, limit: 0 };

    while (queue.length && pages.length < maxPages) {
      const url = queue.shift();
      const first = pages.length === 0;
      await step(`Seite ansehen (${pages.length + 1} von höchstens ${maxPages})`, url);
      errors = [];
      blockedNow = 0;
      const started = Date.now();
      let status = 0;
      try {
        const res = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
        status = res?.status() ?? 0;
        // Eine Weiterleitung auf dem Server sieht der Netzwerkschutz nicht, deshalb hier prüfen.
        if (!isAllowedUrl(page.url(), allowedHosts)) {
          if (first) throw new RedirectError(new URL(page.url()).host);
          log('Weiterleitung auf fremde Domain, Seite wird nicht untersucht', url, 'gesperrt');
          skipped.foreign++;
          continue;
        }
      } catch (e) {
        if (e instanceof RedirectError) throw e;
        if (first) throw new Error(`Die Startseite ist nicht erreichbar: ${String(e.message).split('\n')[0]}`);
        log('Seite nicht erreichbar', url, 'fehler');
        continue;
      }
      const loadMs = Date.now() - started;
      await settle(page);
      if (rejectCookieBanner && await rejectCookies(page)) log('Cookie-Banner abgelehnt', url);
      const id = `S${pages.length + 1}`;
      let inv;
      try { inv = await takeInventory(page, id); } catch (e) { log('Seite nicht lesbar', `${url}: ${String(e.message).split('\n')[0]}`, 'fehler'); if (first) throw e; continue; }
      await page.screenshot({ path: path.join(dir, 'seiten', `${id}.jpg`), type: 'jpeg', quality: 60 }).catch(() => {});
      const u = new URL(page.url());
      const { links, ...rest } = inv;
      origin ??= u.origin;
      const local = u.pathname + u.search + (u.hash.startsWith('#/') ? u.hash : '');
      const safeLinks = (all) => [...new Set(all.filter((l) => /^https?:/.test(l.href) && isAllowedUrl(l.href, allowedHosts) && robots?.isAllowed(l.href, 'qa-cockpit') !== false && !hasSideEffectName(l.href) && !hasSideEffectName(l.text)).map((l) => l.href.split('#')[0]))];
      const entry = { id, url: normalize(page.url()), path: u.origin === origin ? local : u.origin + local, status, loadMs, errors: errors.slice(0, 5), blockedWrites: blockedNow, blockedByBotProtection: looksBlocked(status, inv.title), linkCount: links.length, safeLinks: safeLinks(links), ...rest };
      if (!first && pages.some((p) => p.url === entry.url)) continue;
      // Kaputte Seiten sind kein Testziel. Der Link dorthin fällt im Linktest auf.
      if (!first && status >= 400) { log(`Seite antwortet mit Status ${status}`, url, 'fehler'); continue; }
      pages.push(entry);
      shapes.set(shapeOf(entry.url), true);
      onPage(entry);
      if (first && entry.blockedByBotProtection) break;

      for (const l of links) {
        let href;
        try { href = normalize(l.href); } catch { continue; }
        if (seen.has(href) || !/^https?:/.test(href)) continue;
        seen.add(href);
        if (!isAllowedUrl(href, allowedHosts)) { skipped.foreign++; continue; }
        if (FILES.test(new URL(href).pathname)) continue;
        if (hasSideEffectName(href) || hasSideEffectName(l.text)) { skipped.sideEffect++; continue; }
        if (robots && robots.isAllowed(href, 'qa-cockpit') === false) { skipped.robots++; continue; }
        const shape = shapeOf(href);
        if (shapes.has(shape)) continue;
        shapes.set(shape, true);
        // Seiten mit Formularen bergen mehr Risiko und kommen deshalb zuerst dran.
        if (/(log-?in|sign-?in|anmeld|kontakt|contact|such|search|regist|konto|account)/i.test(href + l.text)) queue.unshift(href); else queue.push(href);
      }
      await page.waitForTimeout(500);
    }
    skipped.limit = queue.length;
    return { pages, skipped, robots: !!robots, robotsForbidsStart: robots?.isAllowed(normalize(baseUrl), 'qa-cockpit') === false };
  } finally {
    await browser.close().catch(() => {});
  }
}
