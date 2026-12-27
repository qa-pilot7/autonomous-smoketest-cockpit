// Aufträge ohne KI: erkennt Themen im Text und schlägt passende, noch fehlende Testfälle vor.
import { fingerprint, classifyCase, riskLevel, riskLabel } from '../../rules.mjs';
import { findLogin, findSearch, fieldForms } from '../analysis.mjs';
import { baseCases } from './cases.mjs';

const open = (path) => ({ type: 'open', path });
const fill = (el, value) => ({ type: 'fill', target: el.target, value });
const size = (width, height) => ({ type: 'viewport', width, height });
const LIST = 'Checklistenbasiertes Testen', CLASSES = 'Äquivalenzklassenbildung', GUESS = 'Intuitive Testfallermittlung';

/** Je Thema: Stichwörter, zugehöriges Risiko und zusätzliche Testfälle über den Grundbestand hinaus. */
const TOPICS = [
  { name: 'Anmeldung', words: /anmeld|log-?in|einlogg|passwort|kennwort|zugang/i, risk: 'login', build(add, pages) {
    const l = findLogin(pages);
    if (!l) return;
    const rejected = [{ type: 'rejected', target: l.password.target }];
    const send = { type: 'click', target: l.button.target };
    const one = (title, condition, user, submit = send) => add(l.page, title, condition, CLASSES, [open(l.page.path), fill(l.user, user), fill(l.password, 'Falsch-123!'), submit], rejected);
    one('Anmeldung mit der Eingabetaste wird geprüft', 'Falsche Daten, Absenden ohne Schaltfläche', 'qa-cockpit-unbekannt@example.com', { type: 'enter', target: l.password.target });
    one('Anmeldung mit sehr langem Benutzernamen wird abgewiesen', '250 Zeichen vor dem @', `${'a'.repeat(250)}@example.com`);
    one('Anmeldung mit Umlauten im Benutzernamen wird abgewiesen', 'Unbekannter Name mit Umlauten', 'müller-größe@example.com');
  } },
  { name: 'Formulare', words: /formular|eingabe|feld|felder|pflicht|grenzwert|e-?mail|kontakt|registr/i, risk: 'eingaben', build(add, pages) {
    for (const { page, fields } of fieldForms(pages)) for (const f of fields.slice(0, 12)) {
      const n = f.target.desc;
      const check = (title, condition, value, type, technique = CLASSES) => add(page, title, condition, technique, [open(page.path), fill(f, value)], [{ type, target: f.target }]);
      if (f.type === 'email') {
        check(`„${n}“ lehnt eine Adresse ohne Domain ab`, 'Ungültige Klasse: test@', 'test@', 'invalid');
        check(`„${n}“ lehnt eine Adresse mit Leerzeichen ab`, 'Ungültige Klasse: te st@example.com', 'te st@example.com', 'invalid');
      }
      if (f.type === 'number' && !f.step) {
        if (f.max !== '' && Number.isInteger(+f.max)) check(`„${n}“ nimmt ${+f.max} an`, `Obergrenze ${f.max}`, String(+f.max), 'valid', 'Grenzwertanalyse');
        if (f.min === '' || Number.isInteger(+f.min)) check(`„${n}“ lehnt Kommazahlen ab`, 'Feld erlaubt nur ganze Zahlen', String((+f.min || 0) + 0.5), 'invalid');
      }
    }
  } },
  { name: 'Suche', words: /such/i, risk: 'suche', build(add, pages) {
    const s = findSearch(pages);
    if (!s) return;
    const enter = { type: 'enter', target: s.field.target, readOnly: s.page.forms[s.field.form]?.method !== 'post' };
    for (const [title, value] of [['Suche ohne Treffer liefert eine Antwortseite', 'xqzvwkeintreffer'], ['Suche mit Umlauten und Sonderzeichen funktioniert', 'Äpfel & Öl'], ['Suche mit sehr langem Begriff funktioniert', 'lang'.repeat(50)], ['Leere Suche führt nicht zu einem Fehler', '']])
      add(s.page, title, value ? `Suchbegriff mit ${value.length} Zeichen` : 'Kein Suchbegriff', CLASSES, [open(s.page.path), fill(s.field, value), enter], [{ type: 'statusOk' }, { type: 'hasContent' }]);
  } },
  { name: 'Mobile Ansicht', words: /smartphone|handy|mobil|tablet|bildschirm|responsiv/i, risk: 'mobil', build(add, pages) {
    for (const p of pages) for (const [name, w, h] of [['ein kleines Smartphone', 320, 568], ['ein Tablet', 768, 1024]])
      add(p, `Seite ${p.path} passt auf ${name}`, `Breite ${w} Pixel ohne seitliches Scrollen`, LIST, [size(w, h), open(p.path)], [{ type: 'noSideScroll' }]);
  } },
  { name: 'Barrierefreiheit', words: /barriere|wcag|screenreader|kontrast|zugänglich|accessib/i, risk: 'barrierefrei', build(add, pages) {
    for (const p of pages) add(p, `Seite ${p.path} hat auf dem Smartphone keine schweren Barrieren`, 'WCAG 2.1 A und AA bei 375 Pixeln Breite', LIST, [size(375, 812), open(p.path)], [{ type: 'a11y' }]);
  } },
  { name: 'Links', words: /\blinks?\b|verlink|verweis|navigation|menü/i, risk: 'links', build(add, pages, existing) {
    const done = new Set(existing.flatMap((c) => c.expected.flatMap((x) => x.urls ?? [])));
    for (const p of pages) {
      const urls = p.safeLinks.filter((u) => !done.has(u)).slice(0, 25);
      urls.forEach((u) => done.add(u));
      if (urls.length) add(p, `Weitere interne Links auf ${p.path} funktionieren`, `${urls.length} bisher nicht geprüfte Links`, LIST, [open(p.path)], [{ type: 'linksOk', urls }]);
    }
  } },
  { name: 'Skriptfehler', words: /skript|script|konsole/i, risk: 'skriptfehler', build(add, pages) {
    for (const p of pages) add(p, `Seite ${p.path} löst auf dem Smartphone keinen Skriptfehler aus`, 'Laden bei 375 Pixeln Breite', GUESS, [size(375, 812), open(p.path)], [{ type: 'noJsErrors' }]);
  } },
  { name: 'Erreichbarkeit', words: /erreichbar|laden|lädt|404|fehlerseite/i, risk: 'erreichbar', build(add, pages) {
    add(pages[0], 'Unbekannte Unterseite liefert eine Fehlerseite', 'Nicht vorhandene Adresse mit zwei Ebenen antwortet mit 404', GUESS, [open('/qa-cockpit-gibt-es-nicht/unterseite')], [{ type: 'status', code: 404 }]);
  } },
];
/** „Positiv“ meint gelungene, „negativ“ abgewiesene Anmeldungen. Ohne Hinweis geht es um beides. */
function loginRisks(text) {
  const good = /positiv|erfolgreich|(^|[^n])gültig|korrekt|richtig|berechtigt|gelingt/i.test(text);
  const bad = /negativ|ungültig|falsch|abgewiesen|abgelehnt|unbekannt|gesperrt|fehlgeschlagen/i.test(text);
  return good === bad ? ['login', 'login-ok'] : good ? ['login-ok'] : ['login'];
}
export const TOPIC_NAMES = TOPICS.map((t) => t.name);

