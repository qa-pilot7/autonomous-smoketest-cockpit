// Gemeinsame Auswertung der Erkundung für Agent 1 und 2.
const LOGIN_BUTTON = /(log ?-?in|sign ?-?in|anmeld|einlogg|weiter|continue|submit)/i;
const SEARCH = /(such|search|find)/i;

const submitOf = (els) => els.find((e) => e.kind === 'button' && e.type === 'submit' && !e.disabled) ?? els.find((e) => e.kind === 'button' && LOGIN_BUTTON.test(e.text || e.label));

export function findLogin(pages) {
  for (const page of pages) {
    const pw = page.elements.filter((e) => e.type === 'password');
    if (pw.length !== 1) continue; // zwei Passwortfelder: Registrierung, keine Anmeldung
    const group = page.elements.filter((e) => e.form === pw[0].form);
    const before = group.slice(0, group.indexOf(pw[0])).filter((e) => e.kind === 'field' && ['text', 'email', 'tel'].includes(e.type));
    const user = before.at(-1);
    const button = submitOf(group.slice(group.indexOf(pw[0]))) ?? submitOf(group);
    if (user && button) return { page, user, password: pw[0], button };
  }
  return null;
}

export function findSearch(pages) {
  for (const page of pages) {
    const field = page.elements.find((e) => e.kind === 'field' && !e.disabled && !e.readOnly && ['search', 'text'].includes(e.type) && (e.type === 'search' || SEARCH.test(`${e.label} ${e.placeholder} ${e.name}`)));
    if (field) return { page, field };
  }
  return null;
}

/** Formulare mit Eingabefeldern, ohne Anmeldung und Suche. Gleiche Formulare auf mehreren Seiten zählen einmal. */
export function fieldForms(pages) {
  const login = findLogin(pages);
  const search = findSearch(pages);
  const seen = new Set();
  const out = [];
  for (const page of pages) {
    for (const [index, form] of page.forms.entries()) {
      const els = page.elements.filter((e) => e.form === index);
      const fields = els.filter((e) => e.kind === 'field' && !e.disabled && !e.readOnly);
      if (!fields.length || (login && login.page === page && login.password.form === index)) continue;
      if (search && fields.length === 1 && fields[0].target.desc === search.field.target.desc) continue;
      const key = fields.map((f) => f.name + f.type + f.target.desc).join('|');
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ page, form, fields, button: submitOf(els) });
    }
  }
  return out;
}
