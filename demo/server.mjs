// Übungsseite mit absichtlich eingebauten Fehlern. Die Liste steht in der README.
import express from 'express';

const USER = 'demo@example.com';
const PASS = 'geheim123';
const e = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export function createDemo() {
  const app = express();
  let variant = 'standard';
  const orders = [];
  app.use(express.urlencoded({ extended: false }));

  const layout = (title, body) => `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} · Musterladen</title>
<style>body{font:16px/1.5 system-ui;margin:0;color:#1c1c1c;background:#fff}header,main{max-width:860px;margin:auto;padding:16px}nav{display:flex;flex-wrap:wrap}nav a{margin-right:14px;color:#0b4fa8}label{display:block;margin:12px 0 4px}input,textarea{font:inherit;padding:8px;width:100%;max-width:340px;box-sizing:border-box}button{font:inherit;margin-top:14px;padding:9px 16px;background:#0b4fa8;color:#fff;border:0;border-radius:6px}.fehler{color:#a40000}.blass{color:#c9c9c9}</style></head>
<body><header><strong>Musterladen</strong><nav><a href="/">Start</a><a href="/produkte">Produkte</a><a href="/kontakt">Kontakt</a><a href="/anmelden">Anmelden</a><a href="/angebote">Angebote</a><a href="/abmelden">Abmelden</a><a href="https://playwright.dev/">Partner</a></nav></header><main><h1>${title}</h1>${body}</main></body></html>`;

  app.get('/', (_q, r) => r.send(layout('Willkommen', '<p>Eine Übungsseite mit eingebauten Fehlern.</p><form action="/suche" role="search"><label for="q">Suche</label><input id="q" type="search" name="q"><button>Suchen</button></form>')));
  // Eingebaute Fehler: Skriptfehler, zu breite Tabelle, zu schwacher Kontrast
  app.get('/produkte', (_q, r) => r.send(layout('Produkte', '<p class="blass">Alle Preise inklusive Steuern.</p><table style="width:900px"><tr><td>Hammer</td><td>12 €</td></tr><tr><td>Zange</td><td>9 €</td></tr></table><script>preiseLaden()</script>')));
  app.get('/suche', (q, r) => r.send(layout('Suche', `<p>Keine Treffer für „${e(q.query.q)}“.</p>`)));
  app.get('/kontakt', (_q, r) => r.send(layout('Kontakt', '<form method="post" action="/kontakt"><label for="n">Name</label><input id="n" name="name" required><label for="m">E-Mail</label><input id="m" name="mail" type="email" required><label for="a">Anzahl</label><input id="a" name="anzahl" type="number" min="1" max="10" value="1"><label for="t">Nachricht</label><textarea id="t" name="text"></textarea><button>Absenden</button></form>')));
  app.post('/kontakt', (q, r) => { orders.push(q.body); r.send(layout('Danke', '<p>Nachricht gesendet.</p>')); });

  const login = (msg = '') => layout('Anmelden', `<form method="post" action="/anmelden" novalidate>${msg && `<p class="fehler" role="alert">${msg}</p>`}<label for="benutzer">E-Mail</label><input id="benutzer" name="user" type="email"><label for="kennwort">Passwort</label><input id="kennwort" name="pass" type="password"><button>${variant === 'umbenannt' ? 'Einloggen' : 'Anmelden'}</button></form>`);
  app.get('/anmelden', (_q, r) => r.send(login()));
  app.post('/anmelden', (q, r) => {
    const { user, pass } = q.body;
    if (user === USER && pass === PASS) return r.send(layout('Mein Konto', '<p>Du bist angemeldet.</p>'));
    // Eingebauter Fehler: Fehlt das Passwort, erscheint keine Meldung.
    if (user && !pass) return r.send(login());
    return r.send(login('E-Mail oder Passwort ist falsch.'));
  });
  app.get('/abmelden', (_q, r) => { app.locals.logoutCalls = (app.locals.logoutCalls ?? 0) + 1; r.redirect('/'); });
  app.get('/robots.txt', (_q, r) => r.type('text').send('User-agent: *\nDisallow: /intern'));
  app.get('/favicon.ico', (_q, r) => r.status(204).end());
  // Nur für Tests und die Vorführung des Reparaturvorschlags
  app.post('/_variante/:name', (q, r) => { variant = q.params.name; r.json({ variant }); });
  app.get('/weiter', (q, r) => r.redirect(String(q.query.ziel)));
  app.use((_q, r) => r.status(404).send(layout('Nicht gefunden', '<p>Diese Seite gibt es nicht.</p>')));
  app.locals.messages = orders;
  return app;
}
