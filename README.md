# Meine Coaching-Reise – v2.5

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
- Belohnungen: REWARDS + REWARD_SIGN (level 1–12).
- Journal: JOURNAL_PROMPTS (Impulsfragen), SHORTCUT_NAME, SHORTCUT_PROMPT.
- Bücher: Bereich "Gelesene Bücher", note = Autor:in, Status erreicht = gelesen.

## Erster Start
Vorschau im Testmodus (Beispieldaten) → „Meine Reise starten“ → Geschenk → Einrichtung.

## Update ausliefern
APP_VERSION (app.js) und CACHE (sw.js) erhöhen, geänderte Dateien hochladen. Daten bleiben erhalten.

### Journal-Kurzbefehl (einmalig auf dem iPhone)
1. Kurzbefehle → + → Name „Coaching-Journal“
2. „Text diktieren“ (Deutsch)
3. „Modell verwenden“ → Auf dem Gerät → Prompt aus der App (Journal → Kurzbefehl einrichten) + Variable „Diktierter Text“
4. „Text“: [Antwort] ⏎ DIKTAT: ⏎ [Diktierter Text]
5. „In Zwischenablage kopieren“
Die App erkennt die Rückkehr und bietet „Übernehmen“ an.

### Datenbank
v2.5 ergänzt den Store „journal“ automatisch. Vision Board liegt in meta „vision“. Backups enthalten beides.
