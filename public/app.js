// Oberfläche ohne Build-Schritt. Texte fremder Websites werden immer mit esc() ausgegeben.
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const date = (d) => new Date(d).toLocaleString('de-DE', { dateStyle: 'medium', timeStyle: 'short' });
const lvl = (n) => (n >= 6 ? 'hoch' : n >= 3 ? 'mittel' : 'niedrig');
const lvlTag = (n) => `<span class="tag ${n >= 6 ? 'bad' : n >= 3 ? 'warn' : ''}">${lvl(n)} (${n})</span>`;
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

const S = { status: null, projects: [], p: null, id: null, tab: 'uebersicht', headed: false, audit: null, agents: null, defs: null, skills: [], skill: null, preview: {}, task: { text: '', useAi: null }, filter: 'alle' };
const TABS = [['uebersicht', 'Übersicht'], ['agenten', 'Agenten'], ['testplan', 'Testplan'], ['testfaelle', 'Testfälle'], ['laeufe', 'Läufe'], ['abweichungen', 'Abweichungen'], ['bericht', 'Bericht'], ['protokoll', 'Protokoll'], ['einstellungen', 'Einstellungen']];

async function api(method, url, body) {
  const r = await fetch(`/api${url}`, { method, headers: { 'content-type': 'application/json', 'x-qa-cockpit': '1' }, body: body ? JSON.stringify(body) : undefined });
  const j = await r.json().catch(() => ({ error: 'Das Cockpit antwortet nicht.' }));
  if (!r.ok) throw new Error(j.error);
  return j;
}
let toastTimer;
function toast(text, good) { const t = $('#toast'); t.textContent = text; t.className = good ? 'good' : ''; t.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, 6000); }

let AGENT = {}; // id → Name, kommt aus den agent.json-Dateien
async function loadDefs() { S.defs = await api('GET', '/agents'); AGENT = Object.fromEntries(S.defs.agents.map((a) => [a.id, a.name])); }

const busy = () => !!S.status?.job;
const mine = () => S.status?.job?.projectId === S.id;
const waiting = () => S.p?.cases.filter((c) => c.status === 'wartet').length ?? 0;
const openProposals = () => S.p?.tasks.flatMap((t) => t.proposals).filter((v) => v.status === 'offen').length ?? 0;
const toCheck = () => S.p?.findings.filter((f) => f.status !== 'geschlossen' && !f.cause).length ?? 0;
const file = (rel) => `/files/${encodeURIComponent(S.id)}/${rel}`;
const reportUrl = (rel) => `http://${location.hostname}:${S.status.reportPort}/${encodeURIComponent(S.id)}/${rel}`;

let loadNr = 0;
/** Lädt erst alles und übernimmt es dann auf einmal. Überholt ein neuerer Aufruf, wird der ältere verworfen. */
async function load() {
  const nr = ++loadNr;
  const projects = await api('GET', '/projects');
  if (nr !== loadNr) return;
  S.projects = projects;
  if (S.id && !S.projects.some((p) => p.id === S.id)) S.id = null;
  const { id, tab } = S;
  const p = id ? await api('GET', `/projects/${id}`) : null;
  let extra = {};
  if (tab === 'agenten' && id) { await loadDefs(); const [agents, skills] = await Promise.all([api('GET', `/projects/${id}/agents`), api('GET', '/skills')]); extra = { agents, skills }; }
  if (tab === 'protokoll' && id) extra = { audit: await api('GET', `/projects/${id}/audit`) };
  if (nr === loadNr) Object.assign(S, { p }, extra);
}
async function refresh() { await load(); render(); }

function navigate(id, tab = 'uebersicht') {
  const h = id ? `#/${id}/${tab}` : '#/neu';
  if (location.hash === h) return refresh();
  location.hash = h;
}
async function route() {
  const [, id, tab] = location.hash.split('/');
  const next = id && id !== 'neu' ? decodeURIComponent(id) : null;
  // Rückfragen und Filter gelten nur für das Projekt, in dem sie entstanden sind.
  S.confirmDelete = false;
  S.confirmSkill = null;
  if (next !== S.id) { S.task = { text: '', useAi: null }; S.filter = 'alle'; S.p = null; S.agents = null; S.audit = null; }
  S.id = next;
  S.tab = TABS.some((t) => t[0] === tab) ? tab : 'uebersicht';
  await refresh();
  window.scrollTo(0, 0);
}

// ---------- Rahmen ----------
function renderTop() {
  const counts = { testfaelle: waiting() + openProposals(), abweichungen: toCheck(), testplan: S.p?.phase === 'plan' ? 1 : 0 };
  $('#top').innerHTML = `<div class="bar"><strong>QA-Cockpit</strong>
    ${S.projects.length ? `<select id="project" aria-label="Projekt">${S.id ? '' : '<option value="">Projekt wählen</option>'}${S.projects.map((p) => `<option value="${esc(p.id)}" ${p.id === S.id ? 'selected' : ''}>${esc(p.name)} · ${date(p.createdAt)}</option>`).join('')}</select>` : ''}
    ${S.p ? `<a href="${esc(S.p.baseUrl)}" target="_blank" rel="noreferrer noopener">Website öffnen</a>` : ''}
    <button data-do="new" ${S.id ? '' : 'hidden'}>Neue Website testen</button></div>
    ${S.p ? `<nav aria-label="Bereiche">${TABS.map(([k, n]) => `<button data-tab="${k}" ${k === S.tab ? 'aria-current="page"' : ''}>${n}${counts[k] ? `<span class="count">${counts[k]}</span>` : ''}</button>`).join('')}</nav>` : ''}`;
}
function renderStrip() {
  const s = S.status;
  if (!s?.job) { $('#strip').innerHTML = ''; return; }
  const paused = s.state === 'pausiert';
  const other = S.projects.find((p) => p.id === s.job.projectId && p.id !== S.id);
  $('#strip').innerHTML = `<div class="${paused ? 'paused' : ''}"><span class="dot ${paused ? 'pause' : 'on'}"></span>
    <span class="txt"><strong>${s.state === 'gestoppt' ? 'Wird gestoppt' : paused ? 'Pausiert' : esc(AGENT[s.live.agent] ?? 'Agent')}</strong> ${esc([s.live.caseId, s.live.action].filter(Boolean).join(' · '))}${other ? ` <span class="muted">(${esc(other.name)})</span>` : ''}</span>
    <button data-do="${paused ? 'resume' : 'pause'}" ${s.state === 'gestoppt' ? 'disabled' : ''}>${paused ? 'Fortsetzen' : 'Pause'}</button>
    <button class="danger" data-do="stop" ${s.state === 'gestoppt' ? 'disabled' : ''}>Stopp</button></div>`;
}

