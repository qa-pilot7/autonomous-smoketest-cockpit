// Kontrollregeln. Reine Funktionen, damit jede Regel einzeln testbar ist.
// Die Einstufung eines Testfalls trifft immer diese Datei, nie der Agent selbst.
import crypto from 'node:crypto';

/** Prüft und normalisiert die vom Nutzer eingegebene Adresse. */
export function parseTargetUrl(input) {
  let text = String(input ?? '').trim();
  if (!text) throw new Error('Bitte eine Adresse eingeben.');
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(text)) {
    if (/^(javascript|data|file|mailto|about):/i.test(text)) throw new Error('Nur Adressen mit http:// oder https:// sind möglich.');
    const local = /^(localhost|127\.|\[::1\])/i.test(text);
    text = `${local ? 'http' : 'https'}://${text}`;
  }
  let url;
  try { url = new URL(text); } catch { throw new Error('Das ist keine gültige Adresse.'); }
  if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Nur Adressen mit http:// oder https:// sind möglich.');
  if (url.username || url.password) throw new Error('Bitte keine Zugangsdaten in die Adresse schreiben. Dafür gibt es eigene Felder.');
  if (!url.hostname.includes('.') && url.hostname !== 'localhost' && !url.hostname.startsWith('[')) throw new Error('Der Adresse fehlt die Endung, zum Beispiel ".de".');
  if (!url.hash.startsWith('#/')) url.hash = '';
  return url;
}

/** Normalisiert eine Domain-Angabe zu host[:port]. */
export const normalizeHost = (h) => parseTargetUrl(h).host.toLowerCase();

const stripWww = (host) => host.toLowerCase().replace(/^www\./, '');

/** Erlaubt ist genau die freigegebene Domain (mit und ohne www). Subdomains zählen als eigene Domain. */
export function isAllowedUrl(url, allowedHosts) {
  let u;
  try { u = new URL(url); } catch { return false; }
  if (u.protocol === 'about:') return u.href === 'about:blank';
  if (!['http:', 'https:'].includes(u.protocol)) return false;
  return allowedHosts.some((h) => stripWww(h) === stripWww(u.host));
}

/** Links, die schon beim Aufruf etwas verändern könnten, werden nie automatisch geöffnet. */
export const hasSideEffectName = (text) =>
  /(log-?out|sign-?out|abmelden|ausloggen|delete|l(ö|oe)schen|remove|entfernen|unsubscribe|abbestellen|k(ü|ue)ndigen|add-?to-?cart|checkout)/i.test(String(text));

const PERMANENT = /(kauf|bestell|buy|order|pay|zahl|checkout|registr|sign ?up|konto|delete|l(ö|oe)sch|senden|send|abschicken|submit|absenden|book|buch)/i;

/**
 * Stuft einen Testfall ein. "riskant" heißt: Er sendet etwas ab oder drückt eine Schaltfläche
 * und kann auf der fremden Website eine Wirkung haben.
 */
export function classifyCase(tc) {
  for (const s of tc.steps) {
    if (s.type === 'click' || (s.type === 'enter' && !s.readOnly)) {
      const name = s.target?.desc ?? '';
      return {
        level: 'riskant',
        reason: PERMANENT.test(name)
          ? `Drückt „${name}“. Das kann auf der Website Daten anlegen oder etwas auslösen.`
          : `Drückt „${name}“ und sendet damit Eingaben an die Website.`,
      };
    }
  }
  return { level: 'harmlos', reason: 'Liest nur. Alles, was Daten senden würde, wird im Netzwerk blockiert.' };
}

/** Fingerabdruck über alles, was freigegeben wird. Ändert sich der Testfall, verfällt die Freigabe. */
export const fingerprint = (tc) =>
  crypto.createHash('sha256').update(JSON.stringify([tc.path, tc.steps, tc.expected])).digest('hex').slice(0, 16);
export const expectationHash = (tc) =>
  crypto.createHash('sha256').update(JSON.stringify(tc.expected)).digest('hex').slice(0, 16);

/** Darf dieser Testfall ausgeführt werden? */
export function mayRun(tc) {
  if (tc.status !== 'freigegeben') return { ok: false, reason: 'Testfall ist nicht freigegeben.' };
  if (tc.approval?.fingerprint !== fingerprint(tc)) return { ok: false, reason: 'Testfall wurde nach der Freigabe verändert.' };
  if (classifyCase(tc).level === 'riskant' && tc.approval.mode !== 'einzeln') return { ok: false, reason: 'Riskanter Testfall braucht eine Einzelfreigabe.' };
  return { ok: true };
}

/** Entscheidet über einen einzelnen Schritt, unmittelbar vor der Ausführung. */
export function decideStep(tc, index, { baseUrl, allowedHosts }) {
  const run = mayRun(tc);
  if (!run.ok) return run;
  const all = [...tc.steps, ...tc.expected];
  const step = all[index];
  if (!step) return { ok: false, reason: 'Unbekannter Schritt.' };
  if (step.type === 'open' && !isAllowedUrl(new URL(step.path, baseUrl).href, allowedHosts)) {
    return { ok: false, reason: 'Ziel liegt außerhalb der erlaubten Domains.' };
  }
  return { ok: true };
}

export const riskLevel = (r) => r.likelihood * r.impact;
export const riskLabel = (n) => (n >= 6 ? 'hoch' : n >= 3 ? 'mittel' : 'niedrig');
