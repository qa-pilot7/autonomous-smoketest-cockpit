// Lokaler Server. Nur auf diesem Rechner erreichbar.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawn } from 'node:child_process';
import express from 'express';
import * as store from './store.mjs';
import { Control, StoppedError } from './control.mjs';
import { parseTargetUrl, normalizeHost, fingerprint, mayRun, classifyCase } from './rules.mjs';
import { explore, RedirectError } from './explorer.mjs';
import { agents, agentById, EFFORTS } from './agents/registry.mjs';
import { globalSettings, saveGlobal, checkForSave, effectiveConfig, describeConfig } from './config.mjs';
import { listSkills, saveSkill, removeSkill } from './skills.mjs';
import { finalizeCases, adoptCase, describeStep } from './agents/design/cases.mjs';
import { canSplitLogin, splitLoginRisk } from './agents/design/risk.mjs';
import { TOPIC_NAMES } from './agents/design/task.mjs';
import { applyRepair, locatorCode, generateSpec } from './agents/e2e/spec.mjs';
import { aiConfigured, checkAi, explainAiError, MODEL, MODELS } from './ai.mjs';
import { TestRun, updateFindings, summarize, plainError, playwrightCli, evidenceRun } from './run.mjs';
import { stakeholderReport, headline } from './report.mjs';

const PUBLIC = path.join(store.ROOT, 'public');
const REJECTED = 'KI-Testfall verworfen';
/** KI-Schalter je Agent. Ältere Projekte kennen nur den gemeinsamen Schalter useAi. */
const usesAi = (p, agent) => p.aiAgents?.[agent] ?? p.useAi;
const aiSwitches = (p) => Object.fromEntries(agents.filter((a) => a.ai).map((a) => [a.id, usesAi(p, a.id)]));
class UserError extends Error {}
const need = (ok, msg) => { if (!ok) throw new UserError(msg); };