// ---------- Neues Projekt ----------
function viewNew() {
  const ai = S.status?.ai;
  return `<h1>Welche Website möchtest du testen?</h1><p class="muted">Das Cockpit sieht sich die Website zuerst nur lesend an. Danach entscheidest du über Testplan und Testfälle.</p>
  <form class="card" id="new-form" style="margin-top:18px">
    <label class="f" for="url" style="margin-top:0">Adresse</label>
    <div class="row"><input id="url" name="url" style="flex:1;min-width:240px" placeholder="https://www.beispiel.de" autocomplete="off" spellcheck="false" required><button type="button" data-do="demo">Übungsseite eintragen</button></div>
    <label class="c"><input type="checkbox" name="permission"><span>Ich darf diese Website testen: Sie gehört mir, der Betreiber hat zugestimmt oder sie ist eine öffentliche Übungsseite.</span></label>
    <label class="f" for="maxPages">Wie viele Seiten höchstens ansehen?</label>
    <select id="maxPages" name="maxPages"><option>1</option><option>3</option><option selected>5</option><option>10</option><option>20</option></select>
    <label class="f" for="requirements">Was soll die Website können? <span class="muted">(freiwillig)</span></label>
    <textarea id="requirements" name="requirements" placeholder="Zum Beispiel: Kunden melden sich an und sehen ihre Bestellungen."></textarea>
    <p class="small muted">Steht als Testbasis im Plan.${ai?.configured ? ' Die KI leitet daraus Risiken und Testfälle ab.' : ' Für Testfälle wird es nur mit eingerichteter KI ausgewertet.'}</p>
    <details><summary>Testzugang und weitere Einstellungen</summary>
      <p class="small muted" style="margin-top:12px">Nur ein Testkonto verwenden, kein persönliches. Die Daten bleiben im Arbeitsspeicher und gehen beim Beenden verloren.</p>
      <div class="row"><div><label class="f" for="username">Test-Benutzername</label><input id="username" name="username" autocomplete="off"></div><div><label class="f" for="password">Test-Passwort</label><input id="password" name="password" type="password" autocomplete="new-password"></div></div>
      <label class="f" for="extraHosts">Weitere erlaubte Domains</label><input class="wide" id="extraHosts" name="extraHosts" placeholder="shop.beispiel.de, login.beispiel.de">
      <label class="c"><input type="checkbox" name="rejectCookies" checked><span>Cookie-Banner automatisch ablehnen</span></label>
    </details>
    <label class="c"><input type="checkbox" name="useAi" ${ai?.configured ? '' : 'disabled'}><span>KI verwenden (${esc(ai?.model)}) <span class="muted">${ai?.configured ? 'Zwei kostenpflichtige Anfragen, Probeläufe kommen dazu. Texte und Feldnamen der Website gehen an Anthropic.' : 'Nicht eingerichtet. Ohne KI arbeiten die Agenten mit festen Regeln. Anleitung in der README.'}</span></span></label>
    <button class="primary" ${busy() ? 'disabled' : ''}>Website ansehen</button>${busy() ? ' <span class="muted">Es läuft noch ein Agent.</span>' : ''}
  </form>`;
}

// ---------- Übersicht ----------
function nextStep(p) {
  if (busy() && mine()) return { h: { erkundung: 'Die Website wird angesehen.', testentwurf: 'Testfälle werden erstellt.', testlauf: 'Die Tests laufen.', auftrag: 'Testfälle zu deinem Auftrag werden entworfen.', probelauf: 'Ein Agent macht einen Probelauf.' }[S.status.job.type], t: 'Du kannst jederzeit pausieren oder stoppen.' };
  if (p.phase === 'neu' || p.phase === 'erkundung') return { h: 'Die Website wurde noch nicht angesehen.', t: '', b: '<button class="primary" data-do="explore">Erneut ansehen</button>' };
  if (p.phase === 'plan') return { h: 'Der Testplan wartet auf deine Freigabe.', t: `${plural(p.risks.length, 'Risiko', 'Risiken')} auf ${plural(p.plan.scope.length, 'Seite', 'Seiten')}.`, b: '<button class="primary" data-tab="testplan">Testplan prüfen</button>' };
  const ready = p.cases.filter((c) => c.status === 'freigegeben').length;
  const last = p.runs.at(-1);
  const stand = p.summary.asOf;
  const w = waiting();
  const run = `<label class="row small">Ausführung <select id="headed" aria-label="Ausführung"><option value="">Im Hintergrund</option><option value="1" ${S.headed ? 'selected' : ''}>Browser sichtbar</option></select></label><button class="primary" data-do="run" ${ready && !busy() ? '' : 'disabled'}>${ready} Tests starten</button>`;
  const wait = w ? ` ${plural(w, 'riskanter Testfall wartet', 'riskante Testfälle warten')} auf deine Entscheidung.` : '';
  if (!last) return { h: 'Die Testfälle sind bereit.', t: `${ready} sind freigegeben.${wait}`, b: run };
  if (!stand) return { h: p.headline, t: `Der letzte Lauf brachte kein Ergebnis.${wait}`, b: run };
  const age = (Date.now() - new Date(stand.at)) / 864e5;
  return { h: age > 7 ? 'Das letzte Ergebnis ist veraltet.' : p.headline, t: `Stand: ${date(stand.at)}, Lauf ${stand.runId}.${p.summary.older ? ` ${plural(p.summary.older, 'Ergebnis ist', 'Ergebnisse sind')} älter.` : ''}${wait}`, b: run, good: age <= 7 && p.summary.failed + p.summary.flaky === 0 && !p.summary.notRun };
}
/** Status und Kurztext je Agent, für Übersicht und Reiter „Agenten“. */
function agentInfo(p) {
  const live = mine() ? S.status.live : {};
  const paused = S.status.state === 'pausiert';
  const state = (a) => (mine() && live.agent === a ? (paused ? 'pause' : 'on') : { management: p.phase === 'plan' ? 'need' : p.phase === 'testfaelle' ? 'done' : '', design: waiting() ? 'need' : p.phase === 'testfaelle' ? 'done' : '', e2e: toCheck() ? 'need' : p.runs.length ? 'done' : '' }[a] ?? '');
  const text = { on: 'arbeitet', pause: 'pausiert', need: 'wartet auf dich', done: 'fertig', '': 'noch nicht dran' };
  const idleText = {
    management: p.plan ? `${plural(p.risks.length, 'Risiko', 'Risiken')} bewertet, Plan ${p.plan.approvedAt ? 'freigegeben' : 'noch nicht freigegeben'}.` : 'Sieht sich die Website an, bewertet Risiken und entwirft den Testplan.',
    design: p.cases.length ? `${p.cases.length} Testfälle, davon ${p.cases.filter((c) => c.control === 'riskant').length} riskant.` : 'Leitet aus Risiken Testfälle nach ISTQB-Verfahren ab.',
    e2e: p.runs.length ? `${plural(p.runs.length, 'Lauf', 'Läufe')}, ${plural(p.findings.filter((f) => f.status !== 'geschlossen').length, 'offene Abweichung', 'offene Abweichungen')}.` : 'Führt freigegebene Testfälle mit Playwright aus und sammelt Belege.',
  };
  return { live, state, text, idleText };
}
function viewOverview(p) {
  const n = nextStep(p);
  const s = p.summary;
  const live = mine() ? S.status.live : {};
  const { state, text } = agentInfo(p);
  const img = mine() && live.image ? live.image : p.runs.at(-1) ? null : p.exploration ? 'seiten/S1.jpg' : null;
  return `<section class="card row between"><div style="flex:1;min-width:260px"><h1>${esc(n.h)}</h1><p class="muted">${esc(n.t)}</p></div><div class="row">${n.b ?? ''}</div></section>
  ${s && p.cases.length ? `<div class="grid g4">
    <div class="card"><div>Bestanden</div><div class="num">${s.passed} von ${s.total}</div><div class="small muted">${plural(s.notRun, 'Testfall', 'Testfälle')} nicht ausgeführt</div></div>
    <div class="card"><div>Zu untersuchen</div><div class="num">${s.toCheck}</div><div class="small muted">fehlgeschlagen oder instabil, noch nicht eingeordnet</div></div>
    <div class="card"><div>Bekannte Fehler</div><div class="num">${s.known}</div><div class="small muted">der Website, noch offen</div></div>
    <div class="card"><div>Startseite</div><div class="num">${(p.exploration.pages[0].loadMs / 1000).toLocaleString('de-DE', { maximumFractionDigits: 1 })} s</div><div class="small muted">Antwort bei der Erkundung, Status ${p.exploration.pages[0].status}</div></div></div>` : ''}
  <section class="card row between">${Object.entries(AGENT).map(([a, name]) => { const st = state(a); return `<span class="row small" style="gap:7px"><span class="dot ${st}"></span><strong>${name}</strong> <span class="muted">${text[st]}</span></span>`; }).join('')}<button data-tab="agenten">Agenten ansehen</button></section>
  <div class="grid ${img && s?.coverage && p.cases.length ? 'g2' : ''}">
  ${s && p.cases.length ? `<section class="card"><h2>Risikoabdeckung</h2>${s.coverage.map((c) => `<div class="item"><div class="row between"><span style="flex:1;min-width:200px">${esc(c.riskId)} ${esc(c.title)}</span>${lvlTag(c.level)}</div><div class="row" style="margin-top:7px"><span class="meter" style="flex:1"><i class="p" style="width:${c.cases ? (c.passed / c.cases) * 100 : 0}%"></i><i class="x" style="width:${c.cases ? ((c.run - c.passed) / c.cases) * 100 : 0}%"></i></span><span class="small muted">${c.cases ? `${c.passed} von ${c.cases} bestanden${c.run < c.cases ? `, ${c.cases - c.run} nicht ausgeführt` : ''}` : 'kein Testfall'}</span></div></div>`).join('')}</section>` : ''}
  ${img ? `<section class="card"><h2>${mine() && live.image ? 'Letztes Browserbild' : 'Startseite bei der Erkundung'}</h2><img class="live" alt="Ansicht der getesteten Website" src="${file(img)}"></section>` : ''}</div>`;
}

