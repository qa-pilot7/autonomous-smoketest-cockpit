# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: TC-018.spec.ts >> TC-018 Unbekannte Adresse liefert eine Fehlerseite
- Location: data/projekte/www-lotto-brandenburg-de-0a433e/tests/TC-018.spec.ts:9:1

# Error details

```
Error: Unerwarteter Antwortstatus

expect(received).toBe(expected) // Object.is equality

Expected: 404
Received: 200
```

# Page snapshot

```yaml
- generic [ref=e3]:
  - banner [ref=e4]:
    - generic [aria-hidden] [ref=e5]:
      - generic [ref=e8]:
        - generic [ref=e11]: Anmelden zu Ihrem Kunden-Konto
        - generic [ref=e16]:
          - textbox [ref=e17]:
            - /placeholder: Benutzername / E-Mail-Adresse
          - generic: Benutzername / E-Mail-Adresse
        - generic [ref=e19]:
          - textbox [ref=e20]:
            - /placeholder: Passwort
          - generic: Passwort
        - button [ref=e22] [cursor=pointer]: Anmelden
        - generic [ref=e25]:
          - button [ref=e26] [cursor=pointer]: Passwort vergessen
          - link [ref=e27] [cursor=pointer]:
            - /url: /registration
            - text: Neu hier? Jetzt registrieren
      - button [ref=e31] [cursor=pointer]: Schließen
    - navigation [ref=e39]:
      - link "Lotto Brandenburg" [ref=e40] [cursor=pointer]:
        - /url: /home
        - img "Lotto Brandenburg" [ref=e41]
      - button "Anmeldung" [ref=e43] [cursor=pointer]
      - link "Zum Warenkorb" [ref=e47] [cursor=pointer]:
        - /url: /warenkorb
      - button "Navigation öffnen" [ref=e51] [cursor=pointer]
  - main [ref=e54]:
    - generic [ref=e55]:
      - article [ref=e56]:
        - generic [ref=e58]:
          - paragraph [ref=e59]
          - figure [ref=e60]:
            - img "Fehlercode 404 - Seite nicht gefunden" [ref=e61]
          - heading "Seite wurde nicht gefunden" [level=1] [ref=e62]
          - paragraph [ref=e63]: Leider wurde die aufgerufene Seite in unserem System nicht gefunden.
          - paragraph [ref=e64]:
            - text: Beginnen Sie Ihre Reise in die Lottowelt auf der
            - link "Startseite" [ref=e65] [cursor=pointer]:
              - /url: /home/
            - text: oder nutzen das
            - link "Login" [ref=e66] [cursor=pointer]:
              - /url: /login
            - text: zu Ihrem Account.
          - paragraph [ref=e67]:
            - text: Oder haben Sie einen Fehler auf unserer Webseite entdeckt? Dann freuen wir uns über eine kurze
            - link "Nachricht" [ref=e68] [cursor=pointer]:
              - /url: /kontakt
            - text: (bitte mit genauer Angabe der aufgerufenen Internetadresse).
          - paragraph [ref=e69]
      - generic [ref=e71]:
        - img "Die Glücksrakete 2026" [ref=e73]
        - generic [ref=e75]:
          - generic [ref=e76]:
            - heading "Die Glücksrakete" [level=4] [ref=e77]
            - paragraph [ref=e78]: Ein Los - zwei Chancen
          - link "zur Glücksrakete" [ref=e79] [cursor=pointer]:
            - /url: /landingpages/Gluecksrakete
            - text: MEHR ERFAHREN
  - contentinfo [ref=e80]:
    - generic [ref=e81]:
      - generic [ref=e83]:
        - generic [ref=e85]:
          - generic [ref=e86]:
            - heading "Filialfinder" [level=3] [ref=e87]
            - generic [ref=e89]:
              - generic [ref=e90]:
                - textbox "PLZ / Ort" [ref=e91]
                - generic: PLZ / Ort
              - button "Finden Sie den Lotto-Shop in Ihrer Nähe" [ref=e92] [cursor=pointer]:
                - generic [ref=e93]: Finden
          - generic [ref=e96]:
            - heading "Newsletter + Infoservice" [level=3] [ref=e97]
            - paragraph [ref=e98]: Verpassen Sie keinen hohen Jackpot mehr oder lassen Sie sich informieren über Sonderauslosungen und Produktneuerungen.
            - link "Newsletter bestellen - Lotto Brandenburg informiert Sie regelmäßig über besondere Jackpothöhen und Sonderauslosungen - hier anmelden" [ref=e99] [cursor=pointer]:
              - /url: /newsletter
              - generic [ref=e100]: Newsletter
        - generic [ref=e104]:
          - generic [ref=e105]:
            - heading "Kundenservice" [level=3] [ref=e106]
            - link "+49 331 6456-777":
              - /url: tel:+49 331 6456-777
            - paragraph [ref=e107]: Mo. – Fr. 08:00 – 16:30 Uhr
            - link "Senden Sie uns Ihre Anfrage" [ref=e108] [cursor=pointer]:
              - /url: /kontakt
              - generic [ref=e109]: Kontakt
          - generic [ref=e112]:
            - heading "Häufige Fragen" [level=3] [ref=e113]
            - paragraph [ref=e114]:
              - text: Alle wichtigen
              - link "Antworten" [ref=e115] [cursor=pointer]:
                - /url: https://www.lotto-brandenburg.de/service/faq
              - text: rund um unser Spielangebot.
            - navigation [ref=e116]:
              - list [ref=e117]:
                - listitem [ref=e118]:
                  - link "Der offizielle Facebook Kanal von Lotto Brandenburg" [ref=e119] [cursor=pointer]:
                    - /url: https://www.facebook.com/lottobrandenburg
                - listitem [ref=e122]:
                  - link "Der offizielle Instagram Kanal von Lotto Brandenburg" [ref=e123] [cursor=pointer]:
                    - /url: https://www.instagram.com/lottobrandenburg/
                - listitem [ref=e126]:
                  - link "Der offizielle YouTube Kanal von Lotto Brandenburg" [ref=e127] [cursor=pointer]:
                    - /url: https://www.youtube.com/channel/UCQCUw4iXl4z8BKRDx05uEig
                - listitem [ref=e130]:
                  - link "Der offizielle LinkedIn Kanal von Lotto Brandenburg" [ref=e131] [cursor=pointer]:
                    - /url: https://de.linkedin.com/company/land-brandenburg-lotto-gmbh
      - generic [ref=e135]:
        - list [ref=e137]:
          - listitem [ref=e138]:
            - link "Die Whitelist der Glücksspielanbieter" [ref=e139] [cursor=pointer]:
              - /url: https://gluecksspiel-behoerde.de/whitelist
              - img "GGL Prüfsiegel" [ref=e140]
            - paragraph [ref=e141]
        - heading "BIÖG" [level=3] [ref=e143]
        - generic [ref=e145]:
          - paragraph [ref=e147]:
            - text: "LAND BRANDENBURG LOTTO GmbH - lizenzierter Glücksspielanbieter, Bestandteil der Whitelist der GGL. Glücksspielaufsichtsbehörde: Ministerium des Innern und für Kommunales des Landes Brandenburg;Erlaubnis Dok.-Nr.: 2022/088318."
            - strong [ref=e148]: Ab 18 Jahren
            - text: . Glücksspiel kann süchtig machen.Infos und Hilfe auf
            - link "www.check-dein-spiel.de" [ref=e149] [cursor=pointer]:
              - /url: https://www.check-dein-spiel.de
          - navigation [ref=e151]:
            - list [ref=e152]:
              - listitem [ref=e153]:
                - link "Verbraucherschutz" [ref=e154] [cursor=pointer]:
                  - /url: /sonstiges/verbraucherschutz
              - listitem [ref=e155]:
                - link "Spielerschutz" [ref=e156] [cursor=pointer]:
                  - /url: /sonstiges/spielerschutz
              - listitem [ref=e157]:
                - link "Beratung und Hilfe" [ref=e158] [cursor=pointer]:
                  - /url: /sonstiges/spielerschutz#Beratung
        - list [ref=e160]:
          - listitem [ref=e161]:
            - img "Lotto - Spielen beim Original" [ref=e162]
          - listitem [ref=e163]:
            - img "TÜV Süd zertifiziert" [ref=e164]
          - listitem [ref=e165]:
            - img "World Lottery Association zertifiziert" [ref=e166]
          - listitem [ref=e167]:
            - img "European Lotteries zertifiziert" [ref=e168]
      - generic [ref=e170]:
        - navigation [ref=e172]:
          - heading [level=3] [ref=e173]:
            - link "LOTTO 6aus49" [ref=e174] [cursor=pointer]:
              - /url: /lotto
          - list [ref=e177]:
            - listitem [ref=e178]:
              - link "LOTTO 6aus49 online spielen - zum Spielschein" [ref=e179] [cursor=pointer]:
                - /url: /lotto
                - text: Normalschein
            - listitem [ref=e180]:
              - link "LOTTO 6aus49 System online spielen - zum System-Spielschein" [ref=e181] [cursor=pointer]:
                - /url: /lotto/systemschein
                - text: Systemschein
            - listitem [ref=e182]:
              - link "Haben Sie im LOTTO 6aus49 gewonnen? Prüfen Sie hier ihre Spielquittung" [ref=e183] [cursor=pointer]:
                - /url: /service/gewinncheck
                - text: Gewinnprüfung
            - listitem [ref=e184]:
              - link "Gewinnzahlen und erreichte Gewinnhöhen im Spiel LOTTO 6aus49" [ref=e185] [cursor=pointer]:
                - /url: /lotto/zahlen-quoten
                - text: Zahlen und Quoten
            - listitem [ref=e186]:
              - link "Welche Zahlen werden bei LOTTO 6aus49 am häufigsten oder seltensten gezogen?" [ref=e187] [cursor=pointer]:
                - /url: /lotto/statistik
                - text: Statistik
        - navigation [ref=e189]:
          - heading [level=3] [ref=e190]:
            - link "Eurojackpot" [ref=e191] [cursor=pointer]:
              - /url: /eurojackpot
          - list [ref=e194]:
            - listitem [ref=e195]:
              - link "Eurojackpot online spielen - zum Spielschein" [ref=e196] [cursor=pointer]:
                - /url: /eurojackpot
                - text: Eurojackpot Schein
            - listitem [ref=e197]:
              - link "Haben Sie im Eurojackpot gewonnen? Prüfen Sie hier ihre Spielquittung" [ref=e198] [cursor=pointer]:
                - /url: /service/gewinncheck
                - text: Gewinnprüfung
            - listitem [ref=e199]:
              - link "Eurojackpot Gewinnzahlen und erreichte Gewinnhöhen" [ref=e200] [cursor=pointer]:
                - /url: /eurojackpot/zahlen-quoten
                - text: Zahlen und Quoten
            - listitem [ref=e201]:
              - link "Welche Zahlen werden bei Eurojackpot am häufigsten oder seltensten gezogen?" [ref=e202] [cursor=pointer]:
                - /url: /eurojackpot/statistik
                - text: Statistik
        - navigation [ref=e204]:
          - heading [level=3] [ref=e205]:
            - link "GlücksSpirale" [ref=e206] [cursor=pointer]:
              - /url: /gluecksspirale
          - list [ref=e230]:
            - listitem [ref=e231]:
              - link "GlücksSpirale online spielen - zum Spielschein" [ref=e232] [cursor=pointer]:
                - /url: /gluecksspirale
                - text: GlücksSpirale Schein
            - listitem [ref=e233]:
              - link "Haben Sie im GlücksSpirale gewonnen? Prüfen Sie hier ihre Spielquittung" [ref=e234] [cursor=pointer]:
                - /url: /service/gewinncheck
                - text: Gewinnprüfung
            - listitem [ref=e235]:
              - link "GlücksSpirale Gewinnzahlen und erreichte Gewinnhöhen" [ref=e236] [cursor=pointer]:
                - /url: /gluecksspirale/zahlen-quoten
                - text: Zahlen und Quoten
        - navigation [ref=e238]:
          - heading [level=3] [ref=e239]:
            - link "KENO" [ref=e240] [cursor=pointer]:
              - /url: /keno
          - list [ref=e244]:
            - listitem [ref=e245]:
              - link "KENO online spielen - zum Spielschein" [ref=e246] [cursor=pointer]:
                - /url: /keno
                - text: Keno Schein
            - listitem [ref=e247]:
              - link "Haben Sie im KENO gewonnen? Prüfen Sie hier ihre Spielquittung" [ref=e248] [cursor=pointer]:
                - /url: /service/gewinncheck
                - text: Gewinnprüfung
            - listitem [ref=e249]:
              - link "KENO Gewinnzahlen und erreichte Gewinnhöhen" [ref=e250] [cursor=pointer]:
                - /url: /keno/zahlen-quoten
                - text: Zahlen und Quoten
            - listitem [ref=e251]:
              - link "Welche Zahlen werden bei KENO am häufigsten oder seltensten gezogen?" [ref=e252] [cursor=pointer]:
                - /url: /keno/statistik
                - text: Statistik
        - navigation [ref=e254]:
          - heading "Über uns" [level=3] [ref=e255]
          - list [ref=e256]:
            - listitem [ref=e257]:
              - link "Das Unternehmen LAND BRANDENBURG LOTTO GmbH stellt sich vor" [ref=e258] [cursor=pointer]:
                - /url: /unternehmen
                - text: Wir stellen uns vor
            - listitem [ref=e259]:
              - link "Neuigkeiten, Verbraucher-Tipps und Pressemeldungen von Lotto Brandenburg" [ref=e260] [cursor=pointer]:
                - /url: /newsroom
                - text: Aktuelles
            - listitem [ref=e261]:
              - link "Förderprojekte und Verwendung von Lotto-Mitteln für Brandenburg" [ref=e262] [cursor=pointer]:
                - /url: /lotto-foerdert
                - text: Lotto fördert
            - listitem [ref=e263]:
              - link "Job und Karriere Angebote - Arbeiten bei Lotto Brandenburg" [ref=e264] [cursor=pointer]:
                - /url: /jobs
                - text: Stellenangebote
            - listitem [ref=e265]:
              - link "Informationen für unsere Vertriebspartner in den Lotto-Shops" [ref=e266] [cursor=pointer]:
                - /url: /vertrieb
                - text: Vertrieb
            - listitem [ref=e267]:
              - link "Nehmen Sie Kontakt zu uns auf - jederzeit" [ref=e268] [cursor=pointer]:
                - /url: /kontakt
                - text: Kontakt
      - generic [ref=e270]:
        - list [ref=e274]:
          - listitem [ref=e275]:
            - img "MasterCard" [ref=e276]
          - listitem [ref=e277]:
            - img "Maestro" [ref=e278]
          - listitem [ref=e279]:
            - img "Visa" [ref=e280]
          - listitem [ref=e281]:
            - img "Sepa" [ref=e282]
          - listitem [ref=e283]:
            - img "PayPal" [ref=e284]
        - generic [ref=e285]:
          - navigation [ref=e286]:
            - list [ref=e287]:
              - listitem [ref=e288]:
                - link "Lotto Brandenburg" [ref=e289] [cursor=pointer]:
                  - /url: /
                  - img "Lotto Brandenburg" [ref=e290]
              - listitem [ref=e291]:
                - link "Allgemeine Geschäftsbedingungen" [ref=e292] [cursor=pointer]:
                  - /url: /sonstiges/agb
                  - text: AGB
              - listitem [ref=e293]:
                - link "Impressum" [ref=e294] [cursor=pointer]:
                  - /url: /sonstiges/impressum
              - listitem [ref=e295]:
                - link "Datenschutzerklärung" [ref=e296] [cursor=pointer]:
                  - /url: /export/sites/default/sonstiges/teilnahmebedingungen/Datenschutzerklaerung-Lotto-Brandenburg.pdf
              - listitem [ref=e297]:
                - link "Mehr erfahren über Barrierefreiheit bei Lotto Brandenburg" [ref=e298] [cursor=pointer]:
                  - /url: /sonstiges/barrierefreiheit
                  - text: Barrierefreiheit
              - listitem [ref=e299]:
                - link "Sitemap" [ref=e300] [cursor=pointer]:
                  - /url: /sitemap
              - listitem [ref=e301]:
                - button "Konfiguration der Privatsphäre-Einstellungen" [ref=e302] [cursor=pointer]: Privatsphäre
          - paragraph [ref=e303]: © Lotto Brandenburg – Alle Angaben ohne Gewähr.
```

