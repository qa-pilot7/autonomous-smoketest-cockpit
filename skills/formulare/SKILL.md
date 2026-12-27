---
name: formulare
description: Testfälle für Formulare mit gültigen und ungültigen Eingaben.
---

Teile Eingaben in Klassen, die sich gleich verhalten sollen, und teste je Klasse einen Vertreter.

- Bevorzuge Prüfungen, die ohne Absenden auskommen, zum Beispiel ob ein Feld als ungültig gilt.
- Prüfe je Testfall nur eine ungültige Eingabe, sonst bleibt die Ursache unklar.
- Achte auf Umlaute, führende Leerzeichen und sehr lange Eingaben, wenn das Feld Freitext annimmt.
- Verwende nur erkennbar erfundene Testdaten, für E-Mail-Adressen die Domain example.com.
