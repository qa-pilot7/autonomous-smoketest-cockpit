// Agent 2: Testfallerstellung. Leitet Testfälle mit ISTQB-Testverfahren aus Erkundung und Risiken ab.
import { classifyCase, fingerprint, riskLevel } from '../../rules.mjs';
import { findLogin, findSearch, fieldForms } from '../analysis.mjs';

const open = (path) => ({ type: 'open', path });
const fill = (el, value) => ({ type: 'fill', target: el.target, value });
const secret = (el, key) => ({ type: 'fill', target: el.target, secret: key });
const click = (el) => ({ type: 'click', target: el.target });

export function baseCases(pages, { hasLoginData }) {
  const cases = [];
  const add = (risk, page, title, condition, technique, steps, expected) => cases.push({ risk, path: page.path, title, condition, technique, steps, expected, source: 'Regeln' });

  const login = findLogin(pages);
  if (login) {
    const { page, user, password, button } = login;
    const t = 'Entscheidungstabellentest';
    const rejected = [{ type: 'rejected', target: password.target }];
    const withUser = hasLoginData ? secret(user, 'username') : fill(user, 'qa-cockpit@example.com');
    const withPass = hasLoginData ? secret(password, 'password') : fill(password, 'Falsch-123!');
    add('login', page, 'Anmeldung ohne Eingaben wird abgewiesen', 'Benutzername leer, Passwort leer', t, [open(page.path), click(button)], rejected);
    add('login', page, 'Anmeldung ohne Benutzername wird abgewiesen', 'Benutzername leer, Passwort ausgefüllt', t, [open(page.path), withPass, click(button)], rejected);
    add('login', page, 'Anmeldung ohne Passwort wird abgewiesen', 'Benutzername ausgefüllt, Passwort leer', t, [open(page.path), withUser, click(button)], rejected);
    add('login', page, 'Anmeldung mit unbekanntem Konto wird abgewiesen', 'Benutzername unbekannt, Passwort falsch', t, [open(page.path), fill(user, 'qa-cockpit-unbekannt@example.com'), fill(password, 'Falsch-123!'), click(button)], rejected);
    if (hasLoginData) {
      add('login', page, 'Anmeldung mit falschem Passwort wird abgewiesen', 'Benutzername richtig, Passwort falsch', t, [open(page.path), withUser, fill(password, 'Falsch-123!'), click(button)], rejected);
      add('login-ok', page, 'Anmeldung mit gültigen Testdaten gelingt', 'Benutzername richtig, Passwort richtig', t, [open(page.path), withUser, withPass, click(button)], [{ type: 'statusOk' }, { type: 'gone', target: password.target }]);
    }
    add('login', page, 'Passwort ist bei der Eingabe verdeckt', 'Passwortfeld zeigt keine Klartexteingabe', 'Checklistenbasiertes Testen', [open(page.path), fill(password, 'Sichtbar?')], [{ type: 'masked', target: password.target }]);
  }

  const linked = new Set(); // Jeder Link wird nur einmal geprüft, sonst meldet das Menü denselben Fehler auf jeder Seite.
  for (const page of pages) {
    add('erreichbar', page, `Seite ${page.path} wird fehlerfrei geladen`, 'Antwort ohne Fehlercode, Seitentitel und Inhalt vorhanden', 'Checklistenbasiertes Testen', [open(page.path)], [{ type: 'statusOk' }, { type: 'hasContent' }]);
    add('skriptfehler', page, `Seite ${page.path} löst keinen Skriptfehler aus`, 'Laden ohne unbehandelten JavaScript-Fehler', 'Intuitive Testfallermittlung', [open(page.path)], [{ type: 'noJsErrors' }]);
    add('barrierefrei', page, `Seite ${page.path} hat keine schweren Barrieren`, 'WCAG 2.1 A und AA, automatisch prüfbarer Teil', 'Checklistenbasiertes Testen', [open(page.path)], [{ type: 'a11y' }]);
    add('mobil', page, `Seite ${page.path} passt auf ein Smartphone`, 'Breite 375 Pixel ohne seitliches Scrollen', 'Checklistenbasiertes Testen', [{ type: 'viewport', width: 375, height: 812 }, open(page.path)], [{ type: 'noSideScroll' }]);
    const urls = page.safeLinks.filter((u) => !linked.has(u)).slice(0, 25);
    urls.forEach((u) => linked.add(u));
    if (urls.length) add('links', page, `Interne Links auf ${page.path} funktionieren`, `${urls.length} noch nicht geprüfte interne Links, Antwort ohne Fehlercode`, 'Checklistenbasiertes Testen', [open(page.path)], [{ type: 'linksOk', urls }]);
  }
  add('erreichbar', pages[0], 'Unbekannte Adresse liefert eine Fehlerseite', 'Nicht vorhandene Seite antwortet mit 404', 'Intuitive Testfallermittlung', [open('/qa-cockpit-gibt-es-nicht')], [{ type: 'status', code: 404 }]);

  const search = findSearch(pages);
  if (search) add('suche', search.page, 'Suche liefert eine Antwortseite', 'Suchbegriff „test“ abschicken', 'Äquivalenzklassenbildung', [open(search.page.path), fill(search.field, 'test'), { type: 'enter', target: search.field.target, readOnly: search.page.forms[search.field.form]?.method !== 'post' }], [{ type: 'statusOk' }, { type: 'hasContent' }]);

  for (const { page, fields, button } of fieldForms(pages)) {
    for (const f of fields.slice(0, 12)) {
      const name = f.target.desc;
      if (f.nativeRequired && !['checkbox', 'radio', 'file', 'range', 'color'].includes(f.type) && f.tag !== 'select') add('eingaben', page, `Pflichtfeld „${name}“ wird geprüft`, 'Leere Eingabe ist ungültig', 'Äquivalenzklassenbildung', [open(page.path), fill(f, '')], [{ type: 'invalid', target: f.target }]);
      if (f.type === 'email') {
        add('eingaben', page, `„${name}“ lehnt eine Adresse ohne @ ab`, 'Ungültige Klasse: keine-adresse', 'Äquivalenzklassenbildung', [open(page.path), fill(f, 'keine-adresse')], [{ type: 'invalid', target: f.target }]);
        add('eingaben', page, `„${name}“ nimmt eine gültige Adresse an`, 'Gültige Klasse: test@example.com', 'Äquivalenzklassenbildung', [open(page.path), fill(f, 'test@example.com')], [{ type: 'valid', target: f.target }]);
      }
      const whole = !f.step || Number.isInteger(+f.step);
      if (f.type === 'number' && whole) {
        if (f.min !== '' && Number.isInteger(+f.min)) {
          add('eingaben', page, `„${name}“ lehnt ${+f.min - 1} ab`, `Direkt unter der Untergrenze ${f.min}`, 'Grenzwertanalyse', [open(page.path), fill(f, String(+f.min - 1))], [{ type: 'invalid', target: f.target }]);
          add('eingaben', page, `„${name}“ nimmt ${+f.min} an`, `Untergrenze ${f.min}`, 'Grenzwertanalyse', [open(page.path), fill(f, String(+f.min))], [{ type: 'valid', target: f.target }]);
        }
        if (f.max !== '' && Number.isInteger(+f.max)) add('eingaben', page, `„${name}“ lehnt ${+f.max + 1} ab`, `Direkt über der Obergrenze ${f.max}`, 'Grenzwertanalyse', [open(page.path), fill(f, String(+f.max + 1))], [{ type: 'invalid', target: f.target }]);
      }
    }
    if (button && fields.some((f) => f.required)) add('eingaben', page, `Leeres Formular auf ${page.path} wird nicht angenommen`, 'Alle Pflichtfelder leer, Formular absenden', 'Entscheidungstabellentest', [open(page.path), click(button)], [{ type: 'rejected', target: fields.find((f) => f.required).target }]);
  }
  return cases;
}

function newCase(c, nr) {
  const cls = classifyCase(c);
  return { id: `TC-${String(nr).padStart(3, '0')}`, ...c, control: cls.level, controlReason: cls.reason, status: 'wartet', approval: null, last: null };
}
/** Übernimmt einen Vorschlag aus einem Auftrag. Riskante warten danach noch auf ihre Einzelfreigabe. */
export function adoptCase(c, cases) {
  const tc = newCase(c, Math.max(0, ...cases.map((x) => +x.id.slice(3))) + 1);
  if (tc.control === 'harmlos') { tc.status = 'freigegeben'; tc.approval = { mode: 'einzeln', fingerprint: fingerprint(tc), at: new Date().toISOString() }; }
  return tc;
}

/** Ordnet Fälle den Risiken zu, sortiert nach Risikostufe und vergibt feste IDs. */
export function finalizeCases(cases, risks) {
  const byKey = new Map(risks.filter((r) => r.included).map((r) => [r.key, r]));
  return cases
    .filter((c) => byKey.has(c.risk))
    .map((c, i) => ({ ...c, order: i, riskId: byKey.get(c.risk).id, level: riskLevel(byKey.get(c.risk)) }))
    .sort((a, b) => b.level - a.level || a.riskId.localeCompare(b.riskId) || a.order - b.order)
    .map(({ risk, order, level, ...c }, i) => {
      const tc = newCase(c, i + 1);
      // Entscheidung des Nutzers vom 27.12.2026: Harmlose Schritte gelten mit dem Plan als freigegeben.
      if (tc.control === 'harmlos') { tc.status = 'freigegeben'; tc.approval = { mode: 'plan', fingerprint: fingerprint(tc), at: new Date().toISOString() }; }
      return tc;
    });
}

export function describeStep(s) {
  const d = s.target?.desc;
  switch (s.type) {
    case 'open': return `Seite ${s.path} öffnen`;
    case 'viewport': return `Fenster auf ${s.width} × ${s.height} Pixel stellen`;
    case 'fill': return s.secret ? `„${d}“ mit ${s.secret === 'password' ? 'dem Test-Passwort' : 'dem Test-Benutzernamen'} ausfüllen` : s.value === '' ? `„${d}“ leeren` : `„${d}“ mit „${s.value}“ ausfüllen`;
    case 'click': return `„${d}“ drücken`;
    case 'enter': return `In „${d}“ die Eingabetaste drücken`;
    case 'statusOk': return 'Die Seite antwortet ohne Fehlercode';
    case 'status': return `Die Seite antwortet mit Status ${s.code}`;
    case 'hasContent': return 'Titel und sichtbarer Inhalt sind vorhanden';
    case 'noJsErrors': return 'Es tritt kein unbehandelter Skriptfehler auf';
    case 'a11y': return 'Keine schweren oder kritischen Barrieren (axe-core)';
    case 'noSideScroll': return 'Kein seitliches Scrollen nötig';
    case 'linksOk': return `Keiner der ${s.urls.length} Links antwortet mit einem Fehlercode`;
    case 'rejected': return 'Eingabe wird abgewiesen und eine Rückmeldung ist sichtbar';
    case 'gone': return `„${d}“ ist nicht mehr sichtbar, die Anmeldung ist durch`;
    case 'masked': return `„${d}“ verdeckt die Eingabe`;
    case 'invalid': return `„${d}“ gilt als ungültig`;
    case 'valid': return `„${d}“ gilt als gültig`;
    case 'visible': return `„${d}“ ist sichtbar`;
    case 'text': return `Der Text „${s.value}“ ist sichtbar`;
    case 'urlContains': return `Die Adresse enthält „${s.value}“`;
    default: return s.type;
  }
}