# Test source

```ts
  1   | // Verbindet jeden Playwright-Test mit der Kontrollstelle: erst fragen, dann handeln, dann belegen.
  2   | import fs from 'node:fs';
  3   | import path from 'node:path';
  4   | import { test as base, expect, type Locator, type Page, type TestInfo } from '@playwright/test';
  5   | import AxeBuilder from '@axe-core/playwright';
  6   | import * as allure from 'allure-js-commons';
  7   | import { installGuard, contextOptions, settle, rejectCookies, looksBlocked } from '../src/guard.mjs';
  8   | import { isAllowedUrl } from '../src/rules.mjs';
  9   | import { takeInventory } from '../src/inventory.mjs';
  10  | 
  11  | const env = process.env;
  12  | const hosts: string[] = JSON.parse(env.QA_ALLOWED_HOSTS ?? '[]');
  13  | const runDir = env.QA_RUN_DIR ?? './lauf';
  14  | 
  15  | type CaseInfo = { id: string; riskId: string; risk: string; level: number; technique: string; readOnly: boolean };
  16  | 
  17  | /** Ruft die Kontrollstelle. Antwortet sie nicht, wird nicht gehandelt. */
  18  | async function gate(kind: string, body: object): Promise<any> {
  19  |   if (!env.QA_GATE_URL) return { decision: 'erlaubt' };
  20  |   const res = await fetch(`${env.QA_GATE_URL}/${kind}`, {
  21  |     method: 'POST',
  22  |     headers: { 'content-type': 'application/json', authorization: `Bearer ${env.QA_GATE_TOKEN}` },
  23  |     body: JSON.stringify(body),
  24  |   });
  25  |   if (!res.ok) throw new Error(`Kontrollstelle nicht verfügbar (${res.status}). Der Schritt wurde nicht ausgeführt.`);
  26  |   return res.json();
  27  | }
  28  | 
  29  | class Cockpit {
  30  |   status = 0;
  31  |   errors: string[] = [];
  32  |   blocked: { why: string; method: string; url: string }[] = [];
  33  |   failedIndex = -1;
  34  |   private linesBefore = new Set<string>();
  35  | 
  36  |   constructor(private page: Page, private info: TestInfo, private c: CaseInfo) {
  37  |     page.on('pageerror', (e) => this.errors.push(String(e.message).split('\n')[0].slice(0, 200)));
  38  |     page.on('response', (r) => {
  39  |       try { if (r.request().isNavigationRequest() && r.frame() === page.mainFrame()) this.status = r.status(); } catch { /* Frame ist weg */ }
  40  |     });
  41  |   }
  42  | 
  43  |   async step(index: number, title: string, action: () => Promise<unknown>) {
  44  |     for (;;) {
  45  |       const { decision, reason } = await gate('before', { caseId: this.c.id, index, attempt: this.info.retry });
  46  |       if (decision === 'erlaubt') break;
  47  |       if (decision !== 'warten') throw new Error(`Von der Kontrollstelle gesperrt: ${reason}`);
  48  |       this.info.setTimeout(this.info.timeout + 600); // Pause zählt nicht als Testzeit
  49  |       await new Promise((r) => setTimeout(r, 500));
  50  |     }
  51  |     this.failedIndex = index;
  52  |     await base.step(title, async () => { await action(); });
  53  |     this.failedIndex = -1;
  54  |     await this.evidence(index);
  55  |   }
  56  | 
  57  |   async evidence(index: number) {
  58  |     const name = `${this.c.id}-${this.info.retry}-${index}.jpg`;
  59  |     const ok = await this.page.screenshot({ path: path.join(runDir, 'bilder', name), type: 'jpeg', quality: 55, timeout: 4000 }).then(() => true, () => false);
  60  |     await gate('after', { caseId: this.c.id, index, attempt: this.info.retry, image: ok ? name : null });
  61  |   }
  62  | 
  63  |   secret(key: 'username' | 'password'): string {
  64  |     const v = key === 'password' ? env.QA_PASSWORD : env.QA_USERNAME;
  65  |     if (!v) throw new Error('Testzugangsdaten fehlen. Bitte in den Einstellungen eintragen.');
  66  |     return v;
  67  |   }
  68  | 
  69  |   async open(target: string) {
  70  |     const res = await this.page.goto(target, { waitUntil: 'domcontentloaded' });
  71  |     this.status = res?.status() ?? 0;
  72  |     if (hosts.length && !isAllowedUrl(this.page.url(), hosts)) {
  73  |       const host = new URL(this.page.url()).host;
  74  |       await this.page.goto('about:blank');
  75  |       throw new Error(`Weiterleitung auf eine nicht erlaubte Domain: ${host}`);
  76  |     }
  77  |     await settle(this.page);
  78  |     if (looksBlocked(this.status, await this.page.title())) throw new Error(`Die Website blockiert automatisierte Zugriffe (Status ${this.status}).`);
  79  |     if (env.QA_REJECT_COOKIES === '1') await rejectCookies(this.page);
  80  |   }
  81  | 
  82  |   private async lines() {
  83  |     const text = await this.page.evaluate(() => document.body?.innerText ?? '').catch(() => '');
  84  |     return text.split('\n').map((l) => l.trim()).filter(Boolean);
  85  |   }
  86  | 
  87  |   async submit(action: () => Promise<unknown>) {
  88  |     this.linesBefore = new Set(await this.lines());
  89  |     await action();
  90  |     await this.page.waitForTimeout(300);
  91  |     await settle(this.page);
  92  |   }
  93  | 
  94  |   async expectStatusOk() { expect(this.status, 'Unerwarteter Antwortstatus').toBeGreaterThanOrEqual(200); expect(this.status, 'Unerwarteter Antwortstatus').toBeLessThan(400); }
> 95  |   async expectStatus(code: number) { expect(this.status, 'Unerwarteter Antwortstatus').toBe(code); }
      |                                                                                        ^ Error: Unerwarteter Antwortstatus
  96  | 
  97  |   async expectContent() {
  98  |     await expect(this.page, 'Der Seitentitel fehlt').toHaveTitle(/\S/);
  99  |     await expect.poll(async () => (await this.lines()).length, { message: 'Die Seite zeigt keinen Text' }).toBeGreaterThan(0);
  100 |   }
  101 | 
  102 |   async expectNoScriptErrors() {
  103 |     // Vom Netzwerkschutz verursachte Fehler sind kein Fehler der Website.
  104 |     const own = this.blocked.length ? this.errors.filter((e) => !/fetch|network|load failed|xhr|axios/i.test(e)) : this.errors;
  105 |     expect(own, 'Diese Skriptfehler sind aufgetreten').toEqual([]);
  106 |   }
  107 | 
  108 |   async expectAccessible() {
  109 |     const result = await new AxeBuilder({ page: this.page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  110 |     const bad = result.violations.filter((v) => ['serious', 'critical'].includes(v.impact ?? ''));
  111 |     expect(bad.map((v) => `${v.id}: ${v.help} (${v.nodes.length}×, z. B. ${v.nodes[0]?.target.join(' ')})`), 'Diese Barrieren wurden gefunden').toEqual([]);
  112 |   }
  113 | 
  114 |   async expectNoSideScroll() {
  115 |     const over = await this.page.evaluate(() => {
  116 |       const root = document.scrollingElement!;
  117 |       const start = window.scrollX;
  118 |       window.scrollTo(10_000, window.scrollY);
  119 |       const moved = window.scrollX;
  120 |       window.scrollTo(start, window.scrollY);
  121 |       return moved > 0 ? root.scrollWidth - root.clientWidth : 0;
  122 |     });
  123 |     expect(over, 'So viele Pixel ragen seitlich heraus').toBeLessThanOrEqual(1);
  124 |   }
  125 | 
  126 |   /** Dateien werden nicht heruntergeladen: Ein großer Download wäre sonst ein scheinbar kaputter Link. */
  127 |   private async linkStatus(url: string) {
  128 |     const opts = { maxRedirects: 0, timeout: 10_000 };
  129 |     if (/\.(pdf|zip|gz|dmg|exe|mp4|mp3|docx?|xlsx?|pptx?)$/i.test(new URL(url).pathname)) {
  130 |       const head = await this.page.request.head(url, opts).then((r) => r.status(), () => 0);
  131 |       if (head >= 200 && head < 400) return head;
  132 |     }
  133 |     return this.page.request.get(url, opts).then((r) => r.status(), () => 0);
  134 |   }
  135 | 
  136 |   async expectLinksOk(urls: string[]) {
  137 |     const broken: string[] = [];
  138 |     this.info.setTimeout(this.info.timeout + urls.length * 10_500);
  139 |     for (const url of urls) {
  140 |       if (!isAllowedUrl(url, hosts)) throw new Error(`Link außerhalb der erlaubten Domains: ${url}`);
  141 |       const status = await this.linkStatus(url);
  142 |       // 401, 403 und 429 sagen nichts über einen kaputten Link aus.
  143 |       if ((status === 0 || status >= 400) && ![401, 403, 429].includes(status)) broken.push(`${url} (${status || 'keine Antwort'})`);
  144 |       await this.page.waitForTimeout(150);
  145 |     }
  146 |     expect(broken, 'Diese Links funktionieren nicht').toEqual([]);
  147 |   }
  148 | 
  149 |   /** Abgewiesen heißt: Das Formular ist noch da UND der Mensch sieht, warum. */
  150 |   async expectRejected(field: Locator) {
  151 |     await expect(field, 'Das Formular ist nach dem Absenden verschwunden, die Eingabe wurde also angenommen').toBeVisible();
  152 |     await expect.poll(async () => {
  153 |       const invalid = await field.evaluate((el: HTMLInputElement) => [...(el.form ?? document).querySelectorAll('input,select,textarea')].some((e) => !(e as HTMLInputElement).validity.valid || e.getAttribute('aria-invalid') === 'true'));
  154 |       return invalid || (await this.lines()).some((l) => !this.linesBefore.has(l));
  155 |     }, { message: 'Nach dem Absenden erscheint keine Rückmeldung' }).toBe(true);
  156 |   }
  157 | 
  158 |   async expectValidity(field: Locator, valid: boolean) {
  159 |     expect(await field.evaluate((e: HTMLInputElement) => e.validity.valid), valid ? 'Eine gültige Eingabe wird abgelehnt' : 'Eine ungültige Eingabe wird angenommen').toBe(valid);
  160 |   }
  161 | }
  162 | 
  163 | export const test = base.extend<{ caseInfo: CaseInfo; cockpit: Cockpit }>({
  164 |   caseInfo: [{ id: 'TC-000', riskId: '', risk: '', level: 1, technique: '', readOnly: true }, { option: true }],
  165 |   contextOptions: async ({}, use) => { await use(contextOptions as any); },
  166 |   viewport: { width: 1280, height: 800 },
  167 |   locale: 'de-DE',
  168 |   serviceWorkers: 'block',
  169 |   cockpit: async ({ page, context, caseInfo }, use, info) => {
  170 |     fs.mkdirSync(path.join(runDir, 'bilder'), { recursive: true });
  171 |     const cockpit = new Cockpit(page, info, caseInfo);
  172 |     await installGuard(context, { allowedHosts: hosts, readOnly: caseInfo.readOnly, onBlocked: (b: any) => cockpit.blocked.push(b) });
  173 |     await allure.severity(caseInfo.level >= 6 ? 'critical' : caseInfo.level >= 3 ? 'normal' : 'minor');
  174 |     await allure.parentSuite(`${caseInfo.riskId} ${caseInfo.risk}`);
  175 |     await allure.tag(caseInfo.technique);
  176 |     await use(cockpit);
  177 | 
  178 |     let inventory: unknown = null;
  179 |     let image: string | null = null;
  180 |     if (info.status !== 'passed') {
  181 |       const name = `${caseInfo.id}-${info.retry}-fehler.jpg`;
  182 |       const file = path.join(runDir, 'bilder', name);
  183 |       const ok = await page.screenshot({ path: file, type: 'jpeg', quality: 70, timeout: 4000 }).then(() => true, () => false);
  184 |       if (ok) image = name;
  185 |       if (ok) await info.attach('Bild beim Fehler', { path: file, contentType: 'image/jpeg' });
  186 |       inventory = await takeInventory(page).then((i: any) => i.elements, () => null);
  187 |     }
  188 |     await gate('end', {
  189 |       caseId: caseInfo.id, attempt: info.retry, status: info.status, failedIndex: cockpit.failedIndex, durationMs: info.duration,
  190 |       error: info.error?.message?.replace(/\u001b\[[0-9;]*m/g, '').slice(0, 1500) ?? null,
  191 |       blocked: cockpit.blocked.slice(0, 20), url: page.url(), inventory, image,
  192 |     });
  193 |   },
  194 | });
  195 | 
```