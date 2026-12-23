## Meine Coaching-Reise – v2.1

### Dateien
- index.html – Grundgerüst (mit Sicherheitsregel: keine Verbindungen zu fremden Servern)
- styles.css – Design (hell + automatischer Dunkelmodus)
- data.js – INHALTE: Geschenk-Text, Meilensteine, Challenges  ← hier pflegst du Inhalte
- app.js – Logik inkl. Auto-Update
- sw.js – Offline & Updates
- .github/workflows/deploy.yml – Veröffentlichung auf GitHub Pages
- fonts/ – Cormorant Garamond (SIL Open Font License)

### Inhalte ergänzen (data.js)
- Neuer Meilenstein/Challenge: neue Zeile mit NEUER id. Erscheint beim nächsten Update automatisch.
- id nie ändern oder wiederverwenden. Was Maria gelöscht hat, kommt nicht zurück.

### Update ausliefern
- Änderungen committen und auf main pushen. Fertig.
- GitHub Actions setzt die Build-ID (__BUILD__) in sw.js und app.js automatisch.
- Das iPhone lädt die neue Version beim nächsten Öffnen der App (mit Internet) und startet neu.
  Ist gerade ein Dialog offen, erscheint stattdessen der Update-Hinweis; das Update folgt nach dem Schließen.
- APP_VERSION (app.js) nur noch für größere Versionssprünge anpassen.
- Kontrolle: Daten → Version zeigt "Build <commit>-<lauf>".
- Platzhalter __BUILD__ in sw.js und app.js nie von Hand ersetzen.

### Testmodus
Daten → "Testmodus" oder URL mit ?demo=1. Eigene Datenbank mit Beispieldaten, echte Daten bleiben unberührt.
