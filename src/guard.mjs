// Netzwerkschutz im Browser. Gilt für die Erkundung und für jeden Testlauf.
import { isAllowedUrl } from './rules.mjs';

const READ_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

export const contextOptions = { serviceWorkers: 'block', locale: 'de-DE', viewport: { width: 1280, height: 800 }, acceptDownloads: false };

/** Blockiert Seitenwechsel zu fremden Domains und, im Lesemodus, alles was Daten sendet. */
export async function installGuard(context, { allowedHosts, readOnly, onBlocked = () => {} }) {
  await context.route('**/*', async (route) => {
    const req = route.request();
    let mainFrame = true;
    try { mainFrame = req.frame().parentFrame() === null; } catch { /* neues Fenster: wie Hauptfenster behandeln */ }
    if (req.isNavigationRequest() && mainFrame && !isAllowedUrl(req.url(), allowedHosts)) {
      onBlocked({ why: 'domain', method: req.method(), url: req.url() });
      return route.abort('blockedbyclient').catch(() => {});
    }
    if (readOnly && !READ_METHODS.has(req.method())) {
      onBlocked({ why: 'write', method: req.method(), url: req.url() });
      return route.abort('blockedbyclient').catch(() => {});
    }
    return route.continue().catch(() => {});
  });
}

/** Wartet, bis die Seite ruhig ist, aber nie lange: Viele Websites laden dauerhaft nach. */
export async function settle(page) {
  await page.waitForLoadState('load', { timeout: 8000 }).catch(() => {});
  await page.waitForLoadState('networkidle', { timeout: 2500 }).catch(() => {});
}

const REJECT = /^\s*(alle(s)? ablehnen|ablehnen|nur (technisch )?(notwendige|erforderliche|essenzielle)( cookies)?( akzeptieren| erlauben| zulassen)?|weiter ohne (einwilligung|zustimmung).*|reject( all)?( cookies)?|decline( all)?|only necessary|necessary( cookies)? only|use necessary cookies only|continue without accepting.*)\s*$/i;

/** Lehnt ein Cookie-Banner ab, falls eines da ist. Zugestimmt wird nie. */
export async function rejectCookies(page) {
  for (const frame of page.frames().slice(0, 8)) {
    try {
      const button = frame.getByRole('button', { name: REJECT }).first();
      if (await button.isVisible()) {
        await button.click({ timeout: 2000 });
        await page.waitForTimeout(400);
        return true;
      }
    } catch { /* Banner verschwunden oder nicht klickbar */ }
  }
  return false;
}

/** Erkennt Bot-Schutz. Er wird gemeldet und nicht umgangen. */
export function looksBlocked(status, title) {
  if ([401, 403, 429].includes(status)) return true;
  return /(just a moment|attention required|access denied|are you a robot|captcha|einen moment)/i.test(title ?? '');
}
