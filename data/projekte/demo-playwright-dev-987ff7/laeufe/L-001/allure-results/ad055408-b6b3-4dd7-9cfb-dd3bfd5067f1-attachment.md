# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: TC-001.spec.ts >> TC-001 Seite /todomvc/#/ hat keine schweren Barrieren
- Location: data/projekte/demo-playwright-dev-987ff7/tests/TC-001.spec.ts:9:1

# Error details

```
Error: Diese Barrieren wurden gefunden

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Array []
+ Array [
+   "color-contrast: Elements must meet minimum color contrast ratio thresholds (4×, z. B. h1)",
+ ]
```

# Page snapshot

```yaml
- generic [ref=e1]:
  - generic [ref=e2]:
    - text: This is just a demo of TodoMVC for testing, not the
    - link "real TodoMVC app." [ref=e3] [cursor=pointer]:
      - /url: https://todomvc.com/
  - generic [ref=e6]:
    - heading "todos" [level=1] [ref=e7]
    - textbox "What needs to be done?" [active] [ref=e8]
  - contentinfo [ref=e9]:
    - paragraph [ref=e10]: Double-click to edit a todo
    - paragraph [ref=e11]:
      - text: Created by
      - link "Remo H. Jansen" [ref=e12] [cursor=pointer]:
        - /url: http://github.com/remojansen/
    - paragraph [ref=e13]:
      - text: Part of
      - link "TodoMVC" [ref=e14] [cursor=pointer]:
        - /url: http://todomvc.com
```

# Test source

```ts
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
  95  |   async expectStatus(code: number) { expect(this.status, 'Unerwarteter Antwortstatus').toBe(code); }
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
> 111 |     expect(bad.map((v) => `${v.id}: ${v.help} (${v.nodes.length}×, z. B. ${v.nodes[0]?.target.join(' ')})`), 'Diese Barrieren wurden gefunden').toEqual([]);
      |                                                                                                                                                 ^ Error: Diese Barrieren wurden gefunden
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
  196 | export { expect };
  197 | 
```