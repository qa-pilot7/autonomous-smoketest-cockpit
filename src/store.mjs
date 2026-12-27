// Ablage als lesbare Dateien unter data/projekte/<id>/.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Audit } from './audit.mjs';

export const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
// Immer der echte Pfad: Über einen Symlink findet Playwright die erzeugten Tests nicht.
const real = (dir) => { fs.mkdirSync(dir, { recursive: true }); return fs.realpathSync(dir); };
export const DATA = real(process.env.QA_DATA_DIR || path.join(ROOT, 'data', 'projekte'));
/** Einstellungen und eigene Skills. Mit eigener Datenablage (Tests) liegen sie dort. */
export const CONFIG = real(process.env.QA_DATA_DIR || path.join(ROOT, 'data'));

const projects = new Map();
const audits = new Map();

export const dirOf = (id) => path.join(DATA, id);

for (const id of fs.readdirSync(DATA)) {
  const file = path.join(DATA, id, 'projekt.json');
  if (!fs.existsSync(file)) continue;
  try {
    const p = JSON.parse(fs.readFileSync(file, 'utf8'));
    for (const r of p.runs) if (r.status === 'laeuft') r.status = 'abgebrochen';
    if (p.phase === 'erkundung') { p.phase = 'neu'; p.notice = { kind: 'warn', text: 'Die Erkundung wurde durch einen Neustart unterbrochen.' }; }
    if (p.phase === 'plan' && p.plan) p.plan.approvedAt = null; // Testentwurf wurde unterbrochen
    projects.set(id, p);
  } catch (e) { console.warn(`Projekt ${id} ist nicht lesbar und wird übersprungen: ${e.message}`); }
}

export const list = () => [...projects.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
export const get = (id) => projects.get(id);

export function save(p) {
  fs.mkdirSync(dirOf(p.id), { recursive: true });
  const file = path.join(dirOf(p.id), 'projekt.json');
  fs.writeFileSync(file + '.tmp', JSON.stringify(p, null, 2));
  fs.renameSync(file + '.tmp', file);
  projects.set(p.id, p);
}

export function auditOf(id) {
  if (!audits.has(id)) {
    fs.mkdirSync(dirOf(id), { recursive: true });
    audits.set(id, new Audit(path.join(dirOf(id), 'protokoll.jsonl')));
  }
  return audits.get(id);
}

export function remove(id) {
  if (!projects.has(id)) return;
  fs.rmSync(dirOf(id), { recursive: true, force: true });
  projects.delete(id);
  audits.delete(id);
}
