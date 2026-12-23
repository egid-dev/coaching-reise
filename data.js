/* =========================================================
   INHALTE DER APP – hier kannst du alles bequem anpassen.
   WICHTIG: Die "id" eines Eintrags NIE ändern oder wiederverwenden.
   Neue Einträge einfach mit neuer id ergänzen – sie erscheinen
   beim nächsten Update automatisch bei Maria, ohne ihre Daten
   zu verändern. Gelöschte Einträge kommen nicht zurück.
   xp = Gewichtung (Standard: Meilenstein 100, Buch 50)
        200 = wichtig · 350 = großer Erfolg · 500 = Durchbruch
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

/* =========================================================
   BELOHNUNGEN – von Egid für jedes neue Level.
   level = Levelnummer (1–12). Text frei anpassbar.
   Sichtbar: alle erreichten + die nächste. Danach: Überraschung.
   ========================================================= */
const REWARD_SIGN = "Dein Egid ❤️";
const REWARDS = [
  { level: 1,  icon: "💌", title: "Ein handgeschriebener Liebesbrief",
    text: "Der erste Schritt ist der mutigste. Dafür bekommst du einen Brief von mir – mit allem, was ich an dir bewundere. Und deine Lieblingsschokolade dazu." },
  { level: 2,  icon: "🥐", title: "Ausschlafen & Frühstück ans Bett",
    text: "Ein Wochenendmorgen gehört dir: Ich stehe mit den Kindern auf, du schläfst aus – und dann gibt es Frühstück ans Bett." },
  { level: 3,  icon: "🛁", title: "Ein freier Abend nur für dich",
    text: "Ich bringe die Kinder ins Bett und halte dir den Rücken frei. Du entscheidest: Badewanne, Buch, Yoga oder ein Abend mit einer Freundin." },
  { level: 4,  icon: "💆‍♀️", title: "Eine professionelle Massage",
    text: "Du trägst so viel – für deine Klient:innen, für uns, für die Kinder. Jetzt wirst du mal getragen: Termin bei einer Massage deiner Wahl, ich mache den Rest." },
  { level: 5,  icon: "🍷", title: "Dinner zu zweit",
    text: "Ein Abend nur wir beide im Restaurant deiner Wahl. Den Babysitter organisiere ich – du musst nur hübsch sein (bist du eh)." },
  { level: 6,  icon: "🌿", title: "Ein ganzer freier Tag für dich",
    text: "Ein voller Tag ohne Verpflichtungen. Ich mache mit den Kindern einen Ausflug – und du tust genau das, worauf du Lust hast." },
  { level: 7,  icon: "🧖‍♀️", title: "Wellness-Tag im Spa",
    text: "Ein Tag in Therme oder Spa – allein oder mit deiner besten Freundin. Eintritt und Behandlung gehen auf mich, um die Kinder kümmere ich mich." },
  { level: 8,  icon: "🎁", title: "Ein Herzenswunsch für dein Business",
    text: "Für die Coachin in dir: ein Seminar, ein Bücherpaket oder etwas Schönes für deinen Arbeitsplatz – du wünschst es dir, ich schenke es dir." },
  { level: 9,  icon: "🏨", title: "Eine Nacht zu zweit im Hotel",
    text: "Eine Übernachtung nur wir zwei in einem schönen Hotel. Die Kinder sind bei Oma & Opa oder bestens betreut – alles organisiert." },
  { level: 10, icon: "🧘‍♀️", title: "Ein Auszeit-Wochenende für dich",
    text: "Ein ganzes Wochenende nur für dich – Retreat, Wandern, Stille. Ich halte zu Hause mit den Kindern die Stellung." },
  { level: 11, icon: "🗺️", title: "Ein langes Wochenende zu zweit",
    text: "Drei Tage wir zwei, an einem Ort deiner Wahl. Planung, Buchung und Kinderbetreuung übernehme ich." },
  { level: 12, icon: "✈️", title: "Unsere große Reise",
    text: "Du hast den Weitblick erreicht. Dafür gibt es eine große Reise – als Familie oder nur wir zwei. Du entscheidest das Ziel, ich mache den Rest." }
];
/* =========================================================
   JOURNAL – Impulsfragen (täglich wechselnd) & Kurzbefehl
   ========================================================= */
