// Testlauf: startet Playwright als eigenen Prozess. Jeder Schritt fragt vorher die Kontrollstelle.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawn } from 'node:child_process';
import treeKill from 'tree-kill';
import { ROOT, dirOf } from './store.mjs';
import { decideStep, mayRun, riskLabel, riskLevel } from './rules.mjs';
import { describeStep } from './agents/design/cases.mjs';
import { generateSpec, proposeRepair } from './agents/e2e/spec.mjs';

const cli = (...parts) => path.join(ROOT, 'node_modules', ...parts, 'cli.js');
export const playwrightCli = cli('@playwright', 'test');
const allureCli = cli('allure');

const envWithoutAi = () => Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('ANTHROPIC_')));
const exec = (args, opts) => new Promise((resolve) => {
  const child = spawn(process.execPath, args, { ...opts, stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });
  let out = '';
  const add = (d) => { out = (out + d).slice(-8000); };
  child.stdout.on('data', add);
  child.stderr.on('data', add);
  child.on('error', (e) => resolve({ code: -1, out: e.message }));
  child.on('close', (code) => resolve({ code, out }));
  opts.onChild?.(child);
});

/** Kurzfassung einer Playwright-Meldung in verständlicher Sprache. */
export function plainError(error) {
  if (!error) return '';
  const lines = error.split('\n');
  const head = lines[0].replace(/^(Error|TimeoutError|TypeError):\s*/, '').trim();
  const items = lines.map((l) => l.match(/^\+\s+"(.*)",?$/)?.[1]).filter(Boolean).slice(0, 5);
  if (items.length) return `${head}: ${items.join('; ')}`;
  const got = /(Pixel|Antwortstatus)/.test(head) && error.match(/Received:\s+(\S+)/)?.[1];
  if (got) return `${head}: ${got}`;
  if (/^(locator|page)\.\w+: .*(Timeout|exceeded)/i.test(head)) return 'Ein Element wurde nicht rechtzeitig gefunden oder war nicht bedienbar';
  return head;
}

/** Erster Verdacht zur Einordnung. Entscheiden muss der Mensch. */
export function guessCause(r) {
  const e = r.error ?? '';
  if (/blockiert automatisierte|net::|ERR_|Status (403|429)|nicht erlaubte Domain|Zugangsdaten fehlen|Kontrollstelle/i.test(e) || r.blocked?.some((b) => b.why === 'domain')) return 'Umgebungsproblem';
  if (r.repair || r.locatorMissing) return 'Testfehler';
  return 'Produktfehler';
}

