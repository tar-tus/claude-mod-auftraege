# Aufträge – Mod für Claude Code

Ein Fenster neben dem Chat mit allen Aufträgen (Sitzungen) der letzten 14 Tage:
Status, Ziel, offene Fragen, Fortschritt, Cache-Restzeit, Füllstand und Kosten,
dazu feste Knöpfe (Chat öffnen, Übergabe, Erledigt, Ausblenden).
Frühere Chats („Name · alt TT.MM.“) erscheinen unter dem aktuellen Chat.

Laufende Hilfs-Agenten werden als kleine animierte Pixel-Figuren gezeigt, die
ihren Beruf maßlos übertreiben: Polizist, Richter, Lektor, Mechaniker,
Programmierer, Designer, Detektiv, Postbote, Architekt und Helfer.

Befehl: `/auftraege`

## Installieren

In der Desktop-App: **+** neben dem Eingabefeld → Plugins → „Add marketplace“
mit `tar-tus/claude-mod-auftraege`, dann „Add plugin“ → `auftraege`.

Oder aus einer Shell:

```
claude plugin marketplace add tar-tus/claude-mod-auftraege
claude plugin install auftraege@tar-tus-mods
```

## Hinweise

- Gebaut und getestet unter Windows. Der Knopf „Übergabe“ nutzt `clip.exe`
  und erwartet einen eigenen Befehl `/uebergabe` (nicht enthalten).
- Die Übersicht liest nur die lokalen Sitzungsdaten von Claude Code auf dem
  eigenen Rechner. Es wird nichts verschickt.
- Oberfläche und Texte sind auf Deutsch.

## Lizenz

MIT, siehe [LICENSE](LICENSE).
