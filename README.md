# Meine Coaching-Reise (PWA) – v1.1

## Online stellen (GitHub Pages)
1. Repository anlegen, alle Dateien hochladen.
2. Settings → Pages → Branch `main`, `/ (root)` → Save.
3. URL nie mehr ändern – die Daten hängen an genau dieser Adresse. GitHub-Konto mit 2-Faktor schützen.

## Installieren (iPad/iPhone)
Safari → URL → Teilen → "Zum Home-Bildschirm". Danach nur über das Icon öffnen.

## Design
Farben: Tab "Daten" → "Design" (Farbwähler) oder in index.html die Variablen in `:root` anpassen.

## Updates
`APP_VERSION` (index.html) und `CACHE` (sw.js) erhöhen, hochladen. Daten bleiben erhalten.

## Regeln für Datenerhalt
DB_NAME nie ändern, Stores nie löschen, neue Felder über SCHEMA_VERSION + migrateData(). Regelmäßig Backups exportieren.

## CSV-Import Stats
Kopfzeile z. B. `Datum;Follower;Kontakte;Impressionen;Profilaufrufe;coachings;clients;Umsatz`
