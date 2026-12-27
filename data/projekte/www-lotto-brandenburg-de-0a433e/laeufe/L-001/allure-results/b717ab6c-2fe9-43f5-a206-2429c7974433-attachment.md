# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: TC-007.spec.ts >> TC-007 Seite /home hat keine schweren Barrieren
- Location: data/projekte/www-lotto-brandenburg-de-0a433e/tests/TC-007.spec.ts:9:1

# Error details

```
Error: Diese Barrieren wurden gefunden

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 7

- Array []
+ Array [
+   "aria-required-children: Certain ARIA roles must contain particular children (1×, z. B. .-inline.unsorted-list[role=\"tablist\"])",
+   "aria-required-parent: Certain ARIA roles must be contained by particular parents (5×, z. B. button[aria-controls=\"tab-lotto-6aus49\"])",
+   "label-content-name-mismatch: Elements must have their visible text as part of their accessible name (31×, z. B. button[data-product=\"lotto-6aus49\"])",
+   "listitem: <li> elements must be contained in a <ul> or <ol> (5×, z. B. .-inline.unsorted-list[role=\"tablist\"] > .list-item:nth-child(1))",
+   "nested-interactive: Interactive controls must not be nested (1×, z. B. button[data-product=\"eurojackpot\"])",
+ ]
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
      - region "Karussell über unsere Glücksspiele" [ref=e56]:
        - generic [ref=e59]:
          - button "Mehr lesen im Lotto-Slide" [ref=e61] [cursor=pointer]:
            - generic [ref=e62]:
              - img "LOTTO 6aus49" [ref=e64]
              - generic [ref=e65]:
                - generic [ref=e66]: "Jackpot:"
                - generic [ref=e67]: Wird ermittelt
          - generic [ref=e68]:
            - button "Mehr lesen im Eurojackpot-Slide" [expanded]:
              - generic:
                - paragraph: Dienstag 29.12.2026 18:40
                - generic:
                  - img "Eurojackpot"
                - generic:
                  - generic: "Jackpot:"
                  - generic: "79"
                  - generic: Millionen
                  - link "Jetzt Eurojackpot spielen" [ref=e69] [cursor=pointer]:
                    - /url: /eurojackpot
                    - generic [ref=e70]: Jetzt Spielen
                  - generic:
                    - generic:
                      - link "7 Quicktipps für das Spiel Eurojackpot in den Warenkorb legen" [ref=e71] [cursor=pointer]:
                        - /url: /warenkorb
                        - generic [ref=e72]: 1 Ziehung
                        - generic [ref=e73]: 7er
                        - generic [ref=e74]: Quicktipp
                        - paragraph [ref=e75]: Di. 29.12. Spiel 77, SUPER 6
                        - generic [ref=e76]: 18,25 €
                        - paragraph [ref=e78]: inkl. Gebühren
                      - link "11 Quicktipps für das Spiel Eurojackpot in den Warenkorb legen" [ref=e79] [cursor=pointer]:
                        - /url: /warenkorb
                        - generic [ref=e80]: 1 Ziehung
                        - generic [ref=e81]: 11er
                        - generic [ref=e82]: Quicktipp
                        - paragraph [ref=e83]: Di. 29.12. Spiel 77, SUPER 6
                        - generic [ref=e84]: 26,25 €
                        - paragraph [ref=e86]: inkl. Gebühren
                  - link "Eurojackpot Zahlen und Quoten der letzten Ziehungen - jetzt online spielen" [ref=e87] [cursor=pointer]:
                    - /url: "/eurojackpot/#quoten "
                    - generic [ref=e88]: Quoten
                  - paragraph: "Eurojackpot: Chance 1:140 Mio. Ab 18 Jahren! Spielen kann süchtig machen."
          - button "Mehr lesen im Gluecksspirale-Slide" [ref=e90] [cursor=pointer]:
            - generic [ref=e91]:
              - img "GlücksSpirale" [ref=e93]
              - generic [ref=e94]:
                - generic [ref=e95]: 1,2 Mio. € Sofort
                - generic [ref=e96]: +
                - generic [ref=e97]: 5.000 € monatlich
                - generic [ref=e98]: 20 Jahre lang
          - button "Mehr lesen im Keno-Slide" [ref=e101] [cursor=pointer]:
            - generic [ref=e102]:
              - img "KENO" [ref=e104]
              - generic [ref=e105]:
                - generic [ref=e106]: "Täglich:"
                - generic [ref=e107]: "1"
                - generic [ref=e108]: Million
          - button "Mehr lesen im Extra-Slide" [ref=e110] [cursor=pointer]:
            - generic [ref=e111]:
              - 'img "Ein Los - zwei Chancen: Die Glücksrakete 2026" [ref=e113]'
              - generic [ref=e115]:
                - heading "Ein Los" [level=4] [ref=e116]
                - heading "-" [level=5] [ref=e117]
                - paragraph [ref=e118]:
                  - strong [ref=e119]: zwei Chancen
                - paragraph [ref=e120]
                - paragraph [ref=e121]
                - paragraph:
                  - strong
                - strong
                - paragraph:
                  - strong
                - paragraph
                - paragraph
      - article
      - generic [ref=e126]:
        - generic [ref=e127]:
          - heading [level=2] [aria-hidden] [ref=e128]: Zuverlässig und staatlich geprüft seit 1955
          - paragraph
        - img "Person in gelbem Outfit mit rotem Shirt hebt die Hand vor gelbem Hintergrund. Daneben steht der Schriftzug „Unser Ernst, dein Glück.“" [ref=e131]
        - generic [ref=e134]:
          - heading [level=2] [ref=e135]:
            - figure [ref=e137]:
              - paragraph [ref=e138]: Seriös. Zuverlässig. Sicher. Seit mehr als 30 Jahren.
              - img "Spielen beim Original" [ref=e139]
            - text: Gewinnprüfung
          - generic [ref=e141]:
            - textbox "Spielauftragsnummer" [ref=e142]
            - generic: Spielauftragsnummer
          - button "Prüfen" [ref=e143] [cursor=pointer]
      - article [ref=e147]:
        - generic [ref=e149]:
          - heading "So geht die Gewinnprüfung!" [level=2] [ref=e150]
          - paragraph [ref=e151]:
            - text: Prüfen Sie einen Spielauftrag
            - strong [ref=e152]: nach der ersten Ziehungsteilnahme am nächsten Werktag erst ab 14.00 Uhr
            - text: "und achten Sie dabei auf Folgendes:"
          - list [ref=e153]:
            - listitem [ref=e154]: » Es können nur Zahlen verarbeitet werden - mischen sich andere Zeichen in die Eingabe, funktioniert es nicht.
            - listitem [ref=e155]: » Die Klammer auf Ihrer Spielquittung zeigt Ihnen die Spielauftragsnummer. Geben Sie diese ein - ohne die letzten drei Ziffern.
            - listitem [ref=e156]: "» Ohne Abtippen gehts auch: Beim Gewinncheck per Mobiltelefon scannen Sie einfach den Barcode auf der Spielquittung."
      - generic [ref=e158]:
        - navigation [ref=e160]:
          - tablist [ref=e161]:
            - listitem [ref=e162]:
              - tab "LOTTO 6aus49" [selected] [ref=e163] [cursor=pointer]
            - listitem [ref=e166]:
              - tab "Eurojackpot" [ref=e167] [cursor=pointer]
            - listitem [ref=e170]:
              - tab "GlücksSpirale" [ref=e171] [cursor=pointer]
            - listitem [ref=e195]:
              - tab "KENO" [ref=e196] [cursor=pointer]
            - listitem [ref=e200]:
              - tab "TOTO" [ref=e201] [cursor=pointer]
        - tabpanel [ref=e217]:
          - generic [ref=e218]:
            - generic [ref=e219]:
              - generic [ref=e220]:
                - heading "LOTTO 6aus49" [level=3] [ref=e221]
                - list [ref=e222]:
                  - listitem [ref=e223]:
                    - generic [ref=e224]: "13"
                  - listitem [ref=e225]:
                    - generic [ref=e226]: "14"
                  - listitem [ref=e227]:
                    - generic [ref=e228]: "17"
                  - listitem [ref=e229]:
                    - generic [ref=e230]: "40"
                  - listitem [ref=e231]:
                    - generic [ref=e232]: "45"
                  - listitem [ref=e233]:
                    - generic [ref=e234]: "48"
                  - listitem [ref=e235]:
                    - generic [ref=e236]: "0"
                    - generic [ref=e237]: Superzahl
              - generic [ref=e238]:
                - generic [ref=e239]:
                  - text: SUPER 6
                  - list [ref=e240]:
                    - listitem [ref=e241]:
                      - generic [ref=e242]: "5"
                    - listitem [ref=e243]:
                      - generic [ref=e244]: "0"
                    - listitem [ref=e245]:
                      - generic [ref=e246]: "9"
                    - listitem [ref=e247]:
                      - generic [ref=e248]: "0"
                    - listitem [ref=e249]:
                      - generic [ref=e250]: "2"
                    - listitem [ref=e251]:
                      - generic [ref=e252]: "8"
                - generic [ref=e253]:
                  - text: Spiel 77
                  - list [ref=e254]:
                    - listitem [ref=e255]:
                      - generic [ref=e256]: "5"
                    - listitem [ref=e257]:
                      - generic [ref=e258]: "8"
                    - listitem [ref=e259]:
                      - generic [ref=e260]: "6"
                    - listitem [ref=e261]:
                      - generic [ref=e262]: "2"
                    - listitem [ref=e263]:
                      - generic [ref=e264]: "4"
                    - listitem [ref=e265]:
                      - generic [ref=e266]: "0"
                    - listitem [ref=e267]:
                      - generic [ref=e268]: "0"
            - generic [ref=e269]:
              - generic [ref=e270]: Weitere Ziehungen
              - combobox "Weitere Ziehungen" [ref=e272] [cursor=pointer]:
                - option "Sa. 26.12.2026" [selected]
                - option "Mi. 23.12.2026"
                - option "Sa. 19.12.2026"
                - option "Mi. 16.12.2026"
                - option "Sa. 12.12.2026"
                - option "Mi. 09.12.2026"
                - option "Sa. 05.12.2026"
                - option "Mi. 02.12.2026"
                - option "Sa. 28.11.2026"
                - option "Mi. 25.11.2026"
                - option "Sa. 21.11.2026"
                - option "Mi. 18.11.2026"
                - option "Sa. 14.11.2026"
                - option "Mi. 11.11.2026"
                - option "Sa. 07.11.2026"
                - option "Mi. 04.11.2026"
                - option "Sa. 31.10.2026"
                - option "Mi. 28.10.2026"
                - option "Sa. 24.10.2026"
                - option "Mi. 21.10.2026"
                - option "Sa. 17.10.2026"
                - option "Mi. 14.10.2026"
                - option "Sa. 10.10.2026"
                - option "Mi. 07.10.2026"
                - option "Sa. 03.10.2026"
                - option "Mi. 30.09.2026"
                - option "Sa. 26.09.2026"
                - option "Mi. 23.09.2026"
                - option "Sa. 19.09.2026"
                - option "Mi. 16.09.2026"
                - option "Sa. 12.09.2026"
                - option "Mi. 09.09.2026"
                - option "Sa. 05.09.2026"
                - option "Mi. 02.09.2026"
                - option "Sa. 29.08.2026"
                - option "Mi. 26.08.2026"
                - option "Sa. 22.08.2026"
                - option "Mi. 19.08.2026"
                - option "Sa. 15.08.2026"
                - option "Mi. 12.08.2026"
                - option "Sa. 08.08.2026"
                - option "Mi. 05.08.2026"
                - option "Sa. 01.08.2026"
                - option "Mi. 29.07.2026"
                - option "Sa. 25.07.2026"
                - option "Mi. 22.07.2026"
                - option "Sa. 18.07.2026"
                - option "Mi. 15.07.2026"
                - option "Sa. 11.07.2026"
                - option "Mi. 08.07.2026"
                - option "Sa. 04.07.2026"
                - option "Mi. 01.07.2026"
                - option "Sa. 27.06.2026"
                - option "Mi. 24.06.2026"
                - option "Sa. 20.06.2026"
                - option "Mi. 17.06.2026"
                - option "Sa. 13.06.2026"
                - option "Mi. 10.06.2026"
                - option "Sa. 06.06.2026"
                - option "Mi. 03.06.2026"
                - option "Sa. 30.05.2026"
                - option "Mi. 27.05.2026"
                - option "Sa. 23.05.2026"
                - option "Mi. 20.05.2026"
                - option "Sa. 16.05.2026"
                - option "Mi. 13.05.2026"
                - option "Sa. 09.05.2026"
                - option "Mi. 06.05.2026"
                - option "Sa. 02.05.2026"
                - option "Mi. 29.04.2026"
                - option "Sa. 25.04.2026"
                - option "Mi. 22.04.2026"
                - option "Sa. 18.04.2026"
                - option "Mi. 15.04.2026"
                - option "Sa. 11.04.2026"
                - option "Mi. 08.04.2026"
                - option "Sa. 04.04.2026"
                - option "Mi. 01.04.2026"
                - option "Sa. 28.03.2026"
                - option "Mi. 25.03.2026"
                - option "Sa. 21.03.2026"
                - option "Mi. 18.03.2026"
                - option "Sa. 14.03.2026"
                - option "Mi. 11.03.2026"
                - option "Sa. 07.03.2026"
                - option "Mi. 04.03.2026"
                - option "Sa. 28.02.2026"
                - option "Mi. 25.02.2026"
                - option "Sa. 21.02.2026"
                - option "Mi. 18.02.2026"
                - option "Sa. 14.02.2026"
                - option "Mi. 11.02.2026"
                - option "Sa. 07.02.2026"
                - option "Mi. 04.02.2026"
                - option "Sa. 31.01.2026"
                - option "Mi. 28.01.2026"
                - option "Sa. 24.01.2026"
                - option "Mi. 21.01.2026"
                - option "Sa. 17.01.2026"
                - option "Mi. 14.01.2026"
                - option "Sa. 10.01.2026"
                - option "Mi. 07.01.2026"
                - option "Sa. 03.01.2026"
                - option "Weitere Ziehungen"
              - generic [ref=e273]:
                - link "LOTTO 6aus49 Details" [ref=e274] [cursor=pointer]:
                  - /url: /lotto/zahlen-quoten
                  - generic [ref=e275]: Details
                - link "LOTTO 6aus49 spielen" [ref=e276] [cursor=pointer]:
                  - /url: /lotto
                  - generic [ref=e277]: Spielen
        - generic [ref=e279]:
          - heading "Jackpot-Abo" [level=3] [ref=e280]
          - paragraph [ref=e281]: Automatisch ab einem Jackpot von 5 Mio. € mitspielen. Einfach Jackpot-Abo auf dem Spielschein ankreuzen.
          - link "Jackpot-Abo individuell für LOTTO 6aus49 einrichten" [ref=e282] [cursor=pointer]:
            - /url: /lotto
            - generic [ref=e283]: LOTTO 6aus49
        - img "Gewinnzahlen, Gewinnalarm- Stilisierte Illustration einer Frau mit Fernglas, die auf einem gelben Kreis sitzt und in die Ferne schaut, während Vögel im Hintergrund fliegen." [ref=e287]
      - generic [ref=e288]:
        - img "Verwendung der Spieleinnahmen bei LOTTO Brandenburg Die Grafik zeigt die Verteilung der Spieleinnahmen. 50 Prozent werden als Gewinne an die Spielteilnehmenden ausgeschüttet. 20 Prozent fließen in Maßnahmen für Denkmalschutz, Kultur, Sport, Soziales und Umwelt." [ref=e291]:
          - generic: "Verteilung der Spieleinsätze: 50 Prozent werden als Gewinne an die Spielteilnehmenden ausgeschüttet. 20 Prozent fließen in Maßnahmen für Denkmalschutz, Kultur, Sport, Soziales und Umwelt."
        - generic [ref=e392]:
          - heading "Ihr Einsatz für Brandenburg" [level=2] [ref=e393]
          - paragraph [ref=e394]: Das Lottospiel ist mit einem gesetzlich verankerten Beitrag zum Gemeinwohl im Land Brandenburg verbunden. Jährlich fließen rund 45 Millionen Euro an die Landesregierung zur Förderung gemeinnütziger und sonstiger im öffentlichen Interesse liegenden Zwecke.
          - link "Mehr" [ref=e395] [cursor=pointer]:
            - /url: /lotto-foerdert
      - generic [ref=e398]:
        - img "News, Tipps Lotto Brandenburg Werbung mit dem Slogan 'Und wer tut mal was fürs Land?' und dem Hinweis auf die News rund ums Lottospiel. Eine stilisierte Frau schaut aus dem Fenster." [ref=e400]
        - generic [ref=e401]:
          - heading [level=2] [aria-hidden] [ref=e402]: Und wer tut mal was für's Land?
          - paragraph [ref=e403]: Wir alle beim Lottospiel! Hier die News ...
        - generic [ref=e405]:
          - article [ref=e407]:
            - link "Symbolbild Quotenermittlung findet regulär statt Frohe Weihnachten wünscht Lotto Brandenburg Lotto Brandenburg wünscht ein frohes Weihnachtsfest, erholsame Feiertage und viele schöne Momente im Kreise Ihrer Liebsten. Möge das Glück Sie nicht nur an den Feiertagen, sondern auch im neuen Jahr begleiten! Mehr" [ref=e408] [cursor=pointer]:
              - /url: /newsroom/news/Frohe-Weihnachten-und-glueckliche-Feiertage
              - img "Symbolbild" [ref=e409]
              - generic [ref=e410]: Quotenermittlung findet regulär statt
              - heading "Frohe Weihnachten wünscht Lotto Brandenburg" [level=3] [ref=e411]
              - paragraph [ref=e412]: Lotto Brandenburg wünscht ein frohes Weihnachtsfest, erholsame Feiertage und viele schöne Momente im Kreise Ihrer Liebsten. Möge das Glück Sie nicht nur an den Feiertagen, sondern auch im neuen Jahr begleiten!
              - generic [ref=e413]: Mehr
          - article [ref=e416]:
            - 'link "Symbolbild Zwei sechsstellige Gewinne Weihnachtsglück in Brandenburg Vorweihnachtlicher Geldsegen in Brandenburg: Mehrere Glückspilze räumten am Wochenende mehr als 5.000 Euro ab. Das größte Glück gab es dabei in Oranienburg und in der Prignitz. Mehr" [ref=e417] [cursor=pointer]':
              - /url: /newsroom/news/Weihnachtsglueck-in-Brandenburg-212
              - img "Symbolbild" [ref=e418]
              - generic [ref=e419]: Zwei sechsstellige Gewinne
              - heading "Weihnachtsglück in Brandenburg" [level=3] [ref=e420]
              - paragraph [ref=e421]: "Vorweihnachtlicher Geldsegen in Brandenburg: Mehrere Glückspilze räumten am Wochenende mehr als 5.000 Euro ab. Das größte Glück gab es dabei in Oranienburg und in der Prignitz."
              - generic [ref=e422]: Mehr
          - article [ref=e425]:
            - link "Tolle Ideen ganz ohne Weihnachtsstress Glücksmomente mit unseren Geschenktipps Die Blätter fallen, der Herbst verwandelt sich in Winter und bald schon steht Weihnachten vor der Tür. Mit dem Advent beginnt erneut die Zeit der Besinnlichkeit und des Schenkens. Für schöne und stressfreie Geschenke voller Glück haben wir ein paar passende Vorschläge gesammelt. Mehr" [ref=e426] [cursor=pointer]:
              - /url: /newsroom/tipps/geschenktipps
              - generic [ref=e427]: Tolle Ideen ganz ohne Weihnachtsstress
              - heading "Glücksmomente mit unseren Geschenktipps" [level=3] [ref=e428]
              - paragraph [ref=e429]: Die Blätter fallen, der Herbst verwandelt sich in Winter und bald schon steht Weihnachten vor der Tür. Mit dem Advent beginnt erneut die Zeit der Besinnlichkeit und des Schenkens. Für schöne und stressfreie Geschenke voller Glück haben wir ein paar passende Vorschläge gesammelt.
              - generic [ref=e430]: Mehr
      - generic [ref=e436]:
        - img "LOTTO 6aus49" [ref=e437]
        - paragraph [ref=e438]: "Jetzt noch einen Quicktipp für Mittwoch 17:55 Uhr abgeben:"
        - heading "Der Jackpot steht noch nicht fest." [level=2] [ref=e439]
      - article
  - contentinfo [ref=e447]:
    - generic [ref=e448]:
      - generic [ref=e450]:
        - generic [ref=e452]:
          - generic [ref=e453]:
            - heading "Filialfinder" [level=3] [ref=e454]
            - generic [ref=e456]:
              - generic [ref=e457]:
                - textbox "PLZ / Ort" [ref=e458]
                - generic: PLZ / Ort
              - button "Finden Sie den Lotto-Shop in Ihrer Nähe" [ref=e459] [cursor=pointer]:
                - generic [ref=e460]: Finden
          - generic [ref=e463]:
            - heading "Newsletter + Infoservice" [level=3] [ref=e464]
            - paragraph [ref=e465]: Verpassen Sie keinen hohen Jackpot mehr oder lassen Sie sich informieren über Sonderauslosungen und Produktneuerungen.
            - link "Newsletter bestellen - Lotto Brandenburg informiert Sie regelmäßig über besondere Jackpothöhen und Sonderauslosungen - hier anmelden" [ref=e466] [cursor=pointer]:
              - /url: /newsletter
              - generic [ref=e467]: Newsletter
        - generic [ref=e471]:
          - generic [ref=e472]:
            - heading "Kundenservice" [level=3] [ref=e473]
            - link "+49 331 6456-777":
              - /url: tel:+49 331 6456-777
            - paragraph [ref=e474]: Mo. – Fr. 08:00 – 16:30 Uhr
            - link "Senden Sie uns Ihre Anfrage" [ref=e475] [cursor=pointer]:
              - /url: /kontakt
              - generic [ref=e476]: Kontakt
          - generic [ref=e479]:
            - heading "Häufige Fragen" [level=3] [ref=e480]
            - paragraph [ref=e481]:
              - text: Alle wichtigen
              - link "Antworten" [ref=e482] [cursor=pointer]:
                - /url: https://www.lotto-brandenburg.de/service/faq
              - text: rund um unser Spielangebot.
            - navigation [ref=e483]:
              - list [ref=e484]:
                - listitem [ref=e485]:
                  - link "Der offizielle Facebook Kanal von Lotto Brandenburg" [ref=e486] [cursor=pointer]:
                    - /url: https://www.facebook.com/lottobrandenburg
                - listitem [ref=e489]:
                  - link "Der offizielle Instagram Kanal von Lotto Brandenburg" [ref=e490] [cursor=pointer]:
                    - /url: https://www.instagram.com/lottobrandenburg/
                - listitem [ref=e493]:
                  - link "Der offizielle YouTube Kanal von Lotto Brandenburg" [ref=e494] [cursor=pointer]:
                    - /url: https://www.youtube.com/channel/UCQCUw4iXl4z8BKRDx05uEig
                - listitem [ref=e497]:
                  - link "Der offizielle LinkedIn Kanal von Lotto Brandenburg" [ref=e498] [cursor=pointer]:
                    - /url: https://de.linkedin.com/company/land-brandenburg-lotto-gmbh
      - generic [ref=e502]:
        - list [ref=e504]:
          - listitem [ref=e505]:
            - link "Die Whitelist der Glücksspielanbieter" [ref=e506] [cursor=pointer]:
              - /url: https://gluecksspiel-behoerde.de/whitelist
              - img "GGL Prüfsiegel" [ref=e507]
            - paragraph [ref=e508]
        - heading "BIÖG" [level=3] [ref=e510]
        - generic [ref=e512]:
          - paragraph [ref=e514]:
            - text: "LAND BRANDENBURG LOTTO GmbH - lizenzierter Glücksspielanbieter, Bestandteil der Whitelist der GGL. Glücksspielaufsichtsbehörde: Ministerium des Innern und für Kommunales des Landes Brandenburg;Erlaubnis Dok.-Nr.: 2022/088318."
            - strong [ref=e515]: Ab 18 Jahren
            - text: . Glücksspiel kann süchtig machen.Infos und Hilfe auf
            - link "www.check-dein-spiel.de" [ref=e516] [cursor=pointer]:
              - /url: https://www.check-dein-spiel.de
          - navigation [ref=e518]:
            - list [ref=e519]:
              - listitem [ref=e520]:
                - link "Verbraucherschutz" [ref=e521] [cursor=pointer]:
                  - /url: /sonstiges/verbraucherschutz
              - listitem [ref=e522]:
                - link "Spielerschutz" [ref=e523] [cursor=pointer]:
                  - /url: /sonstiges/spielerschutz
              - listitem [ref=e524]:
                - link "Beratung und Hilfe" [ref=e525] [cursor=pointer]:
                  - /url: /sonstiges/spielerschutz#Beratung
        - list [ref=e527]:
          - listitem [ref=e528]:
            - img "Lotto - Spielen beim Original" [ref=e529]
          - listitem [ref=e530]:
            - img "TÜV Süd zertifiziert" [ref=e531]
          - listitem [ref=e532]:
            - img "World Lottery Association zertifiziert" [ref=e533]
          - listitem [ref=e534]:
            - img "European Lotteries zertifiziert" [ref=e535]
      - generic [ref=e537]:
        - navigation [ref=e539]:
          - heading [level=3] [ref=e540]:
            - link "LOTTO 6aus49" [ref=e541] [cursor=pointer]:
              - /url: /lotto
          - list [ref=e544]:
            - listitem [ref=e545]:
              - link "LOTTO 6aus49 online spielen - zum Spielschein" [ref=e546] [cursor=pointer]:
                - /url: /lotto
                - text: Normalschein
            - listitem [ref=e547]:
              - link "LOTTO 6aus49 System online spielen - zum System-Spielschein" [ref=e548] [cursor=pointer]:
                - /url: /lotto/systemschein
                - text: Systemschein
            - listitem [ref=e549]:
              - link "Haben Sie im LOTTO 6aus49 gewonnen? Prüfen Sie hier ihre Spielquittung" [ref=e550] [cursor=pointer]:
                - /url: /service/gewinncheck
                - text: Gewinnprüfung
            - listitem [ref=e551]:
              - link "Gewinnzahlen und erreichte Gewinnhöhen im Spiel LOTTO 6aus49" [ref=e552] [cursor=pointer]:
                - /url: /lotto/zahlen-quoten
                - text: Zahlen und Quoten
            - listitem [ref=e553]:
              - link "Welche Zahlen werden bei LOTTO 6aus49 am häufigsten oder seltensten gezogen?" [ref=e554] [cursor=pointer]:
                - /url: /lotto/statistik
                - text: Statistik
        - navigation [ref=e556]:
          - heading [level=3] [ref=e557]:
            - link "Eurojackpot" [ref=e558] [cursor=pointer]:
              - /url: /eurojackpot
          - list [ref=e561]:
            - listitem [ref=e562]:
              - link "Eurojackpot online spielen - zum Spielschein" [ref=e563] [cursor=pointer]:
                - /url: /eurojackpot
                - text: Eurojackpot Schein
            - listitem [ref=e564]:
              - link "Haben Sie im Eurojackpot gewonnen? Prüfen Sie hier ihre Spielquittung" [ref=e565] [cursor=pointer]:
                - /url: /service/gewinncheck
                - text: Gewinnprüfung
            - listitem [ref=e566]:
              - link "Eurojackpot Gewinnzahlen und erreichte Gewinnhöhen" [ref=e567] [cursor=pointer]:
                - /url: /eurojackpot/zahlen-quoten
                - text: Zahlen und Quoten
            - listitem [ref=e568]:
              - link "Welche Zahlen werden bei Eurojackpot am häufigsten oder seltensten gezogen?" [ref=e569] [cursor=pointer]:
                - /url: /eurojackpot/statistik
                - text: Statistik
        - navigation [ref=e571]:
          - heading [level=3] [ref=e572]:
            - link "GlücksSpirale" [ref=e573] [cursor=pointer]:
              - /url: /gluecksspirale
          - list [ref=e597]:
            - listitem [ref=e598]:
              - link "GlücksSpirale online spielen - zum Spielschein" [ref=e599] [cursor=pointer]:
                - /url: /gluecksspirale
                - text: GlücksSpirale Schein
            - listitem [ref=e600]:
              - link "Haben Sie im GlücksSpirale gewonnen? Prüfen Sie hier ihre Spielquittung" [ref=e601] [cursor=pointer]:
                - /url: /service/gewinncheck
                - text: Gewinnprüfung
            - listitem [ref=e602]:
              - link "GlücksSpirale Gewinnzahlen und erreichte Gewinnhöhen" [ref=e603] [cursor=pointer]:
                - /url: /gluecksspirale/zahlen-quoten
                - text: Zahlen und Quoten
        - navigation [ref=e605]:
          - heading [level=3] [ref=e606]:
            - link "KENO" [ref=e607] [cursor=pointer]:
              - /url: /keno
          - list [ref=e611]:
            - listitem [ref=e612]:
              - link "KENO online spielen - zum Spielschein" [ref=e613] [cursor=pointer]:
                - /url: /keno
                - text: Keno Schein
            - listitem [ref=e614]:
              - link "Haben Sie im KENO gewonnen? Prüfen Sie hier ihre Spielquittung" [ref=e615] [cursor=pointer]:
                - /url: /service/gewinncheck
                - text: Gewinnprüfung
            - listitem [ref=e616]:
              - link "KENO Gewinnzahlen und erreichte Gewinnhöhen" [ref=e617] [cursor=pointer]:
                - /url: /keno/zahlen-quoten
                - text: Zahlen und Quoten
            - listitem [ref=e618]:
              - link "Welche Zahlen werden bei KENO am häufigsten oder seltensten gezogen?" [ref=e619] [cursor=pointer]:
                - /url: /keno/statistik
                - text: Statistik
        - navigation [ref=e621]:
          - heading "Über uns" [level=3] [ref=e622]
          - list [ref=e623]:
            - listitem [ref=e624]:
              - link "Das Unternehmen LAND BRANDENBURG LOTTO GmbH stellt sich vor" [ref=e625] [cursor=pointer]:
                - /url: /unternehmen
                - text: Wir stellen uns vor
            - listitem [ref=e626]:
              - link "Neuigkeiten, Verbraucher-Tipps und Pressemeldungen von Lotto Brandenburg" [ref=e627] [cursor=pointer]:
                - /url: /newsroom
                - text: Aktuelles
            - listitem [ref=e628]:
              - link "Förderprojekte und Verwendung von Lotto-Mitteln für Brandenburg" [ref=e629] [cursor=pointer]:
                - /url: /lotto-foerdert
                - text: Lotto fördert
            - listitem [ref=e630]:
              - link "Job und Karriere Angebote - Arbeiten bei Lotto Brandenburg" [ref=e631] [cursor=pointer]:
                - /url: /jobs
                - text: Stellenangebote
            - listitem [ref=e632]:
              - link "Informationen für unsere Vertriebspartner in den Lotto-Shops" [ref=e633] [cursor=pointer]:
                - /url: /vertrieb
                - text: Vertrieb
            - listitem [ref=e634]:
              - link "Nehmen Sie Kontakt zu uns auf - jederzeit" [ref=e635] [cursor=pointer]:
                - /url: /kontakt
                - text: Kontakt
      - generic [ref=e637]:
        - list [ref=e641]:
          - listitem [ref=e642]:
            - img "MasterCard" [ref=e643]
          - listitem [ref=e644]:
            - img "Maestro" [ref=e645]
          - listitem [ref=e646]:
            - img "Visa" [ref=e647]
          - listitem [ref=e648]:
            - img "Sepa" [ref=e649]
          - listitem [ref=e650]:
            - img "PayPal" [ref=e651]
        - generic [ref=e652]:
          - navigation [ref=e653]:
            - list [ref=e654]:
              - listitem [ref=e655]:
                - link "Lotto Brandenburg" [ref=e656] [cursor=pointer]:
                  - /url: /
                  - img "Lotto Brandenburg" [ref=e657]
              - listitem [ref=e658]:
                - link "Allgemeine Geschäftsbedingungen" [ref=e659] [cursor=pointer]:
                  - /url: /sonstiges/agb
                  - text: AGB
              - listitem [ref=e660]:
                - link "Impressum" [ref=e661] [cursor=pointer]:
                  - /url: /sonstiges/impressum
              - listitem [ref=e662]:
                - link "Datenschutzerklärung" [ref=e663] [cursor=pointer]:
                  - /url: /export/sites/default/sonstiges/teilnahmebedingungen/Datenschutzerklaerung-Lotto-Brandenburg.pdf
              - listitem [ref=e664]:
                - link "Mehr erfahren über Barrierefreiheit bei Lotto Brandenburg" [ref=e665] [cursor=pointer]:
                  - /url: /sonstiges/barrierefreiheit
                  - text: Barrierefreiheit
              - listitem [ref=e666]:
                - link "Sitemap" [ref=e667] [cursor=pointer]:
                  - /url: /sitemap
              - listitem [ref=e668]:
                - button "Konfiguration der Privatsphäre-Einstellungen" [ref=e669] [cursor=pointer]: Privatsphäre
          - paragraph [ref=e670]: © Lotto Brandenburg – Alle Angaben ohne Gewähr.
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