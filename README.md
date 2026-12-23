# Meine Coaching-Reise – v2.2

## Dateien
- index.html – Grundgerüst (mit Sicherheitsregel: keine Verbindungen zu fremden Servern)
- styles.css – Design (hell + automatischer Dunkelmodus)
- data.js – INHALTE: Geschenk-Text, Meilensteine, Challenges  ← hier pflegst du Inhalte
- app.js – Logik
- sw.js – Offline & Updates
- fonts/ – Cormorant Garamond (SIL Open Font License)

## Inhalte ergänzen (data.js)
- Neuer Meilenstein/Challenge: neue Zeile mit NEUER id. Erscheint beim nächsten Update automatisch.
- id nie ändern oder wiederverwenden. Was Maria gelöscht hat, kommt nicht zurück.

## Update ausliefern
1. APP_VERSION (app.js) und CACHE (sw.js) erhöhen.
2. Geänderte Dateien bei GitHub hochladen. Daten bleiben erhalten.

## Testmodus
Daten → "Testmodus" oder URL mit ?demo=1. Eigene Datenbank mit Beispieldaten, echte Daten bleiben unberührt.

## Neu in v2.2
- Apple-orientiertes UI im Stil von maria-sicheneder.com (Creme, Salbei, Kupfer, Cormorant)
- Statistiken neu: Kacheln mit letztem Wert je Kennzahl, Verlauf in Bildschirmbreite, Einträge als Liste
- Wachstum: 12 Level mit steigenden Abständen, Punkte der letzten 30 Tage, Prognose bis zum nächsten Level
- Neues App-Icon (icons/), manifest.webmanifest
- Neue Meilensteine: Bereich „Studium“ (Immatrikulation, Module M1–M12, Bachelor), Retreat-Angebot
- PROFILE_DEFAULTS (data.js): Vorname + Startdatum werden einmalig übernommen
- sw.js: Network-first – neue Commits sind beim nächsten Öffnen sichtbar
