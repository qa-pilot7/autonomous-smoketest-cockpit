// Bestandsaufnahme einer Seite: Welche Felder, Schaltflächen und Formulare gibt es?
// Läuft im Browser, deshalb ohne Zugriff auf andere Module.
export function collectInPage() {
  const clean = (s) => (s || '').replace(/\s+/g, ' ').trim().slice(0, 80);
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    const st = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && st.visibility !== 'hidden' && st.display !== 'none';
  };
  const labelOf = (el) => {
    const by = el.getAttribute('aria-labelledby');
    if (by) { const t = by.split(/\s+/).map((i) => document.getElementById(i)?.textContent).join(' '); if (clean(t)) return clean(t); }
    return clean(el.getAttribute('aria-label')) || clean(el.labels?.[0]?.textContent);
  };
  const forms = [...document.forms];
  const els = [...document.querySelectorAll('input,select,textarea,button,[role=button]')].filter((e) => e.type !== 'hidden' && visible(e)).slice(0, 60);
  const testAttr = (el) => ['data-testid', 'data-test', 'data-test-id', 'data-cy', 'data-qa'].find((a) => el.getAttribute(a));
  const elements = els.map((el) => {
    const tag = el.tagName.toLowerCase();
    const type = (el.getAttribute('type') || (tag === 'button' ? 'submit' : tag === 'input' ? 'text' : tag)).toLowerCase();
    const isButton = tag === 'button' || el.getAttribute('role') === 'button' || ['submit', 'button', 'image', 'reset'].includes(type);
    const label = labelOf(el);
    const text = isButton ? clean(el.innerText) || clean(el.value) || clean(el.alt) : '';
    const ta = testAttr(el);
    return {
      kind: isButton ? 'button' : 'field', tag, type, label, text,
      placeholder: clean(el.getAttribute('placeholder')),
      id: el.id || '', name: el.getAttribute('name') || '',
      testAttr: ta || '', testId: ta ? el.getAttribute(ta) : '',
      required: !!el.required || el.getAttribute('aria-required') === 'true',
      nativeRequired: !!el.required,
      min: el.getAttribute('min') || '', max: el.getAttribute('max') || '', step: el.getAttribute('step') || '',
      disabled: !!el.disabled, readOnly: !!el.readOnly,
      form: el.form ? forms.indexOf(el.form) : -1,
    };
  });
  return {
    title: document.title,
    lang: document.documentElement.lang,
    headings: [...document.querySelectorAll('h1,h2')].map((h) => clean(h.textContent)).filter(Boolean).slice(0, 12),
    text: (document.body?.innerText || '').replace(/\s+/g, ' ').slice(0, 1500),
    forms: forms.map((f) => ({ method: (f.getAttribute('method') || 'get').toLowerCase(), hasAction: f.hasAttribute('action'), role: f.getAttribute('role') || '' })),
    links: [...document.querySelectorAll('a[href]')].map((a) => ({ href: a.href, text: clean(a.innerText) || clean(a.getAttribute('aria-label')) })).slice(0, 300),
    elements,
  };
}

const esc = (s) => String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"');
const stableId = (id) => /^[a-z][a-z_-]*[a-z]$/i.test(id);

/** Mögliche Locators, vom stabilsten zum schwächsten. */
export function locatorCandidates(el) {
  const list = [];
  const name = el.label || el.text;
  if (el.testId) list.push({ css: `[${el.testAttr}="${esc(el.testId)}"]` });
  if (el.id && stableId(el.id)) list.push({ css: `[id="${esc(el.id)}"]` });
  if (el.kind === 'button' && name) list.push({ role: 'button', name });
  if (el.kind === 'field' && el.label) list.push({ label: el.label });
  if (el.placeholder) list.push({ placeholder: el.placeholder });
  if (el.name) list.push({ css: `${el.tag}[name="${esc(el.name)}"]` });
  if (el.id) list.push({ css: `[id="${esc(el.id)}"]` });
  if (el.type === 'password') list.push({ css: 'input[type="password"]' });
  return list;
}

export function toLocator(page, t) {
  if (t.role) return page.getByRole(t.role, { name: t.name, exact: true });
  if (t.label) return page.getByLabel(t.label, { exact: true });
  if (t.placeholder) return page.getByPlaceholder(t.placeholder, { exact: true });
  return page.locator(t.css);
}

/** Ergänzt jedes Element um einen Locator, der auf der Seite nachweislich eindeutig ist. */
export async function takeInventory(page, prefix = 'e') {
  const inv = await page.evaluate(collectInPage);
  const out = [];
  for (const [i, el] of inv.elements.entries()) {
    const desc = el.label || el.text || el.placeholder || el.name || el.id || `${el.tag} ${el.type}`;
    let target = null;
    for (const c of locatorCandidates(el)) {
      if (await toLocator(page, c).count().catch(() => 0) === 1) { target = { ...c, desc }; break; }
    }
    if (target) out.push({ ...el, ref: `${prefix}e${i + 1}`, target });
  }
  inv.elements = out;
  return inv;
}