// ---------- Agenten ----------
const EFFORT = { low: 'niedrig', medium: 'mittel', high: 'hoch' };
function agentSettings(p, def) {
  const own = S.agents?.[def.id];
  if (!own) return '';
  const c = own.config;
  const dis = busy() ? 'disabled' : '';
  const id = (k) => `cfg-${def.id}-${k}`;
  const usable = S.skills.filter((s) => !s.error);
  return `<details data-keep="cfg-${def.id}"><summary>Einstellungen${own.customized ? ' · eigene für dieses Projekt' : def.customized ? ' · angepasst für alle Projekte' : ''}</summary>
    <form data-config="${def.id}">${def.ai ? `<div class="row"><div><label class="f" for="${id('model')}">Modell</label><select id="${id('model')}" name="model"><option value="">Standard (${esc(S.defs.defaultModel)})</option>${S.defs.models.map((m) => `<option ${m === c.modelChoice ? 'selected' : ''}>${esc(m)}</option>`).join('')}</select></div>
      <div><label class="f" for="${id('effort')}">Aufwand</label><select id="${id('effort')}" name="effort">${S.defs.efforts.map((e) => `<option value="${e}" ${e === c.effort ? 'selected' : ''}>${EFFORT[e]}</option>`).join('')}</select></div></div>` : ''}
    ${Object.entries(def.limits).map(([k, l]) => `<label class="f" for="${id(k)}">${esc(l.label)} <span class="muted">(${l.min} bis ${l.max})</span></label><input id="${id(k)}" type="number" name="limit.${k}" min="${l.min}" max="${l.max}" value="${c.limits[k]}" required>`).join('')}
    ${def.ai ? `<p style="margin-top:14px">Skills <span class="muted">(höchstens 5, wirken nur mit KI)</span></p>${usable.map((s) => `<label class="c"><input type="checkbox" name="skill" value="${esc(s.name)}" ${c.skills.includes(s.name) ? 'checked' : ''}><span>${esc(s.name)} <span class="small muted">${esc(s.description)}</span></span></label>`).join('')}${c.missingSkills.length ? `<p class="small">Nicht mehr vorhanden: ${esc(c.missingSkills.join(', '))}</p>` : ''}` : ''}
    <div class="row" style="margin-top:14px"><button value="project" ${dis}>Für dieses Projekt speichern</button><button value="global" ${dis}>Für alle Projekte speichern</button>${own.customized ? `<button type="button" data-do="cfg-reset" data-id="${def.id}" data-scope="project" ${dis}>Eigene Einstellungen des Projekts entfernen</button>` : def.customized ? `<button type="button" data-do="cfg-reset" data-id="${def.id}" data-scope="global" ${dis}>Auf Standard zurücksetzen</button>` : ''}</div>
    <p class="small muted">Einstellungen eines Projekts gehen vor. Rechte und Freigaberegeln sind fest.</p></form></details>`;
}
function agentTry(p, def) {
  const t = p.trials?.[def.id];
  const v = S.preview[`${p.id}/${def.id}`];
  return `<details data-keep="try-${def.id}"><summary>Vorschau und Probelauf</summary><p class="small muted">Es gelten die gespeicherten Einstellungen. Der Probelauf stellt eine kostenpflichtige KI-Anfrage und schickt Texte der Website an Anthropic. Übernommen wird nichts.</p>
    <div class="row"><button data-do="preview" data-id="${def.id}">Anfrage ansehen</button><button data-do="trial" data-id="${def.id}" ${busy() || !S.status.ai.configured ? 'disabled' : ''}>Probelauf starten</button>${S.status.ai.configured ? '' : '<span class="small muted">KI ist nicht eingerichtet.</span>'}</div>
    ${v ? `<h3>Vorgaben und Skills</h3><pre>${esc(v.system)}</pre><h3>Auftrag</h3><pre>${esc(v.prompt)}</pre>` : ''}
    ${t ? `<h3>Probelauf vom ${date(t.at)}</h3><p class="small muted">${esc(t.config)}</p>${t.items.map((x) => `<div class="item">${esc(x.title)}<div class="small muted">${esc(x.detail)}</div></div>`).join('') || '<p>Keine Vorschläge.</p>'}${t.rejected.map((x) => `<div class="item"><span class="tag bad">verworfen</span> ${esc(x.title)}<div class="small muted">${esc(x.reason)}</div></div>`).join('')}` : ''}</details>`;
}
function viewSkills() {
  const e = S.skill;
  const dis = busy() ? 'disabled' : '';
  const usedBy = (n) => S.defs.agents.filter((a) => S.agents?.[a.id]?.config.skills?.includes(n)).map((a) => a.name);
  return `<section class="card" id="skills"><div class="row between"><h2 style="margin:0">Skills</h2><button data-do="skill-new" ${dis}>Neuer Skill</button></div>
    <p class="muted">Ein Skill ist eine fachliche Anleitung für die KI. Zugeordnet wird er in den Einstellungen eines Agenten.</p>
    ${e ? `<form id="skill-form" class="card" style="margin-top:14px"><h3 style="margin-top:0">${e.isNew ? 'Neuer Skill' : `${esc(e.name)} bearbeiten`}</h3>
      ${e.isNew ? `<label class="f" for="skill-name">Name</label><input id="skill-name" name="name" value="${esc(e.name)}" placeholder="zum-beispiel-so" maxlength="64" pattern="[a-z0-9]+(-[a-z0-9]+)*" title="Kleinbuchstaben, Ziffern und einzelne Bindestriche" autocomplete="off" required>` : ''}
      <label class="f" for="skill-desc">Wofür ist er da?</label><input class="wide" id="skill-desc" name="description" value="${esc(e.description)}" maxlength="300" autocomplete="off" required>
      <label class="f" for="skill-body">Anleitung für die KI</label><textarea id="skill-body" name="body" maxlength="8000" style="min-height:220px" required>${esc(e.body)}</textarea>
      <p class="small muted">Kurz und konkret. Keine Zugangsdaten eintragen, der Text geht an Anthropic.</p>
      <div class="row"><button class="primary" ${dis}>Skill speichern</button><button type="button" data-do="skill-cancel">Abbrechen</button></div></form>` : ''}
    ${S.skills.map((s) => { const u = usedBy(s.name); return `<div class="item"><div class="row between"><div style="flex:1;min-width:240px"><strong>${esc(s.name)}</strong> <span class="tag">${esc(s.source)}</span>${s.error ? ` <span class="tag bad">fehlerhaft</span><div class="small">${esc(s.error)}</div>` : `<div class="small muted">${esc(s.description)}${u.length ? ` · Hier genutzt von ${esc(u.join(', '))}` : ''}</div>`}</div>
      <div class="row">${s.error ? '' : `${s.source === 'eigener' ? `<button data-do="skill-edit" data-id="${esc(s.name)}" ${dis}>Bearbeiten</button>` : ''}<button data-do="skill-copy" data-id="${esc(s.name)}" ${dis}>Kopieren</button>`}${s.source === 'eigener' ? `<button class="danger" data-do="skill-delete" data-id="${esc(s.name)}" ${dis}>${S.confirmSkill === s.name ? 'Wirklich löschen' : 'Löschen'}</button>` : ''}</div></div>
      ${s.error ? '' : `<details data-keep="skill-${esc(s.name)}"><summary class="small">Anleitung</summary><pre>${esc(s.body)}</pre></details>`}</div>`; }).join('')}</section>`;
}
function editSkill(skill) { S.skill = skill; S.confirmSkill = null; render(); $('#skill-form').scrollIntoView({ block: 'center' }); $(skill.isNew ? '#skill-name' : '#skill-desc').focus(); return 'keep'; }
function viewAgents(p) {
  const { live, state, text, idleText } = agentInfo(p);
  const ai = S.status.ai;
  const fixed = p.phase === 'testfaelle';
  const kiPart = (def) => {
    const a = def.id;
    if (!def.ai) return '<p>Arbeitet immer mit festen Regeln, ohne KI.</p>';
    const on = p.aiAgents[a];
    const u = p.ai.by?.[a];
    const hint = fixed ? 'Nicht mehr änderbar, weil die Testfälle schon feststehen.' : !ai.configured ? 'KI ist nicht eingerichtet. Anleitung in der README.' : `${def.ai.hint} Kostenpflichtig, Texte der Website gehen an Anthropic.`;
    return `<label class="c"><input type="checkbox" data-agent-ai="${a}" ${on ? 'checked' : ''} ${busy() || fixed || (!ai.configured && !on) ? 'disabled' : ''}><span>KI verwenden</span></label><p class="small muted">${hint}</p>
      <p class="small">${u ? `${plural(u.calls, 'Anfrage', 'Anfragen')}, ${u.input.toLocaleString('de-DE')} Token Eingabe, ${u.output.toLocaleString('de-DE')} Token Ausgabe.` : p.ai.calls && !p.ai.by ? 'Verbrauch wurde in diesem Projekt noch nicht je Agent gezählt.' : 'Noch keine KI-Anfrage.'}</p>`;
  };
  return `${S.defs.problems.map((x) => `<section class="card notice err"><p>${esc(x)}</p></section>`).join('')}${S.defs.agents.map((def) => {
    const { id: a, name } = def;
    const st = state(a);
    const log = S.agents?.[a] ?? { recent: [], blocked: 0 };
    const active = mine() && live.agent === a;
    return `<section class="card agent"><div class="row between"><h2 style="margin:0">${name}</h2><span class="row small muted" style="gap:7px"><span class="dot ${st}"></span>${text[st]}</span></div>
    ${active ? `<p>${esc([live.caseId, live.action].filter(Boolean).join(' · '))}</p>${live.title ? `<p class="small muted">${esc(live.title)}</p>` : ''}${live.next ? `<p class="small muted">Danach: ${esc(live.next)}</p>` : ''}` : `<p class="muted">${idleText[a] ?? ''}</p>`}
    <div class="row">${st === 'need' ? `<button class="primary" data-tab="${def.todo.tab}">${esc(def.todo.label)}</button>` : ''}${a === 'management' && p.phase === 'plan' && !busy() ? '<button data-do="explore">Neu erkunden</button><span class="small muted">Ersetzt Risiken und Testplan.</span>' : ''}</div>
    <div class="grid g2" style="margin:12px 0 0"><div><h3>Darf</h3><p>${esc(def.may)}</p><h3>Darf nie</h3><p>${esc(def.never)}</p></div><div><h3>KI</h3>${kiPart(def)}</div></div>
    ${a === 'design' && p.phase === 'testfaelle' ? `<details data-keep="task-agent"><summary>Auftrag geben</summary>${taskForm(p)}</details>` : ''}${agentSettings(p, def)}${def.ai && p.exploration ? agentTry(p, def) : ''}
    <details data-keep="agent-${a}"><summary>Letzte Aktivitäten · ${plural(log.blocked, 'gesperrte Aktion', 'gesperrte Aktionen')}</summary>${log.recent.map((e) => `<div class="item"><div class="row between"><span style="flex:1;min-width:220px;overflow-wrap:anywhere">${esc(e.action)}<span class="small muted"> ${esc([e.ref, e.detail].filter(Boolean).join(' · '))}</span></span><span class="small muted">${date(e.time)}</span><span class="tag ${AUDIT_TAG[e.status] ?? ''}">${esc(e.status)}</span></div></div>`).join('') || '<p class="muted">Noch keine Aktivität.</p>'}<button data-tab="protokoll">Ganzes Protokoll</button></details></section>`;
  }).join('')}${viewSkills()}`;
}

