/* =========================================================
   INHALTE DER APP – hier kannst du alles bequem anpassen.
   WICHTIG: Die "id" eines Eintrags NIE ändern oder wiederverwenden.
   Neue Einträge einfach mit neuer id ergänzen – sie erscheinen
   beim nächsten Update automatisch bei Maria, ohne ihre Daten
   zu verändern. Gelöschte Einträge kommen nicht zurück.
   xp = Punkte statt Standard (Meilenstein 100, Buch 50)
   from = frühere Titel – werden automatisch auf den neuen Titel umbenannt
   ========================================================= */

const GIFT = {
  to: "Maria",
  title: "Frohe Weihnachten, mein liebes Himbeertörtchen 🎂",
  text: [
    "du hast den Mut gehabt, deiner Berufung zu folgen und deinen eigenen Weg zu gehen.",
    "Diese kleine App soll dich auf deinem Weg begleiten, deine Fortschritte sichtbar machen, deine Erfolge feiern und dich immer wieder daran erinnern, wie weit du schon gekommen bist."
  ],
  from: "Dein dich über alles liebender Ehemann 😘"
};

/* Vorbelegung unter Daten → Persönlich (wird einmalig übernommen) */
const PROFILE_DEFAULTS = { name: "Maria", start: "2023-10-01" };

const CATEGORIES = ["Business", "Coaching", "Sichtbarkeit", "Studium", "Weiterbildung", "Gelesene Bücher", "Netzwerk", "Persönlich"];