const JOURNAL_PROMPTS = [
  "Was hat dich heute berührt?",
  "Worauf bist du heute stolz?",
  "Was hast du heute über dich als Coachin gelernt?",
  "Wofür bist du heute dankbar?",
  "Welcher Moment war heute leicht – und warum?",
  "Was hat dich heute Kraft gekostet, und was gibt sie dir zurück?",
  "Welche Frage aus einem Coaching geht dir nicht aus dem Kopf?",
  "Was würdest du einer Freundin in deiner Situation sagen?",
  "Wo warst du heute mutig?",
  "Wovon träumst du gerade?",
  "Was möchtest du morgen anders machen?",
  "Welcher Gedanke aus deinem aktuellen Buch begleitet dich?",
  "Wie hast du heute für dich gesorgt?",
  "Was war heute schön mit den Kindern?"
];
/* Name des Kurzbefehls in der Kurzbefehle-App (änderbar unter Daten) */
const SHORTCUT_NAME = "Coaching-Journal";
/* Prompt für die Aktion „Modell verwenden“ – am Ende die Variable „Diktierter Text“ einsetzen */
const SHORTCUT_PROMPT = `Du hilfst einer systemischen Coachin bei ihrem persönlichen Tagebuch. Fasse den diktierten Text unten auf Deutsch zusammen, in der Ich-Form und in ihren eigenen Worten. Erfinde nichts dazu.
Antworte exakt in diesem Format und ohne weitere Sätze:
ZUSAMMENFASSUNG:
(2–3 Sätze)
KERNPUNKTE:
- (Punkt)
- (Punkt)
- (Punkt)
STIMMUNG: (genau ein Wort aus: ruhig, gut, begeistert, stolz, berührt, aufgeregt)
GEDANKE:
(ein Satz, den ich mitnehmen möchte)

Diktierter Text:
`;
/* Vorbelegung unter Daten → Persönlich (wird einmalig übernommen) */
const PROFILE_DEFAULTS = { name: "Maria", start: "2023-10-01" };

const CATEGORIES = ["Business", "Coaching", "Sichtbarkeit", "Studium", "Weiterbildung", "Gelesene Bücher", "Netzwerk", "Persönlich"];