// ---------- Testplan ----------
function viewPlan(p) {
  if (!p.plan) return empty('Der Testplan entsteht, sobald die Website angesehen wurde.');
  const edit = p.phase === 'plan' && !busy();
  const sel = (r, k, label) => (edit ? `<select data-risk="${r.id}" data-key="${k}" aria-label="${label} für ${r.id}">${[1, 2, 3].map((n) => `<option ${n === r[k] ? 'selected' : ''}>${n}</option>`).join('')}</select>` : r[k]);
  return `<section class="card row between"><div style="flex:1;min-width:260px"><h1>${p.plan.approvedAt ? 'Der Testplan ist freigegeben.' : 'Passt dieser Testplan?'}</h1><p class="muted">${p.plan.approvedAt ? `Freigegeben am ${date(p.plan.approvedAt)}.` : 'Mit der Freigabe dürfen harmlose Tests laufen. Riskante Testfälle bekommst du danach einzeln vorgelegt.'}</p></div>${edit ? '<button class="primary" data-do="approve-plan">Testplan freigeben</button>' : ''}</section>
  ${p.ai.notes.length ? `<section class="card notice">${p.ai.notes.map((x) => `<p>${esc(x)}</p>`).join('')}</section>` : ''}
  <section class="card"><h2>Produktrisiken</h2><div class="scroll"><table><tr><th>Im Umfang</th><th>Risiko</th><th>Eintritt</th><th>Auswirkung</th><th>Stufe</th></tr>
  ${p.risks.map((r) => `<tr><td>${edit ? `<input type="checkbox" data-risk="${r.id}" data-key="included" aria-label="${r.id} im Umfang" ${r.included ? 'checked' : ''}>` : r.included ? 'ja' : 'nein'}</td><td>${esc(r.id)} ${esc(r.title)} ${r.source === 'KI' ? '<span class="tag">KI</span>' : ''}<div class="small muted">${esc(r.why)}</div></td><td>${sel(r, 'likelihood', 'Eintritt')}</td><td>${sel(r, 'impact', 'Auswirkung')}</td><td>${lvlTag(r.likelihood * r.impact)}</td></tr>`).join('')}</table></div><p class="small muted">Stufe ist Eintritt mal Auswirkung, jeweils von 1 bis 3. Hohe Risiken werden zuerst getestet.</p></section>
  <div class="grid g2"><section class="card"><h2>Umfang</h2><ul>${p.exploration.pages.map((x) => `<li>${esc(x.path)} <span class="muted">${esc(x.title)}</span></li>`).join('')}</ul><h3>Nicht im Umfang</h3><ul class="muted">${p.plan.notInScope.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>${p.exploration.robotsForbidsStart ? '<p class="small">Hinweis: robots.txt bittet automatische Besucher, die Startseite nicht aufzurufen.</p>' : ''}</section>
  <section class="card"><h2>Vorgehen</h2><p>${esc(p.plan.approach)}</p><h3>Testbasis</h3><p style="white-space:pre-wrap">${esc(p.plan.basis)}</p><h3>Eingangskriterien</h3><ul>${p.plan.entry.map((x) => `<li>${esc(x)}</li>`).join('')}</ul><h3>Endekriterien</h3><ul>${p.plan.exit.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></section></div>`;
}

