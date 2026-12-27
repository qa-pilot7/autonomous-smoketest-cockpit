// Skills: Fachwissen als Text (SKILL.md). Sie ergänzen nur den KI-Prompt und enthalten nie ausführbaren Code.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { ROOT, CONFIG } from './store.mjs';

const BUILTIN = path.join(ROOT, 'skills');
const OWN = path.join(CONFIG, 'skills');
export const MAX_BODY = 8000;
const validName = (n) => typeof n === 'string' && n.length <= 64 && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(n);

/** Kopf mit name und description, danach die Anweisungen. */
export function parseSkill(text, folder) {
  const m = text.replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error('Der Kopf mit name und description fehlt.');
  const head = Object.fromEntries(m[1].split('\n').map((l) => l.match(/^(\w+):\s*(.*)$/)).filter(Boolean).map(([, k, v]) => [k, v.startsWith('"') ? JSON.parse(v) : v.trim()]));
  return check({ name: head.name, description: head.description, body: m[2].trim() }, folder);
}
function check({ name, description, body }, folder = name) {
  if (!validName(name)) throw new Error('Der Name darf nur Kleinbuchstaben, Ziffern und einzelne Bindestriche enthalten (höchstens 64 Zeichen).');
  if (name !== folder) throw new Error('Der Name muss wie der Ordner heißen.');
  if (!description || description.length > 300) throw new Error('Die Beschreibung fehlt oder ist länger als 300 Zeichen.');
  if (!body || body.length > MAX_BODY) throw new Error(`Die Anweisungen fehlen oder sind länger als ${MAX_BODY} Zeichen.`);
  return { name, description, body, version: crypto.createHash('sha256').update(JSON.stringify([description, body])).digest('hex').slice(0, 8) };
}

/** Liest bei jedem Aufruf neu, damit von Hand geänderte Dateien ohne Neustart gelten. */
export function listSkills() {
  const out = new Map();
  for (const [dir, source] of [[BUILTIN, 'mitgeliefert'], [OWN, 'eigener']]) {
    if (!fs.existsSync(dir)) continue;
    for (const d of fs.readdirSync(dir, { withFileTypes: true })) {
      const file = path.join(dir, d.name, 'SKILL.md');
      if (!d.isDirectory() || out.has(d.name) || !fs.existsSync(file)) continue;
      try { out.set(d.name, { ...parseSkill(fs.readFileSync(file, 'utf8'), d.name), source }); } catch (e) { out.set(d.name, { name: d.name, description: '', body: '', version: '', source, error: e.message }); }
    }
  }
  return [...out.values()].sort((a, b) => a.name.localeCompare(b.name));
}
export const usableSkills = () => new Map(listSkills().filter((s) => !s.error).map((s) => [s.name, s]));

export function saveSkill(input, { create }) {
  const s = check({ name: input.name, description: String(input.description ?? '').replace(/\s+/g, ' ').trim(), body: String(input.body ?? '').replace(/\r\n/g, '\n').trim() });
  const old = listSkills().find((x) => x.name === s.name);
  if (old?.source === 'mitgeliefert') throw new Error('Mitgelieferte Skills sind schreibgeschützt. Bitte unter neuem Namen kopieren.');
  if (create && old) throw new Error('Einen Skill mit diesem Namen gibt es schon.');
  if (!create && !old) throw new Error('Skill nicht gefunden.');
  const dir = path.join(OWN, s.name);
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, 'SKILL.md');
  fs.writeFileSync(file + '.tmp', `---\nname: ${s.name}\ndescription: ${JSON.stringify(s.description)}\n---\n\n${s.body}\n`);
  fs.renameSync(file + '.tmp', file);
  return s;
}
export function removeSkill(name) {
  const s = listSkills().find((x) => x.name === name);
  if (!s) throw new Error('Skill nicht gefunden.');
  if (s.source !== 'eigener') throw new Error('Mitgelieferte Skills lassen sich nicht löschen.');
  fs.rmSync(path.join(OWN, s.name), { recursive: true, force: true });
}
