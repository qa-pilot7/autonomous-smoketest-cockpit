// Startet das Cockpit. Prüft vorher, ob alles da ist, und sagt sonst genau, was fehlt.
import fs from 'node:fs';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const [major, minor] = process.versions.node.split('.').map(Number);
if (major < 22 || (major === 22 && minor < 18)) {
  console.error(`\nNode.js ${process.versions.node} ist zu alt. Benötigt wird Version 22.18 oder neuer: https://nodejs.org\n`);
  process.exit(1);
}
if (!fs.existsSync(path.join(root, 'node_modules', '@playwright', 'test'))) {
  console.error('\nBitte zuerst "npm install" in diesem Ordner ausführen, danach "npm start".\n');
  process.exit(1);
}
if (fs.existsSync(path.join(root, '.env'))) process.loadEnvFile(path.join(root, '.env'));

const { chromium } = await import('@playwright/test');
const canLaunch = () => chromium.launch().then((b) => b.close().then(() => null), (e) => e);
let problem = await canLaunch();
if (problem && /Executable doesn't exist/i.test(problem.message)) {
  console.log('\nDer Testbrowser fehlt noch und wird einmalig geladen. Das dauert je nach Verbindung ein paar Minuten.\n');
  spawnSync(process.execPath, [path.join(root, 'node_modules', '@playwright', 'test', 'cli.js'), 'install', 'chromium'], { stdio: 'inherit', cwd: root });
  problem = await canLaunch();
}
if (problem) {
  console.error(`\nDer Testbrowser startet nicht:\n${problem.message.split('\n').slice(0, 6).join('\n')}\n\nUnter Linux hilft oft: npx playwright install --with-deps chromium\n`);
  process.exit(1);
}

const port = Number(process.env.PORT) || 4300;
const { createCockpit } = await import('./src/server.mjs');
const { createDemo } = await import('./demo/server.mjs');
const { app, reports, control } = createCockpit({ port });
const listen = (a, p) => new Promise((resolve, reject) => { const s = a.listen(p, '127.0.0.1', (e) => (e ? reject(e) : resolve(s))); s.on('error', reject); });
try {
  await listen(app, port);
  await listen(reports, port + 1);
  await listen(createDemo(), port + 2);
} catch (e) {
  console.error(e.code === 'EADDRINUSE' ? `\nPort ${e.port} ist belegt. Läuft das Cockpit schon? Sonst mit anderem Port starten, zum Beispiel: PORT=4400 npm start\n` : e);
  process.exit(1);
}

const url = `http://localhost:${port}/`;
console.log(`\nQA-Cockpit läuft:  ${url}\nÜbungsseite:       http://localhost:${port + 2}/\nBeenden mit Strg+C\n`);
if (!process.env.QA_NO_OPEN) {
  const [cmd, args] = process.platform === 'darwin' ? ['open', [url]] : process.platform === 'win32' ? ['cmd', ['/c', 'start', '', url]] : ['xdg-open', [url]];
  spawn(cmd, args, { stdio: 'ignore', detached: true }).on('error', () => {}).unref();
}
let closing = false;
for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => {
  if (closing) process.exit(0);
  closing = true;
  if (!control.job) process.exit(0);
  console.log('\nDer laufende Agent wird gestoppt.');
  control.stop();
  const t = setInterval(() => { if (!control.job) { clearInterval(t); process.exit(0); } }, 200);
  setTimeout(() => process.exit(0), 8000);
});
