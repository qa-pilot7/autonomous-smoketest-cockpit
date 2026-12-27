// Stakeholder-Bericht: eine einzelne HTML-Datei zum Verschicken, ohne Technikbegriffe und ohne Zugangsdaten.
import fs from 'node:fs';
import path from 'node:path';
import { summarize, plainError, evidenceRun, countRun } from './run.mjs';
import { riskLabel } from './rules.mjs';
import { dirOf } from './store.mjs';

const h = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const date = (d) => new Date(d).toLocaleString('de-DE', { dateStyle: 'medium', timeStyle: 'short' });

export function headline(s, project) {
  const open = project.findings.filter((f) => f.status !== 'geschlossen').length;
  if (s.total === s.notRun) return 'Es wurde noch nichts getestet.';
  if (open) return open === 1 ? 'Eine Abweichung ist offen.' : `${open} Abweichungen sind offen.`;
  if (s.failed + s.flaky) return `Keine Abweichung ist offen, aber ${s.failed + s.flaky === 1 ? 'ein Testfall ist' : `${s.failed + s.flaky} Testfälle sind`} zuletzt nicht bestanden.`;
  if (!s.notRun && s.untested.length) return `Alle Testfälle verhalten sich wie erwartet, aber ${s.untested.length === 1 ? 'ein Risiko ist' : `${s.untested.length} Risiken sind`} nicht geprüft.`;
  return s.notRun ? 'Bisher keine offene Abweichung, aber noch nicht alles getestet.' : 'Alle Testfälle verhalten sich wie erwartet.';
}

// Farbe steht nie allein: Jede Art hat Zeichen, Namen und Anzahl.
const KINDS = [['passed', 'bestanden', '✓', '#0aac23'], ['flaky', 'instabil', '~', '#fbb315'], ['failed', 'fehlgeschlagen', '✕', '#dc3c3d'], ['open', 'ohne Ergebnis', '–', '#c4c7cc']];
const KIND_OF = { bestanden: KINDS[0], instabil: KINDS[1], fehlgeschlagen: KINDS[2] };
/** Balken aus Anteilen. max gibt mehreren Balken denselben Maßstab. */
const bar = (c, max = c.total) => `<div class="bar" style="width:${max ? (c.total / max) * 100 : 0}%" role="img" aria-label="${KINDS.filter(([k]) => c[k]).map(([k, n]) => `${c[k]} ${n}`).join(', ') || 'keine Testfälle'}">${KINDS.filter(([k]) => c[k]).map(([k, n, , color]) => `<i title="${c[k]} ${n}" style="flex:${c[k]};background:${color}"></i>`).join('')}</div>`;
const mark = (kind) => (kind ? `<span class="mark" style="border-color:${kind[3]}">${kind[2]}</span> ${kind[1]}` : `<span class="mark">–</span> nicht ausgeführt`);
const words = (c) => KINDS.filter(([k]) => c[k]).map(([k, n]) => `${c[k]} ${n}`).join(', ');

