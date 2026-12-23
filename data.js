/* =========================================================
   INHALTE DER APP – hier kannst du alles bequem anpassen.
   WICHTIG: Die "id" eines Eintrags NIE ändern oder wiederverwenden.
   Neue Einträge einfach mit neuer id ergänzen – sie erscheinen
   beim nächsten Update automatisch bei Maria, ohne ihre Daten
   zu verändern. Gelöschte Einträge kommen nicht zurück.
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

const CATEGORIES = ["Business", "Coaching", "Sichtbarkeit", "Studium", "Weiterbildung", "Netzwerk", "Persönlich"];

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
  // Studium (Psychologie). xp = Punkte statt Standard 100; from = frühere Titel, die automatisch aktualisiert werden
  { id: "ms-immatrikulation", icon: "🎒", category: "Studium", title: "Immatrikulation Psychologie-Studium" },
  { id: "ms-modul-m1",      icon: "📘", category: "Studium", title: "Modul M1 bestanden" },
  { id: "ms-modul-m2",      icon: "📘", category: "Studium", title: "Modul M2 bestanden" },
  { id: "ms-modul-m3",      icon: "📘", category: "Studium", title: "Modul M3 bestanden" },
  { id: "ms-modul-m4",      icon: "📘", category: "Studium", title: "Modul M4 bestanden" },
  { id: "ms-modul-m5",      icon: "📘", category: "Studium", title: "Modul M5 bestanden" },
  { id: "ms-modul-m6",      icon: "📘", category: "Studium", title: "Modul M6 bestanden" },
  { id: "ms-modul-m7",      icon: "📘", category: "Studium", title: "Modul M7 bestanden" },
  { id: "ms-modul-m8",      icon: "📘", category: "Studium", title: "Modul M8 bestanden" },
  { id: "ms-modul-m9",      icon: "📘", category: "Studium", title: "Modul M9 bestanden" },
  { id: "ms-modul-m10",     icon: "📘", category: "Studium", title: "Modul M10 bestanden" },
  { id: "ms-modul-m11",     icon: "📘", category: "Studium", title: "Modul M11 bestanden" },
  { id: "ms-modul-m12",     icon: "📘", category: "Studium", title: "Modul M12 bestanden" },
  { id: "ms-studium",         icon: "🎓", category: "Studium", title: "Bachelorabschluss Psychologie", xp: 500, from: ["Psychologie-Studium abgeschlossen"] },
  // Weiterbildung
  { id: "ms-ausbildung",      icon: "🎓", category: "Weiterbildung", title: "Zertifizierte Ausbildung Systemisches Coaching" },
  { id: "ms-erste-fortbildung", icon: "📚", category: "Weiterbildung", title: "Erste Fortbildung", legacy: "Erste Fortbildung" },
  { id: "ms-traumasensibel",  icon: "🌿", category: "Weiterbildung", title: "Weiterbildung Neurosystemische Integration & traumasensibles Coaching" },
  { id: "ms-supervision",     icon: "🪞", category: "Weiterbildung", title: "Erste Supervision" },
  { id: "ms-intervision",     icon: "🔄", category: "Weiterbildung", title: "Intervisionsgruppe gefunden" },

  // Netzwerk
  { id: "ms-netzwerk-event",  icon: "🥂", category: "Netzwerk", title: "Erstes Netzwerk-Event besucht" },
  { id: "ms-kooperation",     icon: "🔗", category: "Netzwerk", title: "Erste Kooperation" },
  { id: "ms-mentorin",        icon: "🧭", category: "Netzwerk", title: "Mentor:in gefunden" },
  // Persönlich
  { id: "ms-arbeitsplatz",    icon: "🪴", category: "Persönlich", title: "Eigenen Arbeitsplatz eingerichtet" },
  { id: "ms-urlaub",          icon: "🏖️", category: "Persönlich", title: "Erster Urlaub als Selbständige" },
  { id: "ms-ein-jahr",        icon: "🎂", category: "Persönlich", title: "1 Jahr selbständig" },
  { id: "ms-jahresrueckblick",icon: "📖", category: "Persönlich", title: "Ersten Jahresrückblick geschrieben" }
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