/* legacy = Titel aus App-Version 1.x (damit bestehende Einträge erkannt werden) */
const MILESTONE_PRESETS = [
  // Business
  { id: "ms-anmeldung",       icon: "🏛️", category: "Business", title: "Selbständigkeit angemeldet", legacy: "Selbständigkeit angemeldet", xp: 350 },
  { id: "ms-steuernummer",    icon: "🔢", category: "Business", title: "Steuernummer erhalten" },
  { id: "ms-geschaeftskonto", icon: "🏦", category: "Business", title: "Geschäftskonto eröffnet" },
  { id: "ms-versicherung",    icon: "🛡️", category: "Business", title: "Berufshaftpflicht abgeschlossen" },
  { id: "ms-preise",          icon: "🏷️", category: "Business", title: "Angebote & Preise festgelegt", xp: 200 },
  { id: "ms-vertrag",         icon: "📜", category: "Business", title: "Coaching-Vertrag, AGB & Datenschutz fertig" },
  { id: "ms-buchhaltung",     icon: "📒", category: "Business", title: "Buchhaltung eingerichtet" },
  { id: "ms-erste-rechnung",  icon: "🧾", category: "Business", title: "Erste Rechnung geschrieben", legacy: "Erste Rechnung geschrieben", xp: 200 },
  { id: "ms-erste-zahlung",   icon: "💶", category: "Business", title: "Erster Zahlungseingang", xp: 200 },
  { id: "ms-steuererklaerung",icon: "📑", category: "Business", title: "Erste Steuererklärung", legacy: "Erste Steuererklärung", xp: 200 },
  { id: "ms-umsatz-1000",     icon: "💰", category: "Business", title: "1.000 € Umsatz", xp: 200 },
  { id: "ms-kosten-gedeckt",  icon: "📈", category: "Business", title: "Erster Monat, der alle Kosten deckt", xp: 350 },
  { id: "ms-umsatz-10000",    icon: "💎", category: "Business", title: "10.000 € Umsatz", xp: 500 },
  // Coaching
  { id: "ms-erstes-coaching",  icon: "🎯", category: "Coaching", title: "Erstes Coaching", legacy: "Erstes Coaching", xp: 200 },
  { id: "ms-erstgespraech",    icon: "☕", category: "Coaching", title: "Erstes kostenloses Klarheitsgespräch" },
  { id: "ms-erstes-bezahltes", icon: "🤝", category: "Coaching", title: "Erstes bezahltes Coaching", legacy: "Erstes bezahltes Coaching", xp: 350 },
  { id: "ms-erster-prozess",   icon: "🗓️", category: "Coaching", title: "Ersten 3-Monats-Prozess gebucht", xp: 200 },
  { id: "ms-prozess-fertig",   icon: "✅", category: "Coaching", title: "Ersten Coaching-Prozess abgeschlossen", xp: 200 },
  { id: "ms-unternehmer",      icon: "💼", category: "Coaching", title: "Erste:r Unternehmer:in als Klient:in" },
  { id: "ms-testimonial",      icon: "⭐", category: "Coaching", title: "Erstes Testimonial", legacy: "Erstes Testimonial" },
  { id: "ms-empfehlung",       icon: "💬", category: "Coaching", title: "Erste Weiterempfehlung" },
  { id: "ms-workshop",         icon: "👥", category: "Coaching", title: "Erster Workshop / Gruppenformat", xp: 200 },
  { id: "ms-retreat-angebot",  icon: "🏞️", category: "Coaching", title: "Retreat-Angebot ausgearbeitet", xp: 200 },
  { id: "ms-retreat-location", icon: "🏡", category: "Coaching", title: "Location für das erste Retreat gefunden" },
  { id: "ms-erstes-retreat",   icon: "🌄", category: "Coaching", title: "Erstes Retreat durchgeführt", xp: 350 },
  { id: "ms-10-coachings",     icon: "🔟", category: "Coaching", title: "10 Coachings", legacy: "10 Coachings", xp: 200 },
  { id: "ms-50-coachings",     icon: "🌟", category: "Coaching", title: "50 Coachings", xp: 350 },
  { id: "ms-100-coachings",    icon: "💯", category: "Coaching", title: "100 Coachings", xp: 500 },
  // Sichtbarkeit
  { id: "ms-linkedin-profil", icon: "🪪", category: "Sichtbarkeit", title: "LinkedIn-Profil erstellt", legacy: "LinkedIn-Profil erstellt" },
  { id: "ms-fotos",           icon: "📸", category: "Sichtbarkeit", title: "Professionelle Portraitfotos" },
  { id: "ms-website",         icon: "🌐", category: "Sichtbarkeit", title: "Website live", legacy: "Website live", xp: 200 },
  { id: "ms-erster-post",     icon: "✍️", category: "Sichtbarkeit", title: "Erster LinkedIn-Post", legacy: "Erster LinkedIn-Post" },
  { id: "ms-erster-blog",     icon: "📝", category: "Sichtbarkeit", title: "Erster Blogartikel", legacy: "Erster Blogartikel" },
  { id: "ms-google-profil",   icon: "📍", category: "Sichtbarkeit", title: "Google-Unternehmensprofil eingerichtet" },
  { id: "ms-website-anfrage", icon: "📩", category: "Sichtbarkeit", title: "Erste Anfrage über die Website" },
  { id: "ms-newsletter",      icon: "📬", category: "Sichtbarkeit", title: "Erster Newsletter verschickt" },
  { id: "ms-100-follower",    icon: "👋", category: "Sichtbarkeit", title: "100 LinkedIn-Follower", legacy: "100 LinkedIn-Follower" },
  { id: "ms-1000-impressionen", icon: "🚀", category: "Sichtbarkeit", title: "Post mit über 1.000 Impressionen" },
  { id: "ms-500-follower",    icon: "📣", category: "Sichtbarkeit", title: "500 LinkedIn-Follower", xp: 200 },
  { id: "ms-vortrag",         icon: "🎙️", category: "Sichtbarkeit", title: "Erster Vortrag oder Podcast-Auftritt", xp: 200 },
  { id: "ms-buch-idee",       icon: "💡", category: "Sichtbarkeit", title: "Idee & Konzept für mein erstes eigenes Buch" },
  { id: "ms-eigenes-buch",    icon: "📕", category: "Sichtbarkeit", title: "Erstes eigenes Buch veröffentlicht", xp: 500 },
  // Studium (FernUni Hagen, B.Sc. Psychologie). Anwendung: 3 von 4 AF-Modulen – das nicht gewählte einfach löschen.
  { id: "ms-immatrikulation", icon: "🎒", category: "Studium", title: "Immatrikulation Psychologie-Studium", xp: 200 },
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
  { id: "ms-ba-abgabe",  icon: "📬", category: "Studium", title: "Bachelorarbeit abgegeben", xp: 350 },
  { id: "ms-studium",    icon: "🎓", category: "Studium", title: "Bachelorabschluss Psychologie", xp: 500, from: ["Psychologie-Studium abgeschlossen"] },
  // Weiterbildung
  { id: "ms-ausbildung",      icon: "🎓", category: "Weiterbildung", title: "Zertifizierte Ausbildung Systemisches Coaching", xp: 350 },
  { id: "ms-erste-fortbildung", icon: "📚", category: "Weiterbildung", title: "Erste Fortbildung", legacy: "Erste Fortbildung" },
  { id: "ms-traumasensibel",  icon: "🌿", category: "Weiterbildung", title: "Weiterbildung Neurosystemische Integration & traumasensibles Coaching", xp: 200 },
  { id: "ms-supervision",     icon: "🪞", category: "Weiterbildung", title: "Erste Supervision" },
  { id: "ms-intervision",     icon: "🔄", category: "Weiterbildung", title: "Intervisionsgruppe gefunden" },
  { id: "ms-fachtagung",      icon: "🎤", category: "Weiterbildung", title: "Erste Fachtagung / Kongress besucht" },
  { id: "ms-zusatzzertifikat", icon: "📜", category: "Weiterbildung", title: "Zusätzliche Zertifizierung (z. B. Team- oder Business-Coaching)", xp: 200 },
  { id: "ms-eigene-methode",  icon: "🧩", category: "Weiterbildung", title: "Eigene Coaching-Methode / eigenes Tool entwickelt", xp: 200 },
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
  { id: "ms-ein-jahr",        icon: "🎂", category: "Persönlich", title: "1 Jahr selbständig", xp: 200 },
  { id: "ms-jahresrueckblick",icon: "📖", category: "Persönlich", title: "Ersten Jahresrückblick geschrieben" },
  { id: "ms-zwei-jahre",      icon: "🎂", category: "Persönlich", title: "2 Jahre selbständig", xp: 200 },
  { id: "ms-drei-jahre",      icon: "🎂", category: "Persönlich", title: "3 Jahre selbständig", xp: 200 },
  { id: "ms-fuenf-jahre",     icon: "🏅", category: "Persönlich", title: "5 Jahre selbständig", xp: 350 },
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
