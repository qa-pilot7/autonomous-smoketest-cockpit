// Lädt und prüft alle Agenten. Ein Agent ist ein Ordner mit agent.json (Beschreibung, Standardwerte) und index.mjs (Ablauf).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { z } from 'zod';

const DIR = path.dirname(fileURLToPath(import.meta.url));

/** Was ein Agent bekommen kann. Die Umsetzung liegt im Server, Einstellungen können nichts hinzufügen. */
export const CAPABILITIES = ['site.read', 'ai.suggest', 'tests.run'];
export const EFFORTS = ['low', 'medium', 'high'];

const Limit = z.strictObject({ label: z.string().min(1), default: z.int(), min: z.int(), max: z.int() })
  .refine((l) => l.min <= l.default && l.default <= l.max, 'Standardwert liegt außerhalb der Grenzen');
export const AgentSchema = z.strictObject({
  id: z.string().regex(/^[a-z][a-z0-9-]*$/),
  name: z.string().min(1),
  order: z.int(),
  may: z.string(),
  never: z.string(),
  todo: z.strictObject({ tab: z.string(), label: z.string() }),
  capabilities: z.array(z.enum(CAPABILITIES)),
  ai: z.strictObject({ effort: z.enum(EFFORTS), hint: z.string() }).nullable(),
  limits: z.record(z.string(), Limit),
  skills: z.array(z.string()),
}).refine((a) => !!a.ai === a.capabilities.includes('ai.suggest'), 'ai und die Fähigkeit ai.suggest gehören zusammen');

export async function loadAgents(dir = DIR) {
  const out = [];
  for (const d of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, d.name, 'agent.json');
    if (!d.isDirectory() || !fs.existsSync(file)) continue;
    let def;
    try { def = AgentSchema.parse(JSON.parse(fs.readFileSync(file, 'utf8'))); } catch (e) {
      throw new Error(`Agent „${d.name}“ ist falsch beschrieben (${file}): ${e.issues?.map((i) => `${i.path.join('.') || 'agent.json'}: ${i.message}`).join('; ') ?? e.message}`);
    }
    if (def.id !== d.name) throw new Error(`Agent „${d.name}“: Die id muss wie der Ordner heißen.`);
    const mod = await import(pathToFileURL(path.join(dir, d.name, 'index.mjs')).href);
    if (typeof mod.run !== 'function') throw new Error(`Agent „${d.name}“: index.mjs muss run(ctx) exportieren.`);
    if (def.ai && (typeof mod.preview !== 'function' || typeof mod.trial !== 'function')) throw new Error(`Agent „${d.name}“: Mit KI muss index.mjs auch preview und trial exportieren.`);
    out.push(Object.freeze({ ...def, task: mod.task, run: mod.run, preview: mod.preview, trial: mod.trial }));
  }
  return out.sort((a, b) => a.order - b.order);
}

export const agents = await loadAgents();
export const agentById = (id) => agents.find((a) => a.id === id);
