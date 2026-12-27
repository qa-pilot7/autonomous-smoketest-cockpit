// Ordnet einen Testfall nach dem, was er prüft, einem Risiko zu. Die Angabe der KI gilt nur, wenn keine Regel greift.
import { findLogin } from '../analysis.mjs';

export const LOGIN_RISKS = {
  login: 'Anmeldung lässt falsche Personen hinein',
  'login-ok': 'Anmeldung sperrt berechtigte Personen aus',
};
const same = (a, b) => JSON.stringify({ ...a, desc: 0 }) === JSON.stringify({ ...b, desc: 0 });

/** Schlüssel des passenden Risikos oder null, wenn die Prüfungen nicht eindeutig sind. */
export function riskKeyFor(tc, pages) {
  const has = (...types) => tc.expected.some((x) => types.includes(x.type));
  const login = findLogin(pages);
  if (login && tc.path === login.page.path) {
    const parts = [login.user, login.password, login.button].map((e) => e.target);
    const sends = tc.steps.some((s) => ['click', 'enter'].includes(s.type) && parts.some((t) => same(t, s.target)));
    if (sends && tc.expected.some((x) => x.type === 'gone' && parts.some((t) => same(t, x.target)))) return 'login-ok';
    if (has('masked') || (sends && has('rejected'))) return 'login';
  }
  if (has('a11y')) return 'barrierefrei';
  if (has('noSideScroll')) return 'mobil';
  if (has('linksOk')) return 'links';
  if (has('noJsErrors')) return 'skriptfehler';
  if (has('invalid', 'valid')) return 'eingaben';
  return null;
}

/** Projekte von früher haben für beide Fälle nur ein Risiko. */
export const canSplitLogin = (p) => !!p.exploration && p.risks.some((r) => r.key === 'login') && !p.risks.some((r) => r.key === 'login-ok');

/** Teilt das Anmelderisiko auf Wunsch des Nutzers. IDs, Freigaben und Ergebnisse der Testfälle bleiben. */
export function splitLoginRisk(p) {
  if (!canSplitLogin(p)) return null;
  const old = p.risks.find((r) => r.key === 'login');
  const id = `R-${String(Math.max(...p.risks.map((r) => +r.id.slice(2))) + 1).padStart(2, '0')}`;
  old.title = LOGIN_RISKS.login;
  p.risks.splice(p.risks.indexOf(old) + 1, 0, { ...old, id, key: 'login-ok', title: LOGIN_RISKS['login-ok'] });
  const belongs = (c) => c.riskId === old.id && riskKeyFor(c, p.exploration.pages) === 'login-ok';
  const moved = p.cases.filter(belongs);
  for (const c of [...moved, ...(p.tasks ?? []).flatMap((t) => t.proposals.map((v) => v.case)).filter(belongs)]) c.riskId = id;
  return { id, moved: moved.map((c) => c.id) };
}
