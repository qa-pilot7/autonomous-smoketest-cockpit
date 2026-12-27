// Kontrollstelle für Pause und Stopp. Jede Aktion eines Agenten geht vorher durch before().
export class StoppedError extends Error { constructor() { super('Vom Nutzer gestoppt.'); this.name = 'StoppedError'; } }

export class Control {
  state = 'bereit'; // bereit | laeuft | pausiert | gestoppt
  job = null;
  #waiters = [];
  constructor(onChange = () => {}) { this.onChange = onChange; }

  start(job) {
    if (this.job) throw new Error('Es läuft bereits ein Agent. Bitte warten oder stoppen.');
    this.job = job;
    this.state = 'laeuft';
    this.onChange();
  }
  pause() { if (this.state === 'laeuft') { this.state = 'pausiert'; this.onChange(); } }
  resume() { if (this.state === 'pausiert') { this.state = 'laeuft'; this.#wake(); this.onChange(); } }
  stop() {
    if (!this.job || this.state === 'gestoppt') return;
    this.state = 'gestoppt';
    this.#wake();
    for (const fn of this.job.onStop ?? []) fn();
    this.onChange();
  }
  finish() { this.job = null; this.state = 'bereit'; this.#wake(); this.onChange(); }
  #wake() { for (const w of this.#waiters.splice(0)) w(); }

  /** Wartet bei Pause und wirft bei Stopp. */
  async before() {
    while (this.state === 'pausiert') await new Promise((r) => this.#waiters.push(r));
    if (this.state !== 'laeuft') throw new StoppedError();
  }
}