// ---------- Testfälle ----------
const RES = { bestanden: 'ok', fehlgeschlagen: 'bad', instabil: 'warn' };
function taskForm(p) {
  if (p.phase !== 'testfaelle') return '';
  const ai = S.status.ai.configured;
  return `<form id="task-form"><label class="f" for="task-text">Was soll zusätzlich getestet werden?</label><textarea id="task-text" name="text" minlength="5" maxlength="2000" placeholder="Zum Beispiel: Prüfe die Anmeldung und die Darstellung auf dem Tablet." required>${esc(S.task.text)}</textarea>
    <label class="c"><input type="checkbox" name="useAi" ${ai && (S.task.useAi ?? p.aiAgents.design) ? 'checked' : ''} ${ai ? '' : 'disabled'}><span>KI verwenden <span class="muted">${ai ? 'Eine kostenpflichtige Anfrage. Auftrag und Texte der Website gehen an Anthropic.' : `Nicht eingerichtet. Ohne KI erkennt der Agent diese Themen: ${esc(S.status.taskTopics.join(', '))}.`}</span></span></label>
    <button class="primary" ${busy() ? 'disabled' : ''}>Testfälle vorschlagen</button> <span class="small muted">Es wird nichts ausgeführt. Keine Zugangsdaten eintragen.</span></form>`;
}
function taskCard(p, t, latest) {
  const left = t.proposals.filter((v) => v.status === 'offen');
  const rec = left.filter((v) => v.recommended);
  const dis = busy() ? 'disabled' : '';
  const all = (list, decision, label, primary) => (list.length ? `<button ${primary ? 'class="primary"' : ''} data-do="proposal" data-task="${t.id}" data-ids="${list.map((v) => v.id).join(',')}" data-decision="${decision}" ${dis}>${label}</button>` : '');
  return `<details data-keep="task-${t.id}" ${latest || left.length ? 'open' : ''}><summary>${t.id} · ${esc(t.text.length > 90 ? `${t.text.slice(0, 90)} …` : t.text)}${left.length ? ` · ${left.length} offen` : ''}</summary>
    <p class="small muted">${date(t.at)} · ${t.source === 'KI' ? 'mit KI' : 'mit festen Regeln'}</p>${t.note ? `<p class="small">${esc(t.note)}</p>` : ''}
    <h3>Empfehlung</h3><p style="white-space:pre-wrap">${esc(t.recommendation)}</p>
    ${t.openPoints.length ? `<h3>Offene Punkte</h3><ul>${t.openPoints.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
    ${left.length > 1 ? `<div class="row" style="margin:12px 0">${all(rec, 'uebernehmen', `${plural(rec.length, 'empfohlenen', 'empfohlene')} übernehmen`, true)}${all(left, 'uebernehmen', `Alle ${left.length} übernehmen`)}${all(left, 'verwerfen', 'Alle verwerfen')}</div>` : ''}
    ${t.proposals.map((v) => `<div class="item"><div class="row between"><div style="flex:1;min-width:260px"><strong>${v.id}</strong> ${esc(v.case.title)} ${v.recommended ? '<span class="tag ok">empfohlen</span>' : ''}<div class="small muted">${esc(v.case.riskId)} · ${esc(v.case.technique)} · ${esc(v.reason)}</div></div>
      <div class="row"><span class="tag ${v.control === 'riskant' ? 'warn' : ''}">${v.control}</span>${v.status === 'offen' ? all([v], 'uebernehmen', 'Übernehmen') + all([v], 'verwerfen', 'Verwerfen') : `<span class="tag">${v.status === 'uebernommen' ? `übernommen als ${v.caseId}` : 'verworfen'}</span>`}</div></div>
      <details data-keep="task-${t.id}-${v.id}"><summary class="small">Schritte und erwartetes Ergebnis</summary><p class="small muted">Testbedingung: ${esc(v.case.condition)}</p><ol>${v.stepTexts.map((x) => `<li>${esc(x)}</li>`).join('')}</ol><p>Erwartet:</p><ul>${v.expectedTexts.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></details></div>`).join('')}
    ${t.rejected.length ? `<p class="small muted">Von der Kontrollstelle verworfen: ${esc(t.rejected.map((x) => `${x.title} (${x.reason})`).join('; '))}</p>` : ''}</details>`;
}
function viewTasks(p) {
  if (p.phase !== 'testfaelle') return '';
  return `<section class="card" id="tasks"><h2>Auftrag geben</h2><p class="muted">Beschreibe in eigenen Worten, was noch getestet werden soll. Die Testfallerstellung macht Vorschläge und empfiehlt, womit du beginnst. Du entscheidest, was übernommen wird.</p>${taskForm(p)}
    ${[...p.tasks].reverse().map((t, i) => taskCard(p, t, i === 0)).join('')}</section>`;
}
function viewCases(p) {
  return viewTasks(p) + viewCaseList(p);
}
function viewCaseList(p) {
  if (!p.cases.length) return empty(p.phase === 'testfaelle' ? 'Zu den gewählten Risiken gibt es keine Testfälle.' : 'Testfälle entstehen nach der Freigabe des Testplans.');
  const w = p.cases.filter((c) => c.status === 'wartet');
  const item = (c, open) => `<div class="item"><div class="row between"><div style="flex:1;min-width:260px"><strong>${esc(c.id)}</strong> ${esc(c.title)} ${c.source === 'KI' ? '<span class="tag">KI</span>' : ''}<div class="small muted">${esc(c.riskId)} · ${esc(c.technique)}</div></div>
    <div class="row"><span class="tag ${c.control === 'riskant' ? 'warn' : ''}">${c.control}</span>${c.last ? `<span class="tag ${RES[c.last.status]}">${c.last.status}</span>` : ''}${c.status !== 'wartet' ? `<span class="tag">${c.status}</span>` : ''}
    ${c.status !== 'freigegeben' ? `<button data-do="case" data-id="${c.id}" data-decision="freigeben" ${busy() ? 'disabled' : ''}>Freigeben</button>` : ''}${c.status !== 'abgelehnt' ? `<button data-do="case" data-id="${c.id}" data-decision="ablehnen" ${busy() ? 'disabled' : ''}>Ablehnen</button>` : ''}</div></div>
    ${c.control === 'riskant' ? `<p class="small">${esc(c.controlReason)}</p>` : ''}
    <details ${open ? 'open' : ''} data-keep="${c.id}"><summary>Schritte und erwartetes Ergebnis</summary><p class="small muted">Testbedingung: ${esc(c.condition)}</p><ol>${c.stepTexts.map((x) => `<li>${esc(x)}</li>`).join('')}</ol><p>Erwartet:</p><ul>${c.expectedTexts.map((x) => `<li>${esc(x)}</li>`).join('')}</ul><button data-do="code" data-id="${c.id}">Playwright-Code zeigen</button><div id="code-${c.id}"></div></details></div>`;
  const rest = p.cases.filter((c) => c.status !== 'wartet' && (S.filter === 'alle' || c.riskId === S.filter));
  return `${w.length ? `<section class="card notice"><h1>${plural(w.length, 'riskanter Testfall braucht', 'riskante Testfälle brauchen')} deine Entscheidung.</h1><p class="muted">Sie senden etwas an die Website. Jeder läuft genau einmal je Testlauf, ohne automatische Wiederholung.</p>${w.map((c) => item(c, true)).join('')}</section>` : ''}
  <section class="card"><div class="row between"><h2>Alle entschiedenen Testfälle</h2><select id="filter" aria-label="Nach Risiko filtern"><option value="alle">Alle Risiken</option>${p.risks.filter((r) => r.included).map((r) => `<option value="${r.id}" ${S.filter === r.id ? 'selected' : ''}>${esc(r.id)} ${esc(r.title)}</option>`).join('')}</select></div>${p.risks.map((r) => { const own = rest.filter((c) => c.riskId === r.id); return own.length ? `<h3>${esc(r.id)} ${esc(r.title)} <span class="small muted">${plural(own.length, 'Testfall', 'Testfälle')}</span></h3>${own.map((c) => item(c)).join('')}` : ''; }).join('') || '<p class="muted">Keine Testfälle in dieser Auswahl.</p>'}</section>`;
}

// ---------- Läufe ----------
function viewRuns(p) {
  if (!p.runs.length) return empty('Noch kein Testlauf.');
  return [...p.runs].reverse().map((r, i) => { const v = Object.values(r.results); const c = (s) => v.filter((x) => x.status === s).length; return `<section class="card"><div class="row between"><div><h2 style="margin:0">${r.id} · ${esc(r.kind)}</h2><p class="muted">${date(r.startedAt)} · ${r.status === 'laeuft' ? 'läuft' : r.status} · ${c('bestanden')} bestanden, ${c('fehlgeschlagen')} fehlgeschlagen, ${c('instabil')} instabil${c('nicht ausgeführt') + c('abgebrochen') ? `, ${c('nicht ausgeführt') + c('abgebrochen')} nicht zu Ende` : ''}</p></div>${r.allure ? `<a class="btn" href="${reportUrl(`${r.id}/allure/index.html`)}" target="_blank" rel="noopener">Allure-Bericht öffnen</a>` : ''}</div>
  <details data-keep="${r.id}" ${i ? '' : 'open'}><summary>Schritte und Bilder</summary>${r.caseIds.map((id) => { const x = r.results[id]; const tc = p.cases.find((k) => k.id === id); return `<div class="item"><div class="row between"><span style="flex:1;min-width:220px">${id} ${esc(tc?.title)}</span>${x ? `<span class="small muted">${x.durationMs ? `${(x.durationMs / 1000).toLocaleString('de-DE', { maximumFractionDigits: 1 })} s` : ''}</span><span class="tag ${RES[x.status] ?? ''}">${esc(x.status)}</span>` : '<span class="tag">wartet</span>'}</div>${x?.status === 'abgebrochen' && x.error ? `<p class="small muted" style="overflow-wrap:anywhere">${esc(x.error)}</p>` : ''}${r.images[id]?.length ? `<details data-keep="${r.id}${id}"><summary class="small">${plural(r.images[id].length, 'Bild', 'Bilder')}</summary>${r.images[id].map((f) => `<img class="shot" loading="lazy" alt="Schritt aus ${id}" src="${file(`laeufe/${r.id}/bilder/${f}`)}">`).join('')}</details>` : ''}</div>`; }).join('')}</details></section>`; }).join('');
}

// ---------- Abweichungen ----------
const FS = { gefunden: 'gefunden', eingeordnet: 'eingeordnet', 'fix-pruefen': 'Fix prüfen', 'wieder-offen': 'wieder offen', geschlossen: 'geschlossen' };
function viewFindings(p) {
  if (!p.findings.length) return empty(p.runs.length ? 'Keine Abweichung gefunden.' : 'Abweichungen erscheinen nach dem ersten Testlauf.');
  const one = (f) => { const tc = p.cases.find((c) => c.id === f.caseId); const closed = f.status === 'geschlossen'; const dis = busy() ? 'disabled' : ''; return `<section class="card"><div class="row between"><h2 style="margin:0;flex:1;min-width:240px">${f.id} ${esc(f.title)}</h2><span class="tag">${FS[f.status]}</span><span class="tag ${f.severity === 'hoch' ? 'bad' : f.severity === 'mittel' ? 'warn' : ''}">Risiko ${f.severity}</span></div>
    ${f.retestPassed && !closed ? `<p><span class="tag ok">Nachtest bestanden</span> im Lauf ${f.lastRun}. Du kannst die Abweichung schließen.</p>` : ''}${f.flaky ? '<p>Beim ersten Versuch fehlgeschlagen, bei der Wiederholung bestanden.</p>' : ''}
    <div class="grid g2" style="margin:12px 0"><div><p class="small muted">Erwartet</p><ul>${tc.expectedTexts.map((x) => `<li>${esc(x)}</li>`).join('')}</ul><p class="small muted">Tatsächlich</p><p style="overflow-wrap:anywhere"><strong>${esc(f.plain)}</strong></p><details data-keep="e${f.id}"><summary>Technische Meldung</summary><pre>${esc(f.error)}</pre></details>
    <details data-keep="${f.id}"><summary>So lässt es sich nachstellen</summary><p class="small muted">${esc(f.url)}</p><ol>${tc.stepTexts.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></details></div>
    <div>${f.image ? `<img class="shot" alt="Bild beim Fehler" src="${file(`laeufe/${f.evidenceRun}/bilder/${f.image}`)}">` : ''}</div></div>
    ${f.repairView && !closed ? `<div class="card notice"><h3 style="margin-top:0">Reparaturvorschlag des E2E-Agenten</h3><p>Das Element wurde nicht gefunden. Möglicher Ersatz: „${esc(f.repairView.desc)}“</p><pre>- ${esc(f.repairView.from)}\n+ ${esc(f.repairView.to)}</pre><p class="small muted">Anhaltspunkte: ${esc(f.repairView.reasons.join(', '))}. Das erwartete Ergebnis bleibt unverändert.${f.repairView.ambiguous ? ' <strong>Achtung: Es gibt ein fast gleich gutes zweites Element.</strong>' : ''} Prüfe zuerst, ob das alte Element absichtlich fehlt.</p><div class="row"><button data-do="repair" data-id="${f.id}" data-decision="uebernehmen" ${dis}>Vorschlag übernehmen</button><button data-do="repair" data-id="${f.id}" data-decision="ablehnen" ${dis}>Ablehnen</button></div></div>` : ''}
    ${closed ? `<p class="muted">Eingeordnet als ${esc(f.cause)}.</p>` : `<div class="row"><label class="row small">Einordnung <select data-cause="${f.id}" ${dis}><option value="">${f.cause ? '' : `Bitte wählen (Verdacht: ${esc(f.suspect)})`}</option>${['Produktfehler', 'Testfehler', 'Umgebungsproblem', 'Duplikat'].map((c) => `<option ${f.cause === c ? 'selected' : ''}>${c}</option>`).join('')}</select></label>
    <button data-do="retest" data-id="${f.id}" ${dis}>Nachtest starten</button><button data-do="trace" data-id="${f.id}">Trace öffnen</button>${f.cause && f.status !== 'fix-pruefen' ? `<button data-do="fstatus" data-id="${f.id}" data-status="fix-pruefen" ${dis}>Fix prüfen</button>` : ''}<button data-do="fstatus" data-id="${f.id}" data-status="geschlossen" ${f.cause && !busy() ? '' : 'disabled'}>Schließen</button></div>
    <label class="f small" for="note-${f.id}">Notiz für den Bericht</label><textarea id="note-${f.id}" data-note="${f.id}" ${dis} style="min-height:44px">${esc(f.note)}</textarea>`}</section>`; };
  const order = (f) => (f.status === 'geschlossen' ? 9 : f.cause ? 5 : 0) + { hoch: 0, mittel: 1, niedrig: 2 }[f.severity];
  return [...p.findings].sort((a, b) => order(a) - order(b)).map(one).join('');
}

// ---------- Bericht, Protokoll, Einstellungen ----------
function viewReport(p) {
  if (!p.plan) return empty('Der Bericht entsteht nach der Erkundung.');
  const last = [...p.runs].reverse().find((r) => r.allure);
  return `<div class="grid g2"><section class="card"><h1>Für Stakeholder</h1><p class="muted">Mit Diagrammen zu Ergebnis, Risiken und Verlauf. „Ansehen“ aktualisiert sich selbst. „Herunterladen“ speichert den jetzigen Stand als einzelne Datei zum Verschicken.</p><p>${p.summary.asOf ? `Stand: ${date(p.summary.asOf.at)}, Lauf ${p.summary.asOf.runId}` : 'Noch kein Ergebnis.'}</p><div class="row"><a class="btn" href="${reportUrl('bericht.html')}" target="_blank" rel="noopener">Ansehen</a><a class="btn" href="${reportUrl('bericht.html?download=1')}">Herunterladen</a></div></section>
  <section class="card"><h2>Für die Entwicklung</h2><p class="muted">Alle technischen Schritte eines einzelnen Laufs in Allure.${last ? ` ${last.id} vom ${date(last.startedAt)} mit ${plural(last.caseIds.length, 'Testfall', 'Testfällen')}.` : ''}</p>${last ? `<a class="btn" href="${reportUrl(`${last.id}/allure/index.html`)}" target="_blank" rel="noopener">${last.id} öffnen</a>` : '<p>Noch kein Lauf.</p>'}</section></div>
  <section class="card"><h2>Endekriterien</h2>${p.summary.exit.map((e) => `<p><span class="tag ${e.met ? 'ok' : 'warn'}">${e.met ? 'erfüllt' : 'nicht erfüllt'}</span> ${esc(e.text)}</p>`).join('')}<p class="small muted">Ob die Website freigegeben wird, entscheidest du.</p></section>
  <section class="card"><h2>Rückverfolgbarkeit</h2><div class="scroll"><table><tr><th>Risiko</th><th>Testbedingung</th><th>Testfall</th><th>Ergebnis</th><th>Abweichung</th></tr>${p.risks.flatMap((r) => p.cases.filter((c) => c.riskId === r.id)).map((c) => `<tr><td>${c.riskId}</td><td>${esc(c.condition)}</td><td>${c.id}</td><td>${c.last ? `<span class="tag ${RES[c.last.status]}">${c.last.status}</span>` : `<span class="muted">${c.status === 'freigegeben' ? 'nicht ausgeführt' : c.status}</span>`}</td><td>${p.findings.filter((f) => f.caseId === c.id).map((f) => f.id).join(', ')}</td></tr>`).join('')}</table></div></section>`;
}
const AUDIT_TAG = { ok: '', erlaubt: 'ok', gesperrt: 'bad', fehler: 'bad', gestoppt: 'warn' };
function viewAudit() {
  const a = S.audit;
  if (!a) return '';
  return `<section class="card"><div class="row between"><h1>Protokoll</h1><a class="btn" href="/api/projects/${encodeURIComponent(S.id)}/audit.jsonl">Herunterladen</a></div><p class="muted">${a.check.ok ? `${a.check.count} Einträge, Kette unverändert.` : `<strong>Achtung: Eintrag ${a.check.line} wurde nachträglich verändert.</strong>`} Jede Aktion wird festgehalten, bevor sie stattfindet.</p><div class="scroll"><table><tr><th>Zeit</th><th>Wer</th><th>Was</th><th>Status</th></tr>${a.entries.map((e) => `<tr><td class="small muted" style="white-space:nowrap">${new Date(e.time).toLocaleString('de-DE')}</td><td>${esc(e.actor)}</td><td>${esc(e.action)}<div class="small muted" style="overflow-wrap:anywhere">${esc([e.ref, e.detail].filter(Boolean).join(' · '))}</div></td><td><span class="tag ${AUDIT_TAG[e.status] ?? ''}">${esc(e.status)}</span></td></tr>`).join('')}</table></div></section>`;
}
function viewSettings(p) {
  const ai = S.status.ai;
  return `<section class="card"><h2>Testzugang</h2><p class="muted">${p.hasSecrets ? `Hinterlegt für „${esc(p.username)}“.` : 'Nicht hinterlegt.'} Nur ein Testkonto verwenden. Die Daten werden nie gespeichert und gehen beim Beenden verloren.</p><form id="secret-form" class="row"><input name="username" aria-label="Test-Benutzername" placeholder="Test-Benutzername" autocomplete="off" required><input name="password" type="password" aria-label="Test-Passwort" placeholder="Test-Passwort" autocomplete="new-password" required><button>Übernehmen</button>${p.hasSecrets ? '<button type="button" data-do="secret-clear">Entfernen</button>' : ''}</form><p class="small muted">Testfälle mit gültiger Anmeldung entstehen nur, wenn die Daten vor der Freigabe des Testplans hinterlegt sind.</p></section>
  <section class="card"><h2>Erlaubte Domains</h2><ul>${p.allowedHosts.map((h) => `<li>${esc(h)}</li>`).join('')}</ul><p class="small muted">Jeder Seitenwechsel zu einer anderen Domain wird blockiert.</p></section>
  <section class="card"><h2>KI</h2><p>${ai.configured ? `Eingerichtet mit ${esc(ai.model)}. Ein- und ausschalten kannst du sie je Agent unter „Agenten“.` : 'Nicht eingerichtet. Die Agenten arbeiten mit festen Regeln.'}</p>${p.ai.calls ? `<p class="muted">${plural(p.ai.calls, 'Anfrage', 'Anfragen')}, ${p.ai.input.toLocaleString('de-DE')} Token Eingabe, ${p.ai.output.toLocaleString('de-DE')} Token Ausgabe.</p>` : ''}${ai.configured ? '<button data-do="ai-check">Verbindung prüfen</button> <span class="small muted">Stellt eine sehr kleine kostenpflichtige Anfrage.</span>' : ''}</section>
  <section class="card"><h2>Projekt löschen</h2><p class="muted">Entfernt Testfälle, Ergebnisse, Bilder und Protokoll endgültig von diesem Rechner.</p><button class="danger" data-do="delete" ${busy() ? 'disabled' : ''}>${S.confirmDelete ? 'Wirklich endgültig löschen' : 'Projekt löschen'}</button></section>`;
}
const empty = (t) => `<section class="card"><p>${t}</p></section>`;

function notice(p) {
  const n = p.notice;
  if (!n || busy()) return '';
  return `<section class="card notice ${n.kind === 'fehler' ? 'err' : ''} row between"><p style="flex:1;min-width:240px">${esc(n.text)}</p>${n.kind === 'redirect' ? `<button class="primary" data-do="allow-host" data-host="${esc(n.host)}">${esc(n.host)} zulassen</button>` : ''}</section>`;
}

function splitHint(p) {
  if (!p.canSplitLogin || !['uebersicht', 'testplan', 'testfaelle', 'bericht'].includes(S.tab)) return '';
  return `<section class="card notice row between"><p style="flex:1;min-width:260px"><strong>Gelungene und abgewiesene Anmeldungen zählen hier zum selben Risiko.</strong> Getrennt siehst du im Bericht, was wirklich geprüft ist. Testfälle, Freigaben und Ergebnisse bleiben erhalten.</p><button class="primary" data-do="split-login" ${busy() ? 'disabled' : ''}>Risiken trennen</button></section>`;
}
function render() {
  if (!S.status || (S.id && !S.p)) return; // Projekt wird noch geladen
  renderTop(); renderStrip();
  const open = new Map([...document.querySelectorAll('details[data-keep]')].map((d) => [d.dataset.keep, d.open]));
  const views = { uebersicht: viewOverview, agenten: viewAgents, testplan: viewPlan, testfaelle: viewCases, laeufe: viewRuns, abweichungen: viewFindings, bericht: viewReport, protokoll: viewAudit, einstellungen: viewSettings };
  $('#main').innerHTML = S.p ? notice(S.p) + splitHint(S.p) + views[S.tab](S.p) : viewNew();
  for (const d of document.querySelectorAll('details[data-keep]')) if (open.has(d.dataset.keep)) d.open = open.get(d.dataset.keep);
}

// ---------- Bedienung ----------
const actions = {
  new: () => navigate(null),
  demo: () => { $('#url').value = S.status.demoUrl; $('[name=permission]').checked = true; return 'keep'; },
  pause: () => api('POST', '/control/pause'), resume: () => api('POST', '/control/resume'), stop: () => api('POST', '/control/stop'),
  explore: () => api('POST', `/projects/${S.id}/explore`, {}),
  'allow-host': (b) => api('POST', `/projects/${S.id}/explore`, { allowHost: b.dataset.host }),
  'approve-plan': async () => { await api('POST', `/projects/${S.id}/plan/approve`); navigate(S.id); },
  run: async () => { await api('POST', `/projects/${S.id}/run`, { headed: S.headed }); },
  retest: async (b) => { const f = S.p.findings.find((x) => x.id === b.dataset.id); await api('POST', `/projects/${S.id}/run`, { ids: [f.caseId], headed: S.headed }); toast(`Nachtest für ${f.caseId} läuft.`, true); },
  case: (b) => api('POST', `/projects/${S.id}/cases/decide`, { ids: [b.dataset.id], decision: b.dataset.decision }),
  code: async (b) => { const { code } = await api('GET', `/projects/${S.id}/cases/${b.dataset.id}/code`); $(`#code-${b.dataset.id}`).innerHTML = `<pre>${esc(code)}</pre>`; return 'keep'; },
  proposal: async (b) => {
    const { waiting: w } = await api('POST', `/projects/${S.id}/tasks/${b.dataset.task}/decide`, { ids: b.dataset.ids.split(','), decision: b.dataset.decision });
    toast(b.dataset.decision === 'verwerfen' ? 'Verworfen.' : w ? `Übernommen. ${plural(w, 'riskanter Testfall wartet', 'riskante Testfälle warten')} noch auf deine Freigabe.` : 'Übernommen und freigegeben.', true);
  },
  'split-login': async () => { const r = await api('POST', `/projects/${S.id}/risks/split-login`); toast(r.moved.length ? `Zu ${r.id} zugeordnet: ${r.moved.join(', ')}` : `${r.id} ist angelegt, hat aber noch keinen Testfall.`, true); },
  repair: (b) => api('POST', `/projects/${S.id}/findings/${b.dataset.id}/repair`, { decision: b.dataset.decision }),
  fstatus: (b) => api('PATCH', `/projects/${S.id}/findings/${b.dataset.id}`, { status: b.dataset.status }),
  trace: async (b) => { await api('POST', `/projects/${S.id}/trace`, { findingId: b.dataset.id }); toast('Der Trace öffnet sich in einem eigenen Fenster.', true); return 'keep'; },
  'ai-check': async () => { const { name } = await api('POST', '/ai/check'); toast(`Verbindung steht: ${name}`, true); return 'keep'; },
  'secret-clear': async () => { await api('POST', `/projects/${S.id}/secrets`, {}); toast('Testzugang entfernt.', true); },
  'cfg-reset': (b) => api('DELETE', `${b.dataset.scope === 'project' ? `/projects/${S.id}` : ''}/agents/${b.dataset.id}/config`),
  preview: async (b) => { S.preview[`${S.id}/${b.dataset.id}`] = await api('GET', `/projects/${S.id}/agents/${b.dataset.id}/preview`); render(); return 'keep'; },
  trial: (b) => api('POST', `/projects/${S.id}/agents/${b.dataset.id}/trial`),
  'skill-new': () => editSkill({ isNew: true, name: '', description: '', body: '' }),
  'skill-edit': (b) => editSkill({ ...S.skills.find((s) => s.name === b.dataset.id), isNew: false }),
  'skill-copy': (b) => { const s = S.skills.find((x) => x.name === b.dataset.id); return editSkill({ isNew: true, name: `${s.name.slice(0, 57)}-kopie`, description: s.description, body: s.body }); },
  'skill-cancel': () => { S.skill = null; render(); return 'keep'; },
  'skill-delete': async (b) => { if (S.confirmSkill !== b.dataset.id) { S.confirmSkill = b.dataset.id; render(); return 'keep'; } S.confirmSkill = null; await api('DELETE', `/skills/${b.dataset.id}`); if (S.skill?.name === b.dataset.id) S.skill = null; },
  delete: async () => { if (!S.confirmDelete) { S.confirmDelete = true; return; } S.confirmDelete = false; await api('DELETE', `/projects/${S.id}`); navigate(null); },
};
const guard = async (fn) => { try { if (await fn() !== 'keep') await refresh(); } catch (e) { toast(e.message); } };

document.addEventListener('click', (ev) => {
  const b = ev.target.closest('button');
  if (!b) return;
  if (b.dataset.tab) { S.confirmDelete = false; return navigate(S.id, b.dataset.tab); }
  if (b.dataset.do) guard(() => actions[b.dataset.do](b));
});
document.addEventListener('change', (ev) => {
  const t = ev.target;
  if (t.id === 'project') return t.value && navigate(t.value);
  if (t.id === 'headed') { S.headed = !!t.value; return; }
  if (t.id === 'filter') { S.filter = t.value; return render(); }
  if (t.dataset.risk) guard(() => api('PATCH', `/projects/${S.id}/risks/${t.dataset.risk}`, { [t.dataset.key]: t.type === 'checkbox' ? t.checked : +t.value }));
  if (t.dataset.agentAi) guard(() => api('PATCH', `/projects/${S.id}/agents/${t.dataset.agentAi}`, { useAi: t.checked }).catch(async (e) => { await refresh(); throw e; }));
  if (t.dataset.cause && t.value) guard(() => api('PATCH', `/projects/${S.id}/findings/${t.dataset.cause}`, { cause: t.value }));
  if (t.dataset.note) guard(async () => { await api('PATCH', `/projects/${S.id}/findings/${t.dataset.note}`, { note: t.value }); toast('Notiz gespeichert.', true); return 'keep'; });
});
// Eingaben im Skillbuilder überleben ein Neuzeichnen der Seite.
document.addEventListener('input', (ev) => {
  if (ev.target.form?.id === 'task-form') S.task[ev.target.name] = ev.target.type === 'checkbox' ? ev.target.checked : ev.target.value;
  if (S.skill && ev.target.form?.id === 'skill-form') S.skill[ev.target.name] = ev.target.value; });
document.addEventListener('submit', (ev) => {
  ev.preventDefault();
  const agentId = ev.target.dataset.config;
  if (agentId) {
    const d = new FormData(ev.target);
    const def = S.defs.agents.find((a) => a.id === agentId);
    const body = { limits: Object.fromEntries(Object.keys(def.limits).map((k) => [k, +d.get(`limit.${k}`)])), ...(def.ai && { model: d.get('model') || null, effort: d.get('effort'), skills: d.getAll('skill') }) };
    const all = ev.submitter?.value === 'global';
    return guard(async () => {
      await api('PUT', `${all ? '' : `/projects/${S.id}`}/agents/${agentId}/config`, body);
      if (all && S.agents[agentId].customized) await api('DELETE', `/projects/${S.id}/agents/${agentId}/config`);
      S.preview = {};
      toast(all ? 'Gespeichert für alle Projekte ohne eigene Einstellungen.' : 'Gespeichert für dieses Projekt.', true);
    });
  }
  if (ev.target.id === 'skill-form') return guard(async () => { const { isNew, name, description, body } = S.skill; await api(isNew ? 'POST' : 'PUT', isNew ? '/skills' : `/skills/${name}`, { name, description, body }); S.skill = null; S.preview = {}; toast('Skill gespeichert.', true); });
  const f = Object.fromEntries(new FormData(ev.target));
  if (ev.target.id === 'new-form') guard(async () => { const { id } = await api('POST', '/projects', { ...f, permission: f.permission === 'on', rejectCookies: f.rejectCookies === 'on', useAi: f.useAi === 'on' }); navigate(id); return 'keep'; });
  if (ev.target.id === 'task-form') return guard(async () => { await api('POST', `/projects/${S.id}/tasks`, { text: f.text, useAi: f.useAi === 'on' }); S.task.text = ''; document.activeElement?.blur(); navigate(S.id, 'testfaelle'); return 'keep'; });
  if (ev.target.id === 'secret-form') guard(async () => { await api('POST', `/projects/${S.id}/secrets`, f); toast('Übernommen.', true); });
});
window.addEventListener('hashchange', () => route().catch((e) => toast(e.message)));

// Live-Verbindung. Bricht sie ab, wird das deutlich gezeigt statt eines alten Standes.
const typing = () => S.tab !== 'uebersicht' && ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName) || !S.id;
function connect() {
  const es = new EventSource('/api/events');
  let wasBusy = false, lastLoad = 0;
  es.onmessage = async (m) => {
    Object.assign(S.status, JSON.parse(m.data));
    const now = busy();
    renderStrip();
    if (now !== wasBusy) { wasBusy = now; if (S.id) await refresh().catch(() => {}); else { S.projects = await api('GET', '/projects'); renderTop(); const btn = $('#new-form .primary'); if (btn) btn.disabled = now; } return; }
    if (!S.id || !mine()) return;
    if (S.tab === 'uebersicht' && S.p) { if (Date.now() - lastLoad > 1500) { lastLoad = Date.now(); await load().catch(() => {}); } render(); } else if (Date.now() - lastLoad > 2500 && !typing()) { lastLoad = Date.now(); await refresh().catch(() => {}); }
  };
  es.onerror = () => { $('#strip').innerHTML = '<div class="paused"><span class="dot pause"></span><span class="txt"><strong>Keine Verbindung zum Cockpit.</strong> Die Anzeige ist nicht aktuell. Läuft „npm start“ noch?</span></div>'; };
  es.onopen = () => { if (S.id) refresh().catch(() => {}); };
}
try { S.status = await api('GET', '/status'); await loadDefs(); if (!location.hash) { const ps = await api('GET', '/projects'); history.replaceState(null, '', ps.length ? `#/${ps[0].id}/uebersicht` : '#/neu'); } await route(); connect(); } catch (e) {
  $('#main').innerHTML = `<section class="card notice err"><h1>Das Cockpit lässt sich nicht anzeigen.</h1><p>${esc(e.message)}</p><p>Beende es im Terminal mit Strg+C, starte es mit „npm start“ neu und lade diese Seite neu.</p></section>`;
}