/** live: Ansicht im Cockpit, lädt sich selbst neu. Die heruntergeladene Datei bleibt ein fester Stand. */
export function stakeholderReport(project, { live = false } = {}) {
  const s = summarize(project);
  const now = { passed: s.passed, flaky: s.flaky, failed: s.failed, open: s.notRun, total: s.total };
  const rank = { hoch: 0, mittel: 1, niedrig: 2 };
  const open = project.findings.filter((f) => f.status !== 'geschlossen').sort((a, b) => rank[a.severity] - rank[b.severity]);
  const active = project.cases.filter((c) => c.status !== 'abgelehnt');
  const rejected = project.cases.length - active.length;
  const runs = project.runs.filter((r) => r.status !== 'laeuft').slice(-10).reverse().map((r) => ({ r, c: countRun(r) }));
  const widest = Math.max(1, ...runs.map((x) => x.c.total));
  const img = (f) => {
    const file = path.join(dirOf(project.id), 'laeufe', evidenceRun(project, f), 'bilder', path.basename(f.image ?? ''));
    return f.image && fs.existsSync(file) ? `<img alt="Bildschirmfoto zu ${h(f.id)}" src="data:image/jpeg;base64,${fs.readFileSync(file).toString('base64')}">` : '';
  };
  const hints = [
    s.running && `Lauf ${s.running} ist gerade unterwegs. Seine Ergebnisse erscheinen hier, sobald er beendet ist.`,
    s.incomplete && `Der letzte Lauf ${s.incomplete.runId} wurde ${s.incomplete.status} und lieferte nicht alle Ergebnisse.`,
    s.older && `${s.older === 1 ? 'Ein Ergebnis stammt' : `${s.older} Ergebnisse stammen`} aus einem früheren Lauf als ${s.asOf.runId}. Die Tabelle am Ende nennt den Lauf je Testfall.`,
  ].filter(Boolean);
  const riskRow = (c) => {
    const mine = active.filter((x) => x.riskId === c.riskId);
    const n = (st) => mine.filter((x) => x.last?.status === st).length;
    const k = { passed: n('bestanden'), flaky: n('instabil'), failed: n('fehlgeschlagen'), open: mine.filter((x) => !x.last).length, total: mine.length };
    return `<tr><td>${h(c.riskId)} ${h(c.title)}</td><td>${riskLabel(c.level)}</td><td class="wide">${k.total ? `${bar(k)}<span class="muted">${words(k)}</span>` : '<strong>Nicht geprüft</strong>, kein Testfall'}</td></tr>`;
  };
  return `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${live ? `<meta http-equiv="refresh" content="${s.running ? 5 : 20}">` : ''}<title>Testbericht ${h(project.name)}</title>
<style>body{font:16px/1.55 system-ui,sans-serif;max-width:860px;margin:40px auto;padding:0 20px;color:#1d1d1f;background:#fff}h1{font-size:28px;margin:0 0 4px}h2{margin-top:36px;font-size:20px}.muted{color:#5f6368;font-size:14px}table{border-collapse:collapse;width:100%}td,th{text-align:left;padding:8px 10px 8px 0;border-bottom:1px solid #ddd;vertical-align:top}th{font-size:14px;color:#5f6368;font-weight:600}.wide{width:42%}.big{font-size:21px;font-weight:600;margin:24px 0 8px}.num{font-size:44px;font-weight:650;line-height:1.1;margin:20px 0 10px}.num small{font-size:17px;font-weight:400;color:#5f6368}.bar{display:flex;gap:2px;height:12px;margin:6px 0 4px}.bar i{display:block;min-width:3px;border-radius:2px}.main .bar{height:20px}.key{display:flex;flex-wrap:wrap;gap:6px 22px;margin:10px 0}.mark{display:inline-block;width:18px;height:18px;line-height:15px;text-align:center;border:2px solid #c4c7cc;border-radius:50%;font-size:12px;font-weight:700;box-sizing:border-box}.hint{border-left:4px solid #fbb315;padding:4px 14px;margin:18px 0;background:#fff8e6}img{max-width:100%;border:1px solid #ccc;border-radius:6px;margin-top:8px}article{border-top:1px solid #ddd;padding:14px 0}.scroll{overflow-x:auto}.group td{background:#f3f4f6;padding-left:10px}*{print-color-adjust:exact;-webkit-print-color-adjust:exact}@media print{article,tr{break-inside:avoid}}</style></head><body>
<h1>Testbericht: ${h(project.name)}</h1><p class="muted">${h(project.baseUrl)} · ${s.asOf ? `Stand ${date(s.asOf.at)}, Lauf ${h(s.asOf.runId)}` : 'noch kein Ergebnis'}</p>
<p class="big">${h(headline(s, project))}</p>
${hints.length ? `<div class="hint">${hints.map((x) => `<p>${h(x)}</p>`).join('')}</div>` : ''}
<section class="main"><p class="num">${s.passed} <small>von ${s.total} Testfällen bestanden</small></p>${bar(now)}
<div class="key">${KINDS.map((k) => `<span><span class="mark" style="border-color:${k[3]}">${k[2]}</span> ${now[k[0]]} ${k[1]}</span>`).join('')}</div></section>
<h2>Welche Risiken sind geprüft?</h2><div class="scroll"><table><tr><th>Risiko</th><th>Stufe</th><th>Ergebnis der Testfälle</th></tr>${s.coverage.map(riskRow).join('')}</table></div>
<h2>Verlauf der Läufe</h2>${runs.length ? `<p class="muted">Die letzten ${runs.length === 1 ? 'Ergebnisse' : `${runs.length} Läufe, neuester zuerst`}. Die Länge zeigt die Zahl der Testfälle.</p><div class="scroll"><table><tr><th>Lauf</th><th>Beginn</th><th>Ergebnis</th></tr>${runs.map(({ r, c }) => `<tr><td>${h(r.id)}<br><span class="muted">${h(r.kind)}${r.status === 'fertig' ? '' : `, ${h(r.status)}`}</span></td><td>${date(r.startedAt)}</td><td class="wide">${bar(c, widest)}<span class="muted">${words(c)}</span></td></tr>`).join('')}</table></div>` : '<p>Noch kein Lauf.</p>'}
<h2>Offene Abweichungen</h2>${open.map((f) => `<article><strong>${h(f.id)} ${h(f.title)}</strong><br><span class="muted">Risikostufe ${h(f.severity)} · ${f.cause ? `eingeordnet als ${h(f.cause)}` : 'noch nicht eingeordnet'}${f.retestPassed ? ' · letzter Nachtest bestanden' : ''}</span>${f.error ? `<p>${h(plainError(f.error))}.</p>` : ''}${f.note ? `<p>${h(f.note)}</p>` : ''}${img(f)}</article>`).join('') || '<p>Keine.</p>'}${s.closed ? `<p class="muted">${s.closed === 1 ? 'Eine Abweichung ist' : `${s.closed} Abweichungen sind`} bereits geschlossen.</p>` : ''}
<h2>Endekriterien</h2><ul>${s.exit.map((e) => `<li>${e.met ? 'Erfüllt' : 'Nicht erfüllt'}: ${h(e.text)}</li>`).join('')}</ul>
<h2>Nicht getestet</h2><ul>${s.untested.map((c) => `<li>${h(c.riskId)} ${h(c.title)}: ${c.cases ? 'noch kein Ergebnis' : 'kein Testfall'}</li>`).join('')}${(project.plan?.notInScope ?? []).map((x) => `<li>${h(x)}</li>`).join('')}${project.risks.filter((r) => !r.included).map((r) => `<li>Aus dem Umfang genommen: ${h(r.title)}</li>`).join('')}${rejected ? `<li>${rejected === 1 ? 'Ein abgelehnter Testfall' : `${rejected} abgelehnte Testfälle`}</li>` : ''}</ul>
<h2>Alle Testfälle</h2><div class="scroll"><table><tr><th>Testfall</th><th>Letztes Ergebnis</th><th>Aus Lauf</th></tr>${s.coverage.map((r) => `<tr class="group"><td colspan="3"><strong>${h(r.riskId)} ${h(r.title)}</strong> <span class="muted">Risikostufe ${riskLabel(r.level)}</span></td></tr>${active.filter((c) => c.riskId === r.riskId).map((c) => `<tr><td>${h(c.id)} ${h(c.title)}</td><td>${mark(KIND_OF[c.last?.status])}</td><td>${c.last ? `${h(c.last.runId)}<br><span class="muted">${date(c.last.at)}</span>` : ''}</td></tr>`).join('') || '<tr><td colspan="3">Kein Testfall</td></tr>'}`).join('')}</table></div>
<p class="muted">Bestandene Tests belegen nicht, dass die Website fehlerfrei ist. Eine Freigabeentscheidung trifft der Mensch. Erstellt mit dem QA-Cockpit am ${date(Date.now())}.</p></body></html>`;
}