/* legacy = Titel aus App-Version 1.x (damit bestehende Einträge erkannt werden) */
const MILESTONE_PRESETS = [
  // Business
  { id: "ms-anmeldung",       icon: "🏛️", category: "Business", title: "Selbständigkeit angemeldet", legacy: "Selbständigkeit angemeldet" },
  { id: "ms-steuernummer",    icon: "🔢", category: "Business", title: "Steuernummer erhalten" },
  { id: "ms-geschaeftskonto", icon: "🏦", category: "Business", title: "Geschäftskonto eröffnet" },
  { id: "ms-versicherung",    icon: "🛡️", category: "Business", title: "Berufshaftpflicht abgeschlossen" },
  { id: "ms-preise",          icon: "🏷️", category: "Business", title: "Angebote & Preise festgelegt" },
  { id: "ms-vertrag",         icon: "📜", category: "Business", title: "Coaching-Vertrag, AGB & Datenschutz fertig" },
  { id: "ms-buchhaltung",     icon: "📒", category: "Business", title: "Buchhaltung eingerichtet" },
  { id: "ms-erste-rechnung",  icon: "🧾", category: "Business", title: "Erste Rechnung geschrieben", legacy: "Erste Rechnung geschrieben" },
  { id: "ms-erste-zahlung",   icon: "💶", category: "Business", title: "Erster Zahlungseingang" },
  { id: "ms-steuererklaerung",icon: "📑", category: "Business", title: "Erste Steuererklärung", legacy: "Erste Steuererklärung" },
  { id: "ms-umsatz-1000",     icon: "💰", category: "Business", title: "1.000 € Umsatz" },
  { id: "ms-kosten-gedeckt",  icon: "📈", category: "Business", title: "Erster Monat, der alle Kosten deckt" },
  { id: "ms-umsatz-10000",    icon: "💎", category: "Business", title: "10.000 € Umsatz" },
  // Coaching
  { id: "ms-erstes-coaching",  icon: "🎯", category: "Coaching", title: "Erstes Coaching", legacy: "Erstes Coaching" },
  { id: "ms-erstgespraech",    icon: "☕", category: "Coaching", title: "Erstes kostenloses Klarheitsgespräch" },
  { id: "ms-erstes-bezahltes", icon: "🤝", category: "Coaching", title: "Erstes bezahltes Coaching", legacy: "Erstes bezahltes Coaching" },
  { id: "ms-erster-prozess",   icon: "🗓️", category: "Coaching", title: "Ersten 3-Monats-Prozess gebucht" },
  { id: "ms-prozess-fertig",   icon: "✅", category: "Coaching", title: "Ersten Coaching-Prozess abgeschlossen" },
  { id: "ms-unternehmer",      icon: "💼", category: "Coaching", title: "Erste:r Unternehmer:in als Klient:in" },
  { id: "ms-testimonial",      icon: "⭐", category: "Coaching", title: "Erstes Testimonial", legacy: "Erstes Testimonial" },
  { id: "ms-empfehlung",       icon: "💬", category: "Coaching", title: "Erste Weiterempfehlung" },
  { id: "ms-workshop",         icon: "👥", category: "Coaching", title: "Erster Workshop / Gruppenformat" },
  { id: "ms-retreat-angebot",  icon: "🏞️", category: "Coaching", title: "Retreat-Angebot ausgearbeitet", xp: 200 },
  { id: "ms-retreat-location", icon: "🏡", category: "Coaching", title: "Location für das erste Retreat gefunden" },
  { id: "ms-erstes-retreat",   icon: "🌄", category: "Coaching", title: "Erstes Retreat durchgeführt", xp: 300 },
  { id: "ms-10-coachings",     icon: "🔟", category: "Coaching", title: "10 Coachings", legacy: "10 Coachings" },
  { id: "ms-50-coachings",     icon: "🌟", category: "Coaching", title: "50 Coachings" },
  { id: "ms-100-coachings",    icon: "💯", category: "Coaching", title: "100 Coachings" },
  // Sichtbarkeit
  { id: "ms-linkedin-profil", icon: "🪪", category: "Sichtbarkeit", title: "LinkedIn-Profil erstellt", legacy: "LinkedIn-Profil erstellt" },
  { id: "ms-fotos",           icon: "📸", category: "Sichtbarkeit", title: "Professionelle Portraitfotos" },
  { id: "ms-website",         icon: "🌐", category: "Sichtbarkeit", title: "Website live", legacy: "Website live" },
  { id: "ms-erster-post",     icon: "✍️", category: "Sichtbarkeit", title: "Erster LinkedIn-Post", legacy: "Erster LinkedIn-Post" },
  { id: "ms-erster-blog",     icon: "📝", category: "Sichtbarkeit", title: "Erster Blogartikel", legacy: "Erster Blogartikel" },
  { id: "ms-google-profil",   icon: "📍", category: "Sichtbarkeit", title: "Google-Unternehmensprofil eingerichtet" },
  { id: "ms-website-anfrage", icon: "📩", category: "Sichtbarkeit", title: "Erste Anfrage über die Website" },
  { id: "ms-newsletter",      icon: "📬", category: "Sichtbarkeit", title: "Erster Newsletter verschickt" },
  { id: "ms-100-follower",    icon: "👋", category: "Sichtbarkeit", title: "100 LinkedIn-Follower", legacy: "100 LinkedIn-Follower" },
  { id: "ms-1000-impressionen", icon: "🚀", category: "Sichtbarkeit", title: "Post mit über 1.000 Impressionen" },
  { id: "ms-500-follower",    icon: "📣", category: "Sichtbarkeit", title: "500 LinkedIn-Follower" },
  { id: "ms-vortrag",         icon: "🎙️", category: "Sichtbarkeit", title: "Erster Vortrag oder Podcast-Auftritt" },
  // Studium (FernUni Hagen, B.Sc. Psychologie). Anwendung: 3 von 4 AF-Modulen – das nicht gewählte einfach löschen.
  { id: "ms-immatrikulation", icon: "🎒", category: "Studium", title: "Immatrikulation Psychologie-Studium" },
  { id: "ms-modul-m1",  icon: "📘", category: "Studium", title: "Modul 1 · Einführung in die Psychologie & wiss. Arbeiten", from: ["Modul M1 bestanden"] },
  { id: "ms-modul-m2",  icon: "📘", category: "Studium", title: "Modul 2 · Statistik", from: ["Modul M2 bestanden"] },
  { id: "ms-modul-m3",  icon: "📘", category: "Studium", title: "Modul 3a · Allgemeine Psychologie I (Kognition)", from: ["Modul M3 bestanden"] },
  { id: "ms-modul-m4",  icon: "📘", category: "Studium", title: "Modul 3b · Biologische Psychologie & Allgemeine Psychologie II", from: ["Modul M4 bestanden"] },
  { id: "ms-modul-m5",  icon: "📘", category: "Studium", title: "Modul 4 · Sozialpsychologie", from: ["Modul M5 bestanden"] },
  { id: "ms-modul-m6",  icon: "📘", category: "Studium", title: "Modul 5 · Entwicklungspsychologie", from: ["Modul M6 bestanden"] },
  { id: "ms-modul-m7",  icon: "📘", category: "Studium", title: "Modul 6a · Test- und Fragebogenkonstruktion", from: ["Modul M7 bestanden"] },
  { id: "ms-modul-m8",  icon: "📘", category: "Studium", title: "Modul 6b · Empirisch-Experimentelles Praktikum", from: ["Modul M8 bestanden"] },
  { id: "ms-modul-m9",  icon: "📘", category: "Studium", title: "Modul 7 · Differentielle & Persönlichkeitspsychologie, Diagnostik", from: ["Modul M9 bestanden"] },
  { id: "ms-modul-m10", icon: "📘", category: "Studium", title: "Modul AFA · Arbeits- und Organisationspsychologie", from: ["Modul M10 bestanden"] },
  { id: "ms-modul-m11", icon: "📘", category: "Studium", title: "Modul AFB · Bildungspsychologie", from: ["Modul M11 bestanden"] },
  { id: "ms-modul-m12", icon: "📘", category: "Studium", title: "Modul AFC · Community Psychology", from: ["Modul M12 bestanden"] },
  { id: "ms-modul-afg", icon: "📘", category: "Studium", title: "Modul AFG · Gesundheitspsychologie" },
  { id: "ms-vp-stunden", icon: "🧪", category: "Studium", title: "Versuchspersonenstunden vollständig" },
  { id: "ms-praesenz",   icon: "🏫", category: "Studium", title: "Präsenzveranstaltung besucht" },
  { id: "ms-130-ects",   icon: "🔑", category: "Studium", title: "130 ECTS – Zulassung zur Bachelorarbeit", xp: 200 },
  { id: "ms-kurs-ba",    icon: "📝", category: "Studium", title: "Kurs BA · Begleitkurs Bachelorarbeit" },
  { id: "ms-ba-thema",   icon: "💡", category: "Studium", title: "Thema der Bachelorarbeit steht" },
  { id: "ms-ba-abgabe",  icon: "📬", category: "Studium", title: "Bachelorarbeit abgegeben", xp: 300 },
  { id: "ms-studium",    icon: "🎓", category: "Studium", title: "Bachelorabschluss Psychologie", xp: 500, from: ["Psychologie-Studium abgeschlossen"] },
  // Weiterbildung
  { id: "ms-ausbildung",      icon: "🎓", category: "Weiterbildung", title: "Zertifizierte Ausbildung Systemisches Coaching" },
  { id: "ms-erste-fortbildung", icon: "📚", category: "Weiterbildung", title: "Erste Fortbildung", legacy: "Erste Fortbildung" },
  { id: "ms-traumasensibel",  icon: "🌿", category: "Weiterbildung", title: "Weiterbildung Neurosystemische Integration & traumasensibles Coaching" },
  { id: "ms-supervision",     icon: "🪞", category: "Weiterbildung", title: "Erste Supervision" },
  { id: "ms-intervision",     icon: "🔄", category: "Weiterbildung", title: "Intervisionsgruppe gefunden" },
  { id: "ms-fachtagung",      icon: "🎤", category: "Weiterbildung", title: "Erste Fachtagung / Kongress besucht" },
  { id: "ms-zusatzzertifikat", icon: "📜", category: "Weiterbildung", title: "Zusätzliche Zertifizierung (z. B. Team- oder Business-Coaching)", xp: 200 },
  { id: "ms-eigene-methode",  icon: "🧩", category: "Weiterbildung", title: "Eigene Coaching-Methode / eigenes Tool entwickelt" },
  // Gelesene Bücher (Status „erreicht“ = gelesen, sonst Leseliste). Notiz = Autor:in
  { id: "bk-trauma-in-dir",       icon: "📖", category: "Gelesene Bücher", title: "Das Trauma in dir", note: "Verena König" },
  { id: "bk-kind-in-dir",         icon: "📖", category: "Gelesene Bücher", title: "Das Kind in dir muss Heimat finden", note: "Stefanie Stahl" },
  { id: "bk-verkoerperter-schrecken", icon: "📖", category: "Gelesene Bücher", title: "Verkörperter Schrecken", note: "Bessel van der Kolk" },
  { id: "bk-mythos-normal",       icon: "📖", category: "Gelesene Bücher", title: "Vom Mythos des Normalen", note: "Gabor Maté" },
  { id: "bk-sprache-ohne-worte",  icon: "📖", category: "Gelesene Bücher", title: "Sprache ohne Worte", note: "Peter A. Levine" },
  { id: "bk-entwicklungstrauma",  icon: "📖", category: "Gelesene Bücher", title: "Entwicklungstrauma heilen", note: "Laurence Heller & Aline LaPierre" },
  { id: "bk-schlippe-schweitzer", icon: "📖", category: "Gelesene Bücher", title: "Lehrbuch der systemischen Therapie und Beratung", note: "Arist von Schlippe & Jochen Schweitzer" },
  { id: "bk-systemtheorie",       icon: "📖", category: "Gelesene Bücher", title: "Einführung in Systemtheorie und Konstruktivismus", note: "Fritz B. Simon" },
  { id: "bk-liebesaffaeren",      icon: "📖", category: "Gelesene Bücher", title: "Liebesaffären zwischen Problem und Lösung", note: "Gunther Schmidt" },
  { id: "bk-miteinander-reden",   icon: "📖", category: "Gelesene Bücher", title: "Miteinander reden", note: "Friedemann Schulz von Thun" },
  { id: "bk-gfk",                 icon: "📖", category: "Gelesene Bücher", title: "Gewaltfreie Kommunikation", note: "Marshall B. Rosenberg" },
  { id: "bk-frankl",              icon: "📖", category: "Gelesene Bücher", title: "… trotzdem Ja zum Leben sagen", note: "Viktor E. Frankl" },
  // Netzwerk
  { id: "ms-netzwerk-event",  icon: "🥂", category: "Netzwerk", title: "Erstes Netzwerk-Event besucht" },
  { id: "ms-kooperation",     icon: "🔗", category: "Netzwerk", title: "Erste Kooperation" },
  { id: "ms-mentorin",        icon: "🧭", category: "Netzwerk", title: "Mentor:in gefunden" },
  { id: "ms-verband",         icon: "🏛️", category: "Netzwerk", title: "Mitglied in einem Coaching-Fachverband" },
  { id: "ms-peer-gruppe",     icon: "🫂", category: "Netzwerk", title: "Feste Gruppe mit Coaching-Kolleg:innen" },
  { id: "ms-gastbeitrag",     icon: "🎙️", category: "Netzwerk", title: "Gastbeitrag oder Interview bei jemand anderem" },
  { id: "ms-empfehlung-kollegin", icon: "🤝", category: "Netzwerk", title: "Erste Klient:in über Kolleg:innen-Empfehlung" },
  { id: "ms-eigenes-event",   icon: "🍽️", category: "Netzwerk", title: "Eigenes Netzwerk-Treffen organisiert" },
  // Persönlich
  { id: "ms-arbeitsplatz",    icon: "🪴", category: "Persönlich", title: "Eigenen Arbeitsplatz eingerichtet" },
  { id: "ms-urlaub",          icon: "🏖️", category: "Persönlich", title: "Erster Urlaub als Selbständige" },
  { id: "ms-ein-jahr",        icon: "🎂", category: "Persönlich", title: "1 Jahr selbständig" },
  { id: "ms-jahresrueckblick",icon: "📖", category: "Persönlich", title: "Ersten Jahresrückblick geschrieben" },
  { id: "ms-zwei-jahre",      icon: "🎂", category: "Persönlich", title: "2 Jahre selbständig" },
  { id: "ms-drei-jahre",      icon: "🎂", category: "Persönlich", title: "3 Jahre selbständig" },
  { id: "ms-fuenf-jahre",     icon: "🏅", category: "Persönlich", title: "5 Jahre selbständig", xp: 300 },
  { id: "ms-freie-tage",      icon: "🌿", category: "Persönlich", title: "Feste freie Tage etabliert" },
  { id: "ms-auszeit",         icon: "🧘", category: "Persönlich", title: "Eine Woche komplett offline" },
  { id: "ms-eigenes-coaching",icon: "🪞", category: "Persönlich", title: "Eigene Supervision / eigenes Coaching für mich" },
  { id: "ms-lieblingsklientin", icon: "💖", category: "Persönlich", title: "Ein Dankeschön, das ich nie vergesse" }
];

