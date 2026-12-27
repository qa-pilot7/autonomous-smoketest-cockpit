// Protokoll: nur anhängen, jede Zeile enthält den Hash der vorherigen.
// Lässt sich eine Zeile nicht schreiben, wirft log() und der Schritt findet nicht statt.
import fs from 'node:fs';
import crypto from 'node:crypto';

const hash = (o) => crypto.createHash('sha256').update(JSON.stringify(o)).digest('hex');

export class Audit {
  constructor(file) {
    this.file = file;
    const all = this.read();
    this.last = all.at(-1)?.hash ?? 'start';
    this.count = all.length;
  }
  log({ actor, action, detail = '', status = 'ok', ref = '' }) {
    const entry = { nr: this.count + 1, time: new Date().toISOString(), actor, action, detail, status, ref, prev: this.last };
    entry.hash = hash(entry);
    fs.appendFileSync(this.file, JSON.stringify(entry) + '\n');
    this.last = entry.hash;
    this.count++;
    return entry;
  }
  read() {
    if (!fs.existsSync(this.file)) return [];
    return fs.readFileSync(this.file, 'utf8').split('\n').filter(Boolean).map((l) => { try { return JSON.parse(l); } catch { return { broken: true }; } });
  }
  /** Prüft die Kette und nennt die erste veränderte Zeile. */
  verify() {
    let prev = 'start';
    const all = this.read();
    for (const [i, e] of all.entries()) {
      const { hash: h, ...rest } = e;
      if (e.broken || e.prev !== prev || hash(rest) !== h) return { ok: false, line: i + 1 };
      prev = h;
    }
    return { ok: true, count: all.length };
  }
}
