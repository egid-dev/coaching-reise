# Meine Coaching-Reise – v2.4

## Dateien
- index.html – Grundgerüst (keine Verbindungen zu fremden Servern)
- styles.css – Design (Apple-UI im Stil von maria-sicheneder.com, hell + dunkel)
- data.js – INHALTE: Geschenk, Profil-Vorbelegung, Meilensteine, Bücher, Challenges
- app.js – Logik
- sw.js – Offline & automatische Updates (Network-first)
- manifest.webmanifest, icons/ – App-Icon
- fonts/ – Cormorant Garamond (unverändert, nicht im ZIP)

## Inhalte ergänzen (data.js)
- Neuer Eintrag = neue Zeile mit NEUER id. Erscheint beim nächsten Update automatisch.
- id nie ändern oder wiederverwenden. Gelöschtes kommt nicht zurück.
- Gewichtung: xp 200 = wichtig, 350 = großer Erfolg, 500 = Durchbruch (auch je Meilenstein in der App änderbar).
- Belohnungen: REWARDS in data.js (level 1–12, Text frei anpassbar).
- Bücher: Bereich "Gelesene Bücher", note = Autor:in, Status erreicht = gelesen.

## Erster Start
Vorschau im Testmodus (Beispieldaten) → „Meine Reise starten“ → Geschenk → Einrichtung.

## Update ausliefern
APP_VERSION (app.js) und CACHE (sw.js) erhöhen, geänderte Dateien hochladen. Daten bleiben erhalten.
