// Einstellungen der Agenten. Rangfolge: Standard aus agent.json, dann data/agenten.json, dann das Projekt.
// Rechte und Freigaberegeln sind bewusst nicht einstellbar, sie stehen in rules.mjs und guard.mjs.
import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';
import { CONFIG } from './store.mjs';
import { agents, EFFORTS } from './agents/registry.mjs';
import { usableSkills } from './skills.mjs';
import { MODEL, MODELS } from './ai.mjs';

const FILE = path.join(CONFIG, 'agenten.json');

const schemaOf = (def) => z.strictObject({
  limits: z.strictObject(Object.fromEntries(Object.entries(def.limits).map(([k, l]) => [k, z.int().min(l.min).max(l.max).optional()]))).optional(),
  ...(def.ai && { model: z.enum(MODELS).nullable().optional(), effort: z.enum(EFFORTS).optional(), skills: z.array(z.string()).max(5).optional() }),
});

export function checkSettings(def, raw) {
  const r = schemaOf(def).safeParse(raw);
  if (r.success) return r.data;
  const i = r.error.issues[0];
  const limit = i.path[0] === 'limits' && def.limits[i.path[1]];
  throw new Error(limit ? `${limit.label}: Erlaubt sind ganze Zahlen von ${limit.min} bis ${limit.max}.`
    : i.code === 'unrecognized_keys' ? `Nicht einstellbar: ${i.keys.join(', ')}.`
      : i.path[0] === 'skills' ? 'Höchstens 5 Skills je Agent.' : `Ungültiger Wert für ${i.path.join('.') || 'die Einstellungen'}.`);
}
/** Beim Speichern müssen die Skills existieren, beim Lesen darf einer inzwischen fehlen. */
export function checkForSave(def, raw) {
  const s = checkSettings(def, raw);
  const known = usableSkills();
  const missing = s.skills?.filter((n) => !known.has(n)) ?? [];
  if (missing.length) throw new Error(`Skill nicht gefunden: ${missing.join(', ')}.`);
  return s;
}

function readFile() {
  if (!fs.existsSync(FILE)) return {};
  let j;
  try { j = JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch { j = null; }
  if (!j || typeof j !== 'object' || Array.isArray(j)) throw new Error(`${FILE} ist kein gültiges JSON. Bitte korrigieren oder löschen.`);
  return j;
}
const attempt = (fn) => { try { return { value: fn() }; } catch (e) { return { error: e.message }; } };

/** Einstellungen für alle Projekte. Fehlerhafte Angaben werden gemeldet, dann gilt der Standard. */
export function globalSettings() {
  const file = attempt(readFile);
  if (file.error) return { settings: {}, problems: [file.error] };
  const settings = {}, problems = [];
  for (const def of agents) {
    if (file.value[def.id] === undefined) continue;
    const r = attempt(() => checkSettings(def, file.value[def.id]));
    if (r.error) problems.push(`Einstellungen für ${def.name} werden ignoriert. ${r.error}`); else settings[def.id] = r.value;
  }
  return { settings, problems };
}
export function saveGlobal(def, settings) {
  const all = readFile(); // wirft bei defekter Datei, statt sie zu überschreiben
  if (settings) all[def.id] = checkForSave(def, settings); else delete all[def.id];
  fs.mkdirSync(CONFIG, { recursive: true });
  fs.writeFileSync(FILE + '.tmp', JSON.stringify(all, null, 2) + '\n');
  fs.renameSync(FILE + '.tmp', FILE);
}

/** Was für diesen Agenten in diesem Projekt tatsächlich gilt. */
export function effectiveConfig(def, project) {
  const g = globalSettings().settings[def.id] ?? {};
  const p = attempt(() => checkSettings(def, project?.agentConfig?.[def.id] ?? {})).value ?? {};
  const limits = { ...Object.fromEntries(Object.entries(def.limits).map(([k, l]) => [k, l.default])), ...g.limits, ...p.limits };
  if (!def.ai) return { limits };
  const known = usableSkills();
  const names = p.skills ?? g.skills ?? def.skills;
  const model = p.model !== undefined ? p.model : g.model ?? null;
  return {
    limits, model: model ?? MODEL, modelChoice: model, effort: p.effort ?? g.effort ?? def.ai.effort,
    skills: names.filter((n) => known.has(n)).map((n) => known.get(n)), missingSkills: names.filter((n) => !known.has(n)),
  };
}
/** Kurzfassung für das Protokoll, mit Skill-Versionen. */
export const describeConfig = (c, useAi) => [
  ...(c.model ? [useAi ? `KI ${c.model}, Aufwand ${c.effort}` : 'ohne KI'] : []),
  ...Object.entries(c.limits).map(([k, v]) => `${k} ${v}`),
  ...(c.model && useAi ? [`Skills: ${c.skills.map((s) => `${s.name}@${s.version}`).join(', ') || 'keine'}`] : []),
].join(' · ');