export function createCockpit({ port }) {
  const app = express();
  const reports = express();
  const clients = new Set();
  const secrets = new Map(); // nur im Arbeitsspeicher, nie auf der Festplatte
  const live = { agent: null, action: null, next: null, caseId: null, title: null, image: null, projectId: null };
  let activeRun = null;
  let timer = null;

  const push = () => { timer ??= setTimeout(() => { timer = null; const msg = `data: ${JSON.stringify(status())}\n\n`; for (const c of clients) c.write(msg); }, 60); };
  const control = new Control(push);
  const status = () => ({ state: control.state, job: control.job && { type: control.job.type, projectId: control.job.projectId }, live, rev: Date.now() });
  const emit = (patch) => { Object.assign(live, patch); push(); };

  // ---------- Schutz der lokalen Oberfläche ----------
  // Eine fremde Website im Browser darf das Cockpit weder lesen noch bedienen.
  const okHosts = new Set([`localhost:${port}`, `127.0.0.1:${port}`]);
  app.disable('x-powered-by');
  app.use((q, r, next) => {
    if (!okHosts.has(q.headers.host)) return r.status(403).send('Nicht erlaubt.');
    if (q.headers.origin && !okHosts.has(q.headers.origin.replace(/^http:\/\//, ''))) return r.status(403).send('Nicht erlaubt.');
    r.set({ 'Content-Security-Policy': "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; form-action 'none'; base-uri 'none'", 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer' });
    next();
  });
  app.use(express.json({ limit: '3mb' }));
  app.use('/api', (q, r, next) => (q.method === 'GET' || q.headers['x-qa-cockpit'] === '1' ? next() : r.status(403).json({ error: 'Nicht erlaubt.' })));

  const wrap = (fn) => async (q, r) => {
    try { const out = await fn(q, r); if (!r.headersSent) r.json(out ?? { ok: true }); } catch (e) {
      if (!(e instanceof UserError)) console.error(e);
      if (!r.headersSent) r.status(e instanceof UserError ? 400 : 500).json({ error: e.message });
    }
  };
  const project = (q) => { const p = store.get(q.params.id); need(p, 'Projekt nicht gefunden.'); return p; };
  const idle = () => need(!control.job, 'Es läuft gerade ein Agent. Bitte warten oder stoppen.');
  const log = (p, action, detail = '', st = 'ok', ref = '') => store.auditOf(p.id).log({ actor: 'Nutzer', action, detail, status: st, ref });

  function view(p) {
    return {
      ...p,
      canSplitLogin: canSplitLogin(p),
      aiAgents: aiSwitches(p),
      hasSecrets: !!secrets.get(p.id)?.password,
      username: secrets.get(p.id)?.username ?? '',
      summary: p.plan ? summarize(p) : null,
      headline: p.plan ? headline(summarize(p), p) : null,
      tasks: (p.tasks ?? []).map((t) => ({ ...t, proposals: t.proposals.map((v) => { const cls = classifyCase(v.case); return { ...v, control: cls.level, controlReason: cls.reason, stepTexts: v.case.steps.map(describeStep), expectedTexts: v.case.expected.map(describeStep) }; }) })),
      cases: p.cases.map((c) => ({ ...c, usesSecret: c.steps.some((s) => s.secret), stepTexts: c.steps.map(describeStep), expectedTexts: c.expected.map(describeStep) })),
      findings: p.findings.map((f) => ({ ...f, plain: plainError(f.error), evidenceRun: evidenceRun(p, f), repairView: f.repair && { from: locatorCode(f.repair.from), to: locatorCode(f.repair.to), desc: f.repair.to.desc, reasons: f.repair.reasons, ambiguous: f.repair.ambiguous } })),
    };
  }

  /** Führt eine Agentenaufgabe im Hintergrund aus. Es läuft immer nur eine. */
  function startJob(p, type, fn) {
    const job = { type, projectId: p.id, onStop: [], abort: new AbortController() };
    job.onStop.push(() => job.abort.abort());
    control.start(job);
    Object.assign(live, { agent: null, action: null, next: null, caseId: null, title: null, image: null, projectId: p.id });
    const audit = store.auditOf(p.id);
    (async () => {
      try { p.notice = null; await fn(job, audit); } catch (e) {
        const stopped = e instanceof StoppedError || control.state === 'gestoppt';
        if (!stopped && !(e instanceof RedirectError)) console.error(e);
        p.notice = stopped ? { kind: 'warn', text: 'Vom Nutzer gestoppt.' }
          : e instanceof RedirectError ? { kind: 'redirect', host: e.host, text: `${e.message}. Nur wenn du sie zulässt, wird sie untersucht.` }
            : { kind: 'fehler', text: e.message.split('\n')[0] };
        try { audit.log({ actor: 'Kontrollstelle', action: stopped ? 'Gestoppt' : 'Abgebrochen', detail: p.notice.text, status: stopped ? 'gestoppt' : 'fehler' }); } catch { /* Protokoll nicht schreibbar */ }
      } finally {
        if (type === 'testentwurf' && p.phase === 'plan') p.plan.approvedAt = null; // ohne Testfälle keine Freigabe
        if (p.phase === 'erkundung') p.phase = p.plan ? 'plan' : 'neu';
        store.save(p);
        Object.assign(live, { agent: null, action: null, next: null, caseId: null, title: null });
        control.finish();
      }
    })();
  }

  /** Schritt eines Agenten im Server: warten, protokollieren, anzeigen. Erst danach wird gehandelt. */
  const stepper = (audit, agent, actor) => async (action, detail = '') => {
    await control.before();
    audit.log({ actor, action, detail, status: 'erlaubt' });
    emit({ agent, action, next: null, title: detail });
  };

  const addUsage = (p, agent, u) => {
    const own = ((p.ai.by ??= {})[agent] ??= { calls: 0, input: 0, output: 0 });
    for (const x of [p.ai, own]) { x.calls++; x.input += u.input; x.output += u.output; }
  };

  /**
   * Alles, was ein Agent bekommt. Fähigkeiten, die nicht in seiner agent.json stehen, fehlen hier.
   * Jeder Schritt geht durch Pause, Stopp und Protokoll. Ergebnisse übernimmt der Server, nicht der Agent.
   */
  function agentContext(p, id, job, audit, { runTests, useAi = usesAi(p, id) } = {}) {
    const def = agentById(id);
    const can = (c) => def.capabilities.includes(c);
    const config = effectiveConfig(def, p);
    useAi &&= can('ai.suggest');
    const step = stepper(audit, id, def.name);
    const note = (action, detail, st = 'ok') => audit.log({ actor: def.name, action, detail, status: st });
    note('Einstellungen', describeConfig(config, useAi));
    if (useAi && config.missingSkills.length) note('Skill nicht gefunden, wird ausgelassen', config.missingSkills.join(', '), 'fehler');
    const ctx = { project: p, config, step, log: note, hasLoginData: !!secrets.get(p.id)?.password, reject: (detail) => audit.log({ actor: 'Kontrollstelle', action: REJECTED, detail, status: 'gesperrt' }) };
    if (can('site.read')) ctx.explore = async () => {
      const result = await explore({ project: p, dir: store.dirOf(p.id), step, log: note, onPage: (page) => emit({ image: `seiten/${page.id}.jpg` }), registerStop: (fn) => job.onStop.push(fn) });
      await control.before();
      return result;
    };
    if (can('tests.run')) ctx.runTests = runTests;
    // Fällt die KI aus, arbeitet der Agent mit seinen festen Regeln weiter.
    if (useAi) ctx.suggest = async (what, fn, onFail) => {
      await step(`KI um weitere ${what} bitten`, config.model);
      try {
        const r = await fn({ config, signal: job.abort.signal });
        addUsage(p, id, r.usage);
        return r;
      } catch (e) {
        await control.before();
        if (onFail) onFail(explainAiError(e));
        else p.ai.notes = p.ai.notes.filter((x) => !x.startsWith(`${what} ohne KI`)).concat(`${what} ohne KI: ${explainAiError(e)}`);
        note('KI nicht genutzt', explainAiError(e), 'fehler');
        return null;
      }
    };
    return ctx;
  }

  // ---------- Allgemein ----------
  app.get('/api/status', wrap(() => ({ ...status(), ai: { configured: aiConfigured(), model: MODEL }, reportPort: port + 1, demoUrl: `http://localhost:${port + 2}/`, taskTopics: TOPIC_NAMES })));
  app.get('/api/events', (q, r) => {
    r.set({ 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
    r.flushHeaders();
    r.write(`data: ${JSON.stringify(status())}\n\n`);
    clients.add(r);
    q.on('close', () => clients.delete(r));
  });
  app.post('/api/control/:what', wrap((q) => {
    const what = q.params.what;
    need(['pause', 'resume', 'stop'].includes(what), 'Unbekannter Befehl.');
    need(control.job, 'Es läuft gerade kein Agent.');
    const p = store.get(control.job.projectId);
    control[what](); // zuerst wirken, dann protokollieren
    log(p, { pause: 'Pause', resume: 'Fortgesetzt', stop: 'Stopp' }[what]);
  }));
  app.post('/api/ai/check', wrap(async () => {
    need(aiConfigured(), 'Es ist kein API-Schlüssel eingerichtet.');
    try { return { name: await checkAi() }; } catch (e) { throw new UserError(explainAiError(e)); }
  }));

  // ---------- Projekte ----------
  const checkAccess = (b) => need(!b?.username === !b?.password, 'Bitte Test-Benutzername und Test-Passwort angeben.');
  app.get('/api/projects', wrap(() => store.list().map((p) => ({ id: p.id, name: p.name, baseUrl: p.baseUrl, phase: p.phase, createdAt: p.createdAt }))));
  app.get('/api/projects/:id', wrap((q) => view(project(q))));

  app.post('/api/projects', wrap((q) => {
    idle();
    const b = q.body ?? {};
    let url, extra;
    try { url = parseTargetUrl(b.url); extra = String(b.extraHosts ?? '').split(/[\s,;]+/).filter(Boolean).map(normalizeHost); } catch (e) { throw new UserError(e.message); }
    need(b.permission === true, 'Bitte bestätigen, dass du diese Website testen darfst.');
    need(![port, port + 1].includes(+url.port) || !/^(localhost|127\.|\[::1\])/.test(url.host), 'Das Cockpit kann sich nicht selbst testen.');
    checkAccess(b);
    const p = {
      id: `${url.hostname.replace(/[^a-z0-9]+/gi, '-').replace(/^-+|-+$/g, '').slice(0, 40)}-${crypto.randomBytes(3).toString('hex')}`,
      name: url.host, baseUrl: url.href, allowedHosts: [...new Set([url.host, ...extra])],
      maxPages: Math.min(20, Math.max(1, Math.round(+b.maxPages) || 5)),
      rejectCookieBanner: b.rejectCookies !== false, useAi: b.useAi === true && aiConfigured(),
      requirements: String(b.requirements ?? '').slice(0, 8000),
      createdAt: new Date().toISOString(), phase: 'neu', notice: null,
      exploration: null, plan: null, risks: [], cases: [], runs: [], findings: [], ai: { calls: 0, input: 0, output: 0, notes: [] },
    };
    store.save(p);
    if (b.username || b.password) secrets.set(p.id, { username: String(b.username ?? ''), password: String(b.password ?? '') });
    log(p, 'Website als Testziel freigegeben', `${p.allowedHosts.join(', ')} · Testerlaubnis bestätigt · höchstens ${p.maxPages} Seiten`);
    startExploration(p);
    return { id: p.id };
  }));

  function startExploration(p) {
    p.phase = 'erkundung';
    startJob(p, 'erkundung', async (job, audit) => {
      p.ai.notes = [];
      const { exploration, risks, plan } = await agentById('management').run(agentContext(p, 'management', job, audit));
      // Nach einer erlaubten Weiterleitung (http → https, www) gilt die Zieladresse.
      Object.assign(p, { baseUrl: exploration.pages[0].url, exploration: { ...exploration, at: new Date().toISOString() }, risks, plan: { ...plan, approvedAt: null }, cases: [], findings: [], runs: [], trials: {}, tasks: [], phase: 'plan' });
    });
  }

  app.post('/api/projects/:id/explore', wrap((q) => {
    idle();
    const p = project(q);
    need(!p.runs.length, 'Für dieses Projekt gibt es schon Testläufe. Bitte ein neues Projekt anlegen, damit die Ergebnisse erhalten bleiben.');
    if (q.body?.allowHost) {
      need(p.notice?.kind === 'redirect' && p.notice.host === q.body.allowHost, 'Diese Domain wurde nicht angefragt.');
      p.allowedHosts.push(p.notice.host);
      log(p, 'Weitere Domain freigegeben', p.notice.host);
    }
    startExploration(p);
  }));

  app.delete('/api/projects/:id', wrap((q) => { idle(); const p = project(q); store.remove(p.id); secrets.delete(p.id); }));

  app.post('/api/projects/:id/secrets', wrap((q) => {
    idle();
    const p = project(q);
    checkAccess(q.body);
    const had = !!secrets.get(p.id)?.password;
    if (q.body?.password) secrets.set(p.id, { username: String(q.body.username ?? ''), password: String(q.body.password) }); else secrets.delete(p.id);
    log(p, secrets.has(p.id) ? 'Testzugangsdaten hinterlegt' : 'Testzugangsdaten entfernt', 'nur bis zum Beenden des Cockpits');
    return { changed: had !== secrets.has(p.id) };
  }));

  // ---------- Agenten ----------
  const agent = (q, { ai } = {}) => { const def = agentById(q.params.agent); need(def, 'Agent nicht gefunden.'); need(!ai || def.ai, 'Dieser Agent arbeitet immer ohne KI.'); return def; };
  /** Fehler aus Einstellungen und Skills sind Hinweise an den Nutzer, keine Programmfehler. */
  const checked = (fn) => { try { return fn(); } catch (e) { throw new UserError(e.message); } };

  app.get('/api/agents', wrap(() => {
    const { settings, problems } = globalSettings();
    return { agents: agents.map(({ run, preview, trial, task, ...def }) => ({ ...def, customized: !!settings[def.id] })), models: MODELS, defaultModel: MODEL, efforts: EFFORTS, problems };
  }));
  app.put('/api/agents/:agent/config', wrap((q) => { idle(); const def = agent(q); checked(() => saveGlobal(def, q.body ?? {})); }));
  app.delete('/api/agents/:agent/config', wrap((q) => { idle(); const def = agent(q); checked(() => saveGlobal(def, null)); }));

  app.get('/api/projects/:id/agents', wrap((q) => {
    const p = project(q);
    const entries = store.auditOf(p.id).read();
    return Object.fromEntries(agents.map((def) => {
      // Verworfene KI-Testfälle protokolliert die Kontrollstelle, sie stammen aber von der Testfallerstellung.
      const own = entries.filter((e) => e.actor === def.name || (def.id === 'design' && e.action === REJECTED));
      const { skills, ...config } = effectiveConfig(def, p);
      return [def.id, { recent: own.slice(-8).reverse(), blocked: own.filter((e) => e.status === 'gesperrt').length, config: { ...config, skills: skills?.map((s) => s.name) }, customized: !!p.agentConfig?.[def.id] }];
    }));
  }));
  app.patch('/api/projects/:id/agents/:agent', wrap((q) => {
    idle();
    const p = project(q);
    const def = agent(q, { ai: true });
    need(typeof q.body?.useAi === 'boolean', 'Ungültige Anfrage.');
    need(p.phase !== 'testfaelle', 'Die Testfälle stehen bereits fest. Der Schalter gilt nur vor der Planfreigabe.');
    need(!q.body.useAi || aiConfigured(), 'Es ist keine KI eingerichtet.');
    p.aiAgents = { ...aiSwitches(p), [def.id]: q.body.useAi };
    log(p, `KI ${q.body.useAi ? 'eingeschaltet' : 'ausgeschaltet'}`, def.name);
    store.save(p);
  }));
  const setProjectConfig = (q, settings) => {
    idle();
    const p = project(q);
    const def = agent(q);
    const { [def.id]: old, ...rest } = p.agentConfig ?? {};
    p.agentConfig = settings ? { ...rest, [def.id]: checked(() => checkForSave(def, settings)) } : rest;
    log(p, settings ? 'Agent für dieses Projekt eingestellt' : 'Eigene Einstellungen des Projekts entfernt', `${def.name}: ${describeConfig(effectiveConfig(def, p), true)}`);
    store.save(p);
  };
  app.put('/api/projects/:id/agents/:agent/config', wrap((q) => setProjectConfig(q, q.body ?? {})));
  app.delete('/api/projects/:id/agents/:agent/config', wrap((q) => setProjectConfig(q, null)));
  app.get('/api/projects/:id/agents/:agent/preview', wrap((q) => {
    const p = project(q);
    const def = agent(q, { ai: true });
    need(p.exploration, 'Die Vorschau gibt es, sobald die Website angesehen wurde.');
    return def.preview(p, effectiveConfig(def, p));
  }));
  app.post('/api/projects/:id/agents/:agent/trial', wrap((q) => {
    idle();
    const p = project(q);
    const def = agent(q, { ai: true });
    need(p.exploration, 'Ein Probelauf geht erst, wenn die Website angesehen wurde.');
    need(aiConfigured(), 'Es ist keine KI eingerichtet.');
    startJob(p, 'probelauf', async (job, audit) => {
      const config = effectiveConfig(def, p);
      await stepper(audit, def.id, def.name)('Probelauf mit KI', describeConfig(config, true));
      let r;
      try { r = await def.trial(p, { config, signal: job.abort.signal }); } catch (e) { await control.before(); throw new Error(`Probelauf nicht möglich: ${explainAiError(e)}`); }
      addUsage(p, def.id, r.usage);
      p.trials = { ...p.trials, [def.id]: { at: new Date().toISOString(), config: describeConfig(config, true), items: r.items, rejected: r.rejected } };
      audit.log({ actor: def.name, action: 'Probelauf beendet', detail: `${r.items.length} Vorschläge, nichts übernommen` });
    });
  }));

  // ---------- Skills ----------
  app.get('/api/skills', wrap(() => listSkills()));
  app.post('/api/skills', wrap((q) => { idle(); checked(() => saveSkill(q.body ?? {}, { create: true })); }));
  app.put('/api/skills/:name', wrap((q) => { idle(); checked(() => saveSkill({ ...q.body, name: q.params.name }, { create: false })); }));
  app.delete('/api/skills/:name', wrap((q) => {
    idle();
    const { name } = q.params;
    const { settings, problems } = globalSettings();
    need(!problems.length, problems[0]);
    const users = [
      ...agents.filter((a) => (settings[a.id]?.skills ?? a.skills).includes(name)).map((a) => a.name),
      ...store.list().flatMap((p) => agents.filter((a) => p.agentConfig?.[a.id]?.skills?.includes(name)).map((a) => `${a.name} in ${p.name}`)),
    ];
    need(!users.length, `Der Skill wird noch verwendet: ${users.join(', ')}. Bitte zuerst dort abwählen.`);
    checked(() => removeSkill(name));
  }));

  // ---------- Testplan ----------
  app.patch('/api/projects/:id/risks/:rid', wrap((q) => {
    idle();
    const p = project(q);
    need(p.phase === 'plan', 'Der Plan ist bereits freigegeben.');
    const r = p.risks.find((x) => x.id === q.params.rid);
    need(r, 'Risiko nicht gefunden.');
    for (const k of ['likelihood', 'impact']) if (q.body[k] !== undefined) { need([1, 2, 3].includes(+q.body[k]), 'Nur Werte von 1 bis 3.'); r[k] = +q.body[k]; }
    if (q.body.included !== undefined) r.included = q.body.included === true;
    log(p, 'Risiko angepasst', `${r.id}: ${r.likelihood} × ${r.impact}${r.included ? '' : ', nicht im Umfang'}`);
    store.save(p);
  }));

  app.post('/api/projects/:id/risks/split-login', wrap((q) => {
    idle();
    const p = project(q);
    const r = splitLoginRisk(p);
    need(r, 'Das Anmelderisiko ist in diesem Projekt schon getrennt.');
    log(p, 'Anmelderisiko getrennt', `${r.id} neu, zugeordnet: ${r.moved.join(', ') || 'kein Testfall'}`);
    store.save(p);
    return r;
  }));

  app.post('/api/projects/:id/plan/approve', wrap((q) => {
    idle();
    const p = project(q);
    need(p.phase === 'plan', 'Der Plan ist bereits freigegeben.');
    need(p.risks.some((r) => r.included), 'Mindestens ein Risiko muss im Umfang sein.');
    p.plan.approvedAt = new Date().toISOString();
    log(p, 'Testplan freigegeben', 'Harmlose Testfälle gelten damit als freigegeben, riskante werden einzeln vorgelegt.');
    startJob(p, 'testentwurf', async (job, audit) => {
      const { cases } = await agentById('design').run(agentContext(p, 'design', job, audit));
      p.cases = finalizeCases(cases, p.risks);
      p.phase = 'testfaelle';
      audit.log({ actor: 'Kontrollstelle', action: 'Testfälle eingestuft', detail: `${p.cases.filter((c) => c.control === 'harmlos').length} harmlos, ${p.cases.filter((c) => c.control === 'riskant').length} riskant` });
    });
  }));

  // ---------- Testfälle ----------
  app.post('/api/projects/:id/cases/decide', wrap((q) => {
    idle();
    const p = project(q);
    const { ids, decision } = q.body;
    need(Array.isArray(ids) && ids.length && ['freigeben', 'ablehnen'].includes(decision), 'Ungültige Anfrage.');
    const chosen = ids.map((id) => p.cases.find((c) => c.id === id));
    need(chosen.every(Boolean), 'Testfall nicht gefunden.');
    need(decision === 'ablehnen' || chosen.length === 1 || chosen.every((c) => classifyCase(c).level === 'harmlos'), 'Riskante Testfälle bitte einzeln freigeben.');
    for (const c of chosen) {
      if (decision === 'freigeben') { c.approval = { mode: 'einzeln', fingerprint: fingerprint(c), at: new Date().toISOString() }; c.status = 'freigegeben'; } else { c.approval = null; c.status = 'abgelehnt'; }
      log(p, `Testfall ${decision === 'freigeben' ? 'einzeln freigegeben' : 'abgelehnt'}`, c.title, 'ok', c.id);
    }
    store.save(p);
  }));
  app.get('/api/projects/:id/cases/:cid/code', wrap((q) => {
    const p = project(q);
    const c = p.cases.find((x) => x.id === q.params.cid);
    need(c, 'Testfall nicht gefunden.');
    return { code: generateSpec(c, p.risks.find((r) => r.id === c.riskId), '../../../../runner/cockpit.ts') };
  }));

  // ---------- Aufträge ----------
  app.post('/api/projects/:id/tasks', wrap((q) => {
    idle();
    const p = project(q);
    const text = String(q.body?.text ?? '').trim();
    const useAi = q.body?.useAi === true;
    need(p.phase === 'testfaelle', 'Aufträge gehen erst nach der Freigabe des Testplans.');
    need(text.length >= 5, 'Bitte beschreibe kurz, was getestet werden soll.');
    need(text.length <= 2000, 'Der Auftrag ist zu lang. Erlaubt sind 2000 Zeichen.');
    need(!useAi || aiConfigured(), 'Es ist keine KI eingerichtet.');
    const id = `A-${String((p.tasks?.length ?? 0) + 1).padStart(3, '0')}`;
    log(p, 'Auftrag für neue Testfälle', text, 'ok', id);
    startJob(p, 'auftrag', async (job, audit) => {
      const { cases, ...rest } = await agentById('design').task(agentContext(p, 'design', job, audit, { useAi }), text);
      await control.before();
      const proposals = cases.map(({ recommended, reason, ...c }, i) => ({ id: `V-${String(i + 1).padStart(2, '0')}`, case: c, recommended, reason, status: 'offen', caseId: null }));
      p.tasks = [...(p.tasks ?? []), { id, text, at: new Date().toISOString(), ...rest, proposals }];
      audit.log({ actor: 'Testfallerstellung', action: 'Vorschläge zum Auftrag', detail: `${proposals.length} Vorschläge, noch nichts übernommen`, ref: id });
    });
    return { taskId: id };
  }));
  app.post('/api/projects/:id/tasks/:tid/decide', wrap((q) => {
    idle();
    const p = project(q);
    const t = p.tasks?.find((x) => x.id === q.params.tid);
    need(t, 'Auftrag nicht gefunden.');
    const { ids, decision } = q.body ?? {};
    need(Array.isArray(ids) && ids.length && new Set(ids).size === ids.length && ['uebernehmen', 'verwerfen'].includes(decision), 'Ungültige Anfrage.');
    const chosen = ids.map((id) => t.proposals.find((v) => v.id === id));
    need(chosen.every((v) => v?.status === 'offen'), 'Über diesen Vorschlag ist schon entschieden.');
    for (const v of chosen) {
      const same = decision === 'uebernehmen' && p.cases.find((c) => fingerprint(c) === fingerprint(v.case));
      if (decision === 'verwerfen') v.status = 'verworfen';
      else {
        const tc = same || adoptCase(v.case, p.cases);
        if (!same) p.cases.push(tc);
        Object.assign(v, { status: 'uebernommen', caseId: tc.id });
      }
      log(p, `Vorschlag ${decision === 'verwerfen' ? 'verworfen' : 'übernommen'}`, v.case.title, 'ok', [t.id, v.id, v.caseId].filter(Boolean).join('/'));
    }
    store.save(p);
    return { waiting: chosen.filter((v) => p.cases.find((c) => c.id === v.caseId)?.status === 'wartet').length };
  }));

  // ---------- Testlauf ----------
  app.post('/api/projects/:id/run', wrap((q) => {
    idle();
    const p = project(q);
    need(p.phase === 'testfaelle', 'Zuerst muss der Testplan freigegeben sein.');
    const { ids, headed } = q.body ?? {};
    const cases = p.cases.filter((c) => (!ids || ids.includes(c.id)) && mayRun(c).ok);
    need(cases.length, 'Keiner der gewählten Testfälle ist freigegeben.');
    need(secrets.get(p.id)?.password || !cases.some((c) => c.steps.some((s) => s.secret)), 'Einige Testfälle brauchen die Testzugangsdaten. Sie werden nicht gespeichert, bitte unter Einstellungen neu eintragen.');
    const run = { id: `L-${String(p.runs.length + 1).padStart(3, '0')}`, kind: ids ? 'Fehlernachtest' : 'Alle freigegebenen', startedAt: new Date().toISOString(), status: 'laeuft', headed: !!headed, caseIds: cases.map((c) => c.id), results: {}, images: {}, allure: false };
    p.runs.push(run);
    store.save(p);
    log(p, 'Testlauf gestartet', `${cases.length} Testfälle, ${headed ? 'sichtbar' : 'im Hintergrund'}`, 'ok', run.id);
    startJob(p, 'testlauf', async (job, audit) => {
      const ctx = agentContext(p, 'e2e', job, audit, { runTests: () => activeRun.execute() });
      activeRun = new TestRun({ retries: ctx.config.limits.retries, project: p, run, cases, secrets: secrets.get(p.id), headed, gateUrl: `http://127.0.0.1:${port}/gate`, emit, audit });
      const mine = activeRun;
      job.onStop.push(() => mine.stop());
      let done = false;
      try {
        await agentById('e2e').run({ ...ctx, runId: run.id });
        done = !mine.crashed;
      } finally {
        activeRun = null;
        run.status = mine.stopped ? 'gestoppt' : done ? 'fertig' : 'abgebrochen';
        run.finishedAt = new Date().toISOString();
        updateFindings(p, run);
      }
      if (mine.stopped) throw new StoppedError();
      if (mine.crashed) throw new Error(`Die Tests konnten nicht gestartet werden: ${mine.crashed.replace(/\s+/g, ' ')}`);
      const failed = Object.values(run.results).filter((r) => r.status !== 'bestanden').length;
      audit.log({ actor: 'E2E-Tests', action: 'Testlauf beendet', detail: `${cases.length - failed} von ${cases.length} bestanden`, ref: run.id });
    });
    return { runId: run.id };
  }));

  // Fragen des Testprozesses. Nur mit dem Einmalschlüssel dieses Laufs.
  app.post('/gate/:kind', (q, r) => {
    const given = Buffer.from(String(q.headers.authorization ?? ''));
    const want = Buffer.from(`Bearer ${activeRun?.token ?? crypto.randomUUID()}`);
    if (!activeRun || given.length !== want.length || !crypto.timingSafeEqual(given, want)) return r.status(403).json({ decision: 'gesperrt' });
    if (!['before', 'after', 'end'].includes(q.params.kind)) return r.status(404).end();
    try { r.json(activeRun[q.params.kind](q.body, control) ?? {}); } catch (e) { console.error(e); r.status(500).json({ error: 'Schritt konnte nicht protokolliert werden.' }); }
  });

  // ---------- Abweichungen ----------
  const finding = (q, p) => { const f = p.findings.find((x) => x.id === q.params.fid); need(f, 'Abweichung nicht gefunden.'); return f; };
  app.patch('/api/projects/:id/findings/:fid', wrap((q) => {
    idle();
    const p = project(q);
    const f = finding(q, p);
    const { cause, status: st, note } = q.body;
    if (cause !== undefined) {
      need(['Produktfehler', 'Testfehler', 'Umgebungsproblem', 'Duplikat'].includes(cause), 'Unbekannte Einordnung.');
      f.cause = cause;
      if (f.status === 'gefunden') f.status = 'eingeordnet';
    }
    if (note !== undefined) f.note = String(note).slice(0, 2000);
    if (st !== undefined) {
      need(['fix-pruefen', 'geschlossen'].includes(st), 'Unbekannter Status.');
      need(f.cause, 'Bitte die Abweichung zuerst einordnen.');
      need(f.status !== 'geschlossen', 'Die Abweichung ist bereits geschlossen.');
      f.status = st;
    }
    log(p, 'Abweichung bearbeitet', [cause, st, note !== undefined && 'Notiz geändert'].filter(Boolean).join(', '), 'ok', f.id);
    store.save(p);
  }));
  app.post('/api/projects/:id/findings/:fid/repair', wrap((q) => {
    idle();
    const p = project(q);
    const f = finding(q, p);
    need(f.repair, 'Es gibt keinen Reparaturvorschlag.');
    const tc = p.cases.find((c) => c.id === f.caseId);
    if (q.body.decision === 'uebernehmen') {
      applyRepair(tc, f.repair);
      const c = classifyCase(tc);
      tc.control = c.level; tc.controlReason = c.reason;
      f.cause = 'Testfehler';
      f.status = 'fix-pruefen';
      log(p, 'Reparatur freigegeben', `${locatorCode(f.repair.from)} → ${locatorCode(f.repair.to)}`, 'ok', tc.id);
    } else log(p, 'Reparatur abgelehnt', '', 'ok', tc.id);
    f.repair = null;
    store.save(p);
  }));

  // ---------- Dateien ----------
  app.get('/api/projects/:id/audit', wrap((q) => { const a = store.auditOf(project(q).id); return { entries: a.read().slice(-1000).reverse(), check: a.verify() }; }));
  app.get('/api/projects/:id/audit.jsonl', (q, r) => { const p = store.get(q.params.id); if (!p) return r.status(404).end(); r.download(path.join(store.dirOf(p.id), 'protokoll.jsonl')); });
  app.get('/files/:id/*rest', (q, r) => {
    const rel = [].concat(q.params.rest).join('/');
    if (!store.get(q.params.id) || !/^(seiten\/S\d+\.jpg|laeufe\/L-\d+\/bilder\/TC-\d+-\d+-(\d+|fehler)\.jpg)$/.test(rel)) return r.status(404).end();
    r.sendFile(rel, { root: store.dirOf(q.params.id) }, (e) => { if (e && !r.headersSent) r.status(404).end(); });
  });
  app.post('/api/projects/:id/trace', wrap((q) => {
    const p = project(q);
    const f = p.findings.find((x) => x.id === q.body.findingId);
    need(f, 'Abweichung nicht gefunden.');
    const dir = path.join(store.dirOf(p.id), 'laeufe', evidenceRun(p, f), 'test-results');
    const hit = fs.existsSync(dir) && fs.readdirSync(dir).filter((d) => d.startsWith(f.caseId)).map((d) => path.join(dir, d, 'trace.zip')).filter((x) => fs.existsSync(x)).at(-1);
    need(hit, 'Für diese Abweichung gibt es keinen Trace. Testfälle mit Zugangsdaten werden bewusst ohne Trace ausgeführt.');
    spawn(process.execPath, [playwrightCli, 'show-trace', hit], { detached: true, stdio: 'ignore' }).unref();
  }));

  app.use('/api', (_q, r) => r.status(404).json({ error: 'Diese Funktion kennt das laufende Cockpit nicht. Bitte mit „npm start“ neu starten.' }));
  app.use(express.static(PUBLIC));

  // Berichte laufen auf einem eigenen Port. Skripte darin haben so keinen Zugriff auf das Cockpit.
  reports.disable('x-powered-by');
  reports.use((q, r, next) => {
    if (!/^(localhost|127\.0\.0\.1):\d+$/.test(q.headers.host ?? '')) return r.status(403).end();
    // Allure bindet Google Analytics ein. Berichte sollen den Rechner nicht verlassen, deshalb nur lokale Quellen.
    r.set({ 'Content-Security-Policy': "default-src 'self' 'unsafe-inline' 'unsafe-eval' data: blob:; frame-ancestors 'self'", 'Referrer-Policy': 'no-referrer' });
    next();
  });
  reports.get('/:id/bericht.html', (q, r) => {
    const p = store.get(q.params.id);
    if (!p?.plan) return r.status(404).send('Noch kein Bericht.');
    if (q.query.download) r.attachment(`testbericht-${p.name.replace(/[^a-z0-9.-]/gi, '-')}.html`);
    r.set('Cache-Control', 'no-store'); // immer frisch aus den aktuellen Daten
    r.type('html').send(stakeholderReport(p, { live: !q.query.download }));
  });
  reports.use('/:id/:run/allure', (q, r, next) => {
    if (!store.get(q.params.id) || !/^L-\d+$/.test(q.params.run)) return r.status(404).end();
    express.static(path.join(store.dirOf(q.params.id), 'laeufe', q.params.run, 'allure'))(q, r, next);
  });

  return { app, reports, control };
}