/* type: "goal" = festes Ziel, "weekly" = pro Woche, "monthly" = pro Monat */
const CHALLENGE_PRESETS = [
  { id: "ch-posts-woche",    type: "weekly",  title: "LinkedIn-Posts pro Woche",       target: 2,  unit: "Posts" },
  { id: "ch-vernetzen",      type: "weekly",  title: "Neue Kontakte vernetzen",         target: 5,  unit: "Kontakte" },
  { id: "ch-reflexion",      type: "weekly",  title: "Eigene Reflexion / Journaling",   target: 1,  unit: "Mal" },
  { id: "ch-auszeiten",      type: "weekly",  title: "Bewusste Auszeiten",              target: 3,  unit: "Auszeiten" },
  { id: "ch-blog-monat",     type: "monthly", title: "Blogartikel pro Monat",           target: 1,  unit: "Artikel" },
  { id: "ch-gespraeche",     type: "monthly", title: "Klarheitsgespräche pro Monat",    target: 4,  unit: "Gespräche" },
  { id: "ch-lernen",         type: "monthly", title: "Fachlektüre & Weiterbildung",     target: 6,  unit: "Stunden" },
  { id: "ch-30-posts",       type: "goal",    title: "30 LinkedIn-Posts",               target: 30, unit: "Posts", legacy: "30 LinkedIn-Posts" },
  { id: "ch-5-klienten",     type: "goal",    title: "5 neue Klient:innen",             target: 5,  unit: "Klient:innen", legacy: "5 neue Klient:innen" },
  { id: "ch-testimonials",   type: "goal",    title: "5 Testimonials sammeln",          target: 5,  unit: "Testimonials" },
  { id: "ch-kaffee",         type: "goal",    title: "10 Kaffeegespräche im Netzwerk",  target: 10, unit: "Gespräche" },
  { id: "ch-12-blogs",       type: "goal",    title: "12 Blogartikel in 2027",          target: 12, unit: "Artikel", deadline: "2027-12-31" }
];