/** Alle Schreibweisen, in denen ein Passwort in Adressen, JSON oder HTML auftauchen kann. */
function spellings(pw) {
  const enc = encodeURIComponent(pw);
  const json = JSON.stringify(pw).slice(1, -1);
  const html = pw.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const all = [pw, enc, enc.replace(/%20/g, '+'), String(new URLSearchParams({ p: pw })).slice(2), encodeURI(pw), json, html, html.replace(/'/g, '&#39;')];
  return [...new Set(all)].sort((a, b) => b.length - a.length);
}
/** Technische Schlüssel im Allure-Format. Darin steht nie Text der Website. */
const ID_KEYS = new Set(['uuid', 'historyId', 'testCaseId', 'status', 'stage', 'source', 'type']);

/** Lauf, aus dem das Fehlerbild einer Abweichung stammt. Nach einem bestandenen Nachtest ist das nicht der letzte. */
export const evidenceRun = (project, f) => project.runs.findLast((r) => ['fehlgeschlagen', 'instabil'].includes(r.results[f.caseId]?.status))?.id ?? f.lastRun;

export class TestRun {
  constructor({ project, run, cases, secrets, headed, gateUrl, emit, audit, retries = 1 }) {
    Object.assign(this, { project, run, cases, secrets, headed, gateUrl, emit, audit, retries });
    this.token = crypto.randomBytes(24).toString('hex');
    this.dir = path.join(dirOf(project.id), 'laeufe', run.id);
    this.byId = new Map(cases.map((c) => [c.id, c]));
    this.stopped = false;
  }

  redact(text) {
    const pw = this.secrets?.password;
    if (!pw || !text) return text;
    return spellings(pw).reduce((t, x) => t.split(x).join('•••'), text);
  }
  /** Ersetzt nur Werte, damit ein Passwort wie „test“ keine Berichtsdatei zerstört. */
  redactJson(text) {
    if (!this.secrets?.password) return text;
    let data;
    try { data = JSON.parse(text); } catch { return this.redact(text); }
    return JSON.stringify(data, (key, v) => (typeof v === 'string' && !ID_KEYS.has(key) ? this.redact(v) : v));
  }

  // ---- Fragen des Testprozesses ----
  before({ caseId, index, attempt }, control) {
    const tc = this.byId.get(caseId);
    if (!tc) return { decision: 'gesperrt', reason: 'Testfall gehört nicht zu diesem Lauf.' };
    if (this.stopped || !['laeuft', 'pausiert'].includes(control.state)) return { decision: 'gesperrt', reason: 'Vom Nutzer gestoppt.' };
    if (control.state === 'pausiert') return { decision: 'warten' };
    const ctx = { baseUrl: this.project.baseUrl, allowedHosts: this.project.allowedHosts };
    const d = decideStep(tc, index, ctx);
    const step = [...tc.steps, ...tc.expected][index];
    const text = step ? describeStep(step) : `Schritt ${index}`;
    this.audit.log({ actor: 'E2E-Tests', action: text, detail: d.ok ? (attempt ? 'Wiederholung' : '') : d.reason, status: d.ok ? 'erlaubt' : 'gesperrt', ref: `${this.run.id}/${caseId}` });
    if (!d.ok) return { decision: 'gesperrt', reason: d.reason };
    this.emit({ agent: 'e2e', action: text, caseId, title: tc.title, next: [...tc.steps, ...tc.expected][index + 1] ? describeStep([...tc.steps, ...tc.expected][index + 1]) : null });
    return { decision: 'erlaubt' };
  }
  after({ caseId, image }) {
    if (!this.byId.has(caseId) || (image && !/^TC-\d+-\d+-\d+\.jpg$/.test(image))) return;
    if (image) { (this.run.images[caseId] ??= []).push(image); this.emit({ image: `laeufe/${this.run.id}/bilder/${image}` }); }
  }
  end({ caseId, attempt, status, failedIndex, durationMs, error, blocked, url, inventory, image }) {
    const tc = this.byId.get(caseId);
    if (!tc) return;
    const prev = this.run.results[caseId];
    const passed = status === 'passed';
    const r = {
      status: passed ? (prev && prev.status !== 'bestanden' ? 'instabil' : 'bestanden') : this.stopped ? 'abgebrochen' : 'fehlgeschlagen',
      attempts: attempt + 1, durationMs, url: this.redact(url), blocked: blocked?.map((b) => ({ ...b, url: this.redact(b.url) })),
      error: passed ? (prev?.error ?? null) : this.redact(error), failedIndex: passed ? -1 : failedIndex, repair: null, locatorMissing: false,
      image: passed ? this.run.images[caseId]?.at(-1) : image === `${caseId}-${attempt}-fehler.jpg` ? image : null,
    };
    if (!passed && !this.stopped && failedIndex >= 0 && failedIndex < tc.steps.length && tc.steps[failedIndex].target && /waiting for|Timeout/i.test(error ?? '')) {
      const page = this.project.exploration.pages.find((p) => p.path === tc.path);
      const key = JSON.stringify(tc.steps[failedIndex].target);
      const original = page?.elements.find((e) => JSON.stringify(e.target) === key);
      r.locatorMissing = !!inventory && !inventory.some((e) => JSON.stringify({ ...e.target, desc: 0 }) === JSON.stringify({ ...tc.steps[failedIndex].target, desc: 0 }));
      if (r.locatorMissing) r.repair = proposeRepair(tc, failedIndex, original, inventory);
    }
    if (!passed) r.suspect = guessCause(r);
    this.run.results[caseId] = r;
    this.audit.log({ actor: 'E2E-Tests', action: `Ergebnis: ${r.status}`, detail: r.error ? r.error.split('\n')[0] : '', status: passed ? 'ok' : 'fehler', ref: `${this.run.id}/${caseId}` });
    this.emit({ result: true });
  }

  stop() {
    this.stopped = true;
    // Kurz Zeit geben, damit Belege geschrieben werden, danach alle Browserprozesse beenden.
    if (this.child?.pid) setTimeout(() => { if (this.child.exitCode === null) treeKill(this.child.pid, 'SIGKILL'); }, 3000).unref();
  }

  async execute() {
    const testDir = path.join(dirOf(this.project.id), 'tests');
    fs.mkdirSync(testDir, { recursive: true });
    fs.mkdirSync(path.join(this.dir, 'bilder'), { recursive: true });
    for (const f of fs.readdirSync(testDir)) if (f.endsWith('.spec.ts')) fs.rmSync(path.join(testDir, f));
    const rel = path.relative(testDir, path.join(ROOT, 'runner', 'cockpit.ts')).split(path.sep).join('/');
    const runnable = this.project.cases.filter((c) => mayRun(c).ok);
    for (const tc of runnable) {
      const risk = this.project.risks.find((r) => r.id === tc.riskId);
      fs.writeFileSync(path.join(testDir, `${tc.id}.spec.ts`), generateSpec(tc, risk, rel));
    }
    this.audit.log({ actor: 'E2E-Tests', action: `Testcode für ${runnable.length} Testfälle erzeugt`, ref: this.run.id });

    // Der Testprozess bekommt nur, was er braucht. Der KI-Schlüssel gehört nicht dazu.
    const parent = envWithoutAi();
    const env = {
      ...parent,
      QA_TEST_DIR: testDir, QA_RUN_DIR: this.dir, QA_BASE_URL: this.project.baseUrl,
      QA_ALLOWED_HOSTS: JSON.stringify(this.project.allowedHosts), QA_GATE_URL: this.gateUrl, QA_GATE_TOKEN: this.token,
      QA_RETRIES: String(this.retries), QA_HEADED: this.headed ? '1' : '', QA_REJECT_COOKIES: this.project.rejectCookieBanner ? '1' : '',
      QA_USERNAME: this.secrets?.username ?? '', QA_PASSWORD: this.secrets?.password ?? '',
    };
    const args = [playwrightCli, 'test', '-c', path.join(ROOT, 'runner', 'playwright.config.ts'), ...this.cases.map((c) => `${c.id}\\.spec\\.ts`)];
    const { out } = await exec(args, { cwd: ROOT, env, onChild: (c) => { this.child = c; if (this.stopped) this.stop(); } });

    for (const c of this.cases) this.run.results[c.id] ??= { status: this.stopped ? 'nicht ausgeführt' : 'abgebrochen', error: this.stopped ? null : this.redact(out.slice(-600)), attempts: 0, suspect: 'Umgebungsproblem' };
    // Kein einziges Ergebnis und kein Stopp: Der Testprozess selbst ist gescheitert.
    this.crashed = !this.stopped && this.cases.every((c) => this.run.results[c.id].attempts === 0) ? this.redact(out).replace(/\u001b\[[0-9;]*m/g, '').trim().slice(-300) || 'keine Meldung' : null;
    await this.report();
  }

  /** Entfernt das Passwort aus allen Textdateien, auch aus den Fehlerbeschreibungen von Playwright. */
  clean(dir) {
    if (!this.secrets?.password || !fs.existsSync(dir)) return;
    for (const d of fs.readdirSync(dir, { withFileTypes: true })) {
      const file = path.join(dir, d.name);
      if (d.isDirectory()) { this.clean(file); continue; }
      if (!/\.(json|txt|md|html)$/.test(d.name)) continue;
      const text = fs.readFileSync(file, 'utf8');
      const clean = d.name.endsWith('.json') ? this.redactJson(text) : this.redact(text);
      if (clean !== text) fs.writeFileSync(file, clean);
    }
  }

  async report() {
    const results = path.join(this.dir, 'allure-results');
    for (const dir of [results, path.join(this.dir, 'test-results')]) this.clean(dir);
    if (!fs.existsSync(results)) return;
    const { code, out } = await exec([allureCli, 'generate', results, '-o', path.join(this.dir, 'allure'), '--name', `${this.project.name} ${this.run.id}`, '--config', path.join(ROOT, 'runner', 'allurerc.mjs')], { cwd: this.dir, env: { ...envWithoutAi(), ALLURE_NO_ANALYTICS: '1' } });
    this.run.allure = code === 0 && fs.existsSync(path.join(this.dir, 'allure', 'index.html'));
    if (!this.run.allure) this.audit.log({ actor: 'E2E-Tests', action: 'Allure-Bericht konnte nicht erzeugt werden', detail: out.slice(-300), status: 'fehler', ref: this.run.id });
  }
}

// ---------- Auswertung ----------
/** Legt Abweichungen an oder führt sie fort. Geschlossen wird nur durch den Nutzer. */
export function updateFindings(project, run) {
  for (const [caseId, r] of Object.entries(run.results)) {
    const tc = project.cases.find((c) => c.id === caseId);
    if (!tc) continue;
    if (['bestanden', 'instabil', 'fehlgeschlagen'].includes(r.status)) tc.last = { runId: run.id, status: r.status, at: run.startedAt };
    const open = project.findings.find((f) => f.caseId === caseId && f.status !== 'geschlossen');
    if (r.status === 'fehlgeschlagen' || r.status === 'instabil') {
      const data = { lastRun: run.id, error: r.error, image: r.image, attempt: r.attempts, suspect: r.status === 'instabil' ? 'Testfehler' : r.suspect, repair: r.repair, flaky: r.status === 'instabil', url: r.url, failedIndex: r.failedIndex };
      if (open) {
        Object.assign(open, data);
        if (open.status === 'fix-pruefen') { open.status = 'wieder-offen'; }
        open.retestPassed = false;
      } else {
        const risk = project.risks.find((x) => x.id === tc.riskId);
        project.findings.push({ id: `F-${String(project.findings.length + 1).padStart(3, '0')}`, caseId, title: tc.title, status: 'gefunden', cause: null, severity: riskLabel(riskLevel(risk)), firstRun: run.id, note: '', retestPassed: false, ...data });
      }
    } else if (r.status === 'bestanden' && open) {
      open.lastRun = run.id;
      open.retestPassed = true;
    }
  }
}

const MEASURED = ['bestanden', 'instabil', 'fehlgeschlagen'];
/** Zählt die Ergebnisse eines Laufs. Alles ohne echtes Ergebnis gilt als nicht zu Ende. */
export function countRun(run) {
  const v = Object.values(run.results);
  const n = (s) => v.filter((r) => r.status === s).length;
  const c = { passed: n('bestanden'), flaky: n('instabil'), failed: n('fehlgeschlagen') };
  return { ...c, total: run.caseIds.length, open: run.caseIds.length - c.passed - c.flaky - c.failed };
}
/** Auf welchem Lauf der Stand beruht. Laufende Läufe und Läufe ohne Ergebnis zählen nicht. */
function dataBasis(project, active) {
  const ended = project.runs.filter((r) => r.status !== 'laeuft');
  const run = ended.findLast((r) => Object.values(r.results).some((x) => MEASURED.includes(x.status)));
  const newest = ended.at(-1);
  return {
    asOf: run ? { runId: run.id, at: run.finishedAt ?? run.startedAt } : null,
    older: run ? active.filter((c) => c.last && c.last.runId !== run.id).length : 0,
    running: project.runs.at(-1)?.status === 'laeuft' ? project.runs.at(-1).id : null,
    incomplete: newest && newest.status !== 'fertig' ? { runId: newest.id, status: newest.status } : null,
  };
}

export function summarize(project) {
  const active = project.cases.filter((c) => c.status !== 'abgelehnt');
  const by = (s) => active.filter((c) => c.last?.status === s).length;
  const openFindings = project.findings.filter((f) => f.status !== 'geschlossen');
  const coverage = project.risks.filter((r) => r.included).map((r) => {
    const cs = active.filter((c) => c.riskId === r.id);
    const run = cs.filter((c) => c.last);
    return { riskId: r.id, title: r.title, level: riskLevel(r), cases: cs.length, run: run.length, passed: run.filter((c) => c.last.status === 'bestanden').length, waiting: cs.filter((c) => c.status === 'wartet').length };
  });
  const high = coverage.filter((c) => c.level >= 6);
  const started = active.length > 0;
  const noHigh = started && !high.length && active.some((c) => c.last); // ohne hohe Risiken bleibt nichts offen
  const approvedHigh = active.filter((c) => c.status === 'freigegeben' && high.some((h) => h.riskId === c.riskId));
  const highOpen = openFindings.filter((f) => high.some((h) => h.riskId === project.cases.find((c) => c.id === f.caseId)?.riskId));
  return {
    ...dataBasis(project, active),
    closed: project.findings.length - openFindings.length,
    untested: coverage.filter((c) => !c.run),
    total: active.length, passed: by('bestanden'), failed: by('fehlgeschlagen'), flaky: by('instabil'), notRun: active.filter((c) => !c.last).length,
    known: openFindings.filter((f) => f.cause === 'Produktfehler').length,
    toCheck: openFindings.filter((f) => !f.cause).length,
    coverage,
    exit: [
      { text: 'Alle freigegebenen Testfälle zu hohen Risiken sind ausgeführt', met: noHigh || (approvedHigh.length > 0 && approvedHigh.every((c) => c.last)) },
      { text: 'Zu hohen Risiken ist keine Abweichung offen', met: noHigh || (approvedHigh.length > 0 && approvedHigh.every((c) => c.last) && highOpen.length === 0) },
      { text: 'Zu hohen Risiken wartet kein Testfall mehr auf eine Entscheidung', met: started && high.every((h) => h.waiting === 0) },
      { text: 'Zu jedem hohen Risiko gibt es mindestens einen Testfall', met: started && high.every((h) => h.cases > 0) },
    ],
  };
}
