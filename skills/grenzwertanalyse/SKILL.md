---
name: grenzwertanalyse
description: Testfälle an den Grenzen erlaubter Werte, für Zahlen- und Längenfelder.
---

Nutze die Grenzwertanalyse nur, wenn eine Grenze bekannt ist: aus min oder max eines Feldes oder aus den Anforderungen. Vermutete Grenzen testest du nicht.

- Prüfe je Grenze den Wert auf der Grenze und den nächsten Wert außerhalb.
- Ein Testfall prüft genau eine Grenze. Alle anderen Felder bekommen gültige Werte.
- Nenne in der Testbedingung die Grenze und woher sie stammt.