/** Nennt der Text eine Seite mit ihrem Pfad, geht es nur um diese. */
function pagesIn(text, pages) {
  const words = new Set(text.toLowerCase().split(/[\s,;„“"'()]+/).map((w) => w.replace(/[.!?:]+$/, '')));
  const named = pages.filter((p) => p.path !== '/' && words.has(p.path.toLowerCase()));
  return named.length ? named : pages;
}

/** Schon vorhandene Testfälle, auch abgelehnte, werden nicht noch einmal vorgeschlagen. */
export function withoutKnown(cases, existing) {
  const seen = new Set(existing.map(fingerprint));
  return cases.filter((c) => { const f = fingerprint(c); return !seen.has(f) && seen.add(f); });
}

export function ruleTask({ text, project, hasLoginData, max }) {
  const topics = TOPICS.filter((t) => t.words.test(text));
  if (!topics.length) return { cases: [], recommendation: 'Zu diesem Auftrag kann ich ohne KI nichts vorschlagen.', openPoints: [`Ohne KI erkenne ich nur diese Themen: ${TOPIC_NAMES.join(', ')}. Nenne eines davon oder richte die KI ein.`] };
  const pages = pagesIn(text, project.exploration.pages);
  const openPoints = [];
  let cases = [];
  let needsAccess = false;
  for (const t of topics) {
    const keys = t.risk === 'login' ? loginRisks(text) : [t.risk];
    // Projekte von früher haben für beide Anmeldefälle nur das Risiko „login“.
    const riskOf = (key) => project.risks.find((r) => r.key === key) ?? (key === 'login-ok' ? project.risks.find((r) => r.key === 'login') : undefined);
    const inScope = (key) => riskOf(key)?.included;
    if (!keys.some(inScope)) { openPoints.push(`${t.name}: Dazu gibt es im Testplan kein Risiko im Umfang, deshalb kein Vorschlag.`); continue; }
    const found = baseCases(pages, { hasLoginData }).filter((c) => keys.includes(c.risk));
    if (keys.includes(t.risk)) t.build((page, title, condition, technique, steps, expected) => found.push({ risk: t.risk, path: page.path, title, condition, technique, steps, expected, source: 'Regeln' }), pages, project.cases);
    const fresh = withoutKnown(found, project.cases).filter((c) => inScope(c.risk)).map(({ risk: key, ...c }) => ({ ...c, riskId: riskOf(key).id, level: riskLevel(riskOf(key)) }));
    const noAccess = keys.includes('login-ok') && !hasLoginData;
    needsAccess ||= noAccess;
    if (!fresh.length && !(noAccess && keys.length === 1)) openPoints.push(`${t.name}: Alles, was ich dazu ohne KI kenne, gibt es schon oder passt nicht zu den erkundeten Seiten.`);
    cases.push(...fresh);
  }
  if (needsAccess) openPoints.push('Für Tests mit gültiger Anmeldung fehlt der Testzugang. Trage ihn unter „Einstellungen“ ein und gib den Auftrag erneut.');
  const risky = (c) => classifyCase(c).level === 'riskant';
  cases.sort((a, b) => b.level - a.level || risky(a) - risky(b));
  if (cases.length > max) openPoints.push(`${cases.length - max} weitere Vorschläge sind weggelassen. Übernimm oder verwirf diese und gib den Auftrag erneut, oder erhöhe die Grenze unter „Agenten“.`);
  cases = cases.slice(0, max).map(({ level, ...c }, i) => ({ ...c, recommended: i < 3, reason: `Risikostufe ${riskLabel(level)}, ${risky(c) ? 'sendet etwas an die Website' : 'liest nur'}.` }));
  const n = Math.min(3, cases.length);
  return { cases, openPoints, recommendation: n ? `Beginne mit ${n === 1 ? 'dem empfohlenen Testfall' : `den ${n} empfohlenen Testfällen`}. Sie betreffen die höchsten Risiken zu deinem Auftrag, bei gleicher Stufe zuerst Tests, die nur lesen.` : needsAccess ? 'Für diesen Auftrag fehlt noch eine Angabe, siehe „Offene Punkte“.' : 'Es gibt nichts Neues zu übernehmen.' };
}
