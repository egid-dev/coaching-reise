"use strict";
/* =========================================================
   Meine Coaching-Reise – App-Logik
   Regeln für Datenerhalt:
   - DB_NAME nie ändern, Object Stores nie löschen.
   - Neue Felder: SCHEMA_VERSION erhöhen + normalizeMs/normalizeCh ergänzen.
   - Inhalte (Meilensteine/Challenges) in data.js pflegen.
   ========================================================= */
const APP_VERSION = "2.5.1";
const SCHEMA_VERSION = 3;
const DEMO = new URLSearchParams(location.search).has("demo");
const DB_NAME = DEMO ? "coaching-journey-demo" : "coaching-journey";
const DB_VERSION = 1;
const STORES = ["milestones", "challenges", "stats", "meta", "journal"];

const METRICS = [{k:"followers",l:"LinkedIn Follower",s:"Follower",g:"LinkedIn"},{k:"connections",l:"LinkedIn Kontakte",s:"Kontakte",g:"LinkedIn"},
  {k:"impressions",l:"LinkedIn Impressionen",s:"Impressionen",g:"LinkedIn"},{k:"profileViews",l:"Profilaufrufe",s:"Profilaufrufe",g:"LinkedIn"},
  {k:"coachings",l:"Coachings gesamt",s:"Coachings",g:"Coaching"},{k:"coachingHours",l:"Coaching-Stunden gesamt",s:"Coaching-Stunden",g:"Coaching"},
  {k:"clients",l:"Klient:innen",s:"Klient:innen",g:"Coaching",wide:true},
  {k:"invoices",l:"Rechnungen gesamt",s:"Rechnungen",g:"Business"},{k:"revenue",l:"Umsatz (€)",s:"Umsatz",g:"Business",eur:true}];
const BOOK_CAT = "Gelesene Bücher";
/* Level: bewusst ansteigende Abstände – die oberen Stufen brauchen echte Ausdauer */
const LEVELS = [[0,"🌰","Samenkorn"],[400,"🌱","Keimling"],[1000,"🌿","Sprössling"],[1800,"🪴","Wurzeln schlagen"],[2800,"🌳","Junger Baum"],
  [4000,"🌷","Knospe"],[5500,"🌸","Blüte"],[7500,"🍎","Erste Früchte"],[10000,"🧺","Reiche Ernte"],[13000,"🏡","Eigener Garten"],[17000,"🌲","Wald"],[22000,"🏔️","Weitblick"]];
const XP = {ms: 100, book: 50, refl: 25, step: 2, period: 25, goal: 100, stat: 5, journal: 10, ritual: 25};
const MOODS = [["😌","ruhig"],["🙂","gut"],["🤩","begeistert"],["💪","stolz"],["🥹","berührt"],["😅","aufgeregt"]];
const TYPE_LABEL = {goal:"Ziel", weekly:"Wöchentlich", monthly:"Monatlich"};

/* ---------- Datum (immer lokale Zeit!) ---------- */
const pad = n => String(n).padStart(2, "0");
const iso = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const parse = s => { const [y,m,d] = s.split("-").map(Number); return new Date(y, m-1, d); };
const today = () => iso(new Date());
const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate()+n); return iso(d); };
const daysBetween = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
const daysSince = s => daysBetween(s, today());
const weekStart = s => { const d = parse(s); d.setDate(d.getDate() - ((d.getDay()+6) % 7)); return iso(d); };
const monthStart = s => s.slice(0, 7) + "-01";
const periodKey = (type, s) => type === "weekly" ? weekStart(s) : monthStart(s);
const prevPeriod = (type, k) => { if (type === "weekly") return addDays(k, -7); const d = parse(k); d.setMonth(d.getMonth()-1); return iso(d); };
const fmtD = d => d ? parse(d).toLocaleDateString("de-DE", {day:"2-digit", month:"short", year:"numeric"}) : "";
const fmtLong = d => d ? parse(d).toLocaleDateString("de-DE", {day:"numeric", month:"long", year:"numeric"}) : "";
const fmtShort = d => d ? parse(d).toLocaleDateString("de-DE", {day:"numeric", month:"short"}) + (d.slice(0,4) === today().slice(0,4) ? "" : " " + d.slice(2,4)) : "";
const fmtPeriod = (type, k) => type === "weekly" ? "KW ab " + parse(k).toLocaleDateString("de-DE",{day:"2-digit",month:"2-digit"}) : parse(k).toLocaleDateString("de-DE",{month:"short",year:"2-digit"});

/* ---------- Helpers ---------- */
const $ = id => document.getElementById(id);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const num = v => (v === "" || v == null || isNaN(+v)) ? null : +v;
const fmtN = v => v == null ? "–" : Number(v).toLocaleString("de-DE");
const fmtM = (m, v) => v == null ? "–" : m.eur ? Number(v).toLocaleString("de-DE", {maximumFractionDigits: 0}) + " €" : fmtN(v);
const plural = (n, a, b) => n === 1 ? a : b;
function confetti(n = 40) {
  const e = ["🎉","✨","🌿","⭐","🤍","🎊"];
  for (let i = 0; i < n; i++) { const s = document.createElement("div"); s.className = "confetti"; s.textContent = e[i % e.length];
    s.style.left = Math.random()*100 + "vw"; s.style.animationDelay = Math.random()*.8 + "s"; document.body.appendChild(s); setTimeout(() => s.remove(), 3600); }
}
let toastT;
function toast(msg, ms = 3200) { const t = $("toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), ms); }

/* ---------- IndexedDB ---------- */
let db;
function openDB() {
  const go = v => new Promise((res, rej) => {
    const r = v ? indexedDB.open(DB_NAME, v) : indexedDB.open(DB_NAME);
    r.onupgradeneeded = () => { const d = r.result;
      STORES.forEach(s => { if (!d.objectStoreNames.contains(s)) d.createObjectStore(s, {keyPath: s === "meta" ? "key" : "id"}); }); };
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
  return go(0).then(d => { if (STORES.every(s => d.objectStoreNames.contains(s))) return d; const v = d.version + 1; d.close(); return go(v); });
}
function tx(store, mode, fn) {
  return new Promise((res, rej) => { const t = db.transaction(store, mode), out = fn(t.objectStore(store));
    t.oncomplete = () => res(out ? out.result : undefined); t.onerror = () => rej(t.error); });
}
const all = s => tx(s, "readonly", st => st.getAll());
const put = (s, o) => tx(s, "readwrite", st => st.put(o));
const del = (s, id) => tx(s, "readwrite", st => st.delete(id));
const clear = s => tx(s, "readwrite", st => st.clear());
async function getMeta(k, def) { const r = await tx("meta", "readonly", st => st.get(k)); return r ? r.value : def; }
const setMeta = (k, v) => put("meta", {key: k, value: v});

/* ---------- Datenformat / Migration ---------- */
function normalizeMs(m) {
  return Object.assign({icon:"🏁", title:"", category:"", status:"geplant", date:"", targetDate:"", note:"",
    reflection:"", mood:"", photo:"", xp:"", presetId:"", order:9999, createdAt:Date.now()}, m);
}
function normalizeCh(c) {
  return Object.assign({title:"", type:"goal", target:10, current:0, unit:"", deadline:"", history:[], presetId:"", order:9999, createdAt:Date.now()}, c);
}
async function migrateStored() {
  const sv = await getMeta("schemaVersion", 1);
  if (sv < 2) {
    for (const m of await all("milestones")) await put("milestones", normalizeMs(m));
    for (const c of await all("challenges")) await put("challenges", normalizeCh(c));
  }
  if (sv < SCHEMA_VERSION) await setMeta("schemaVersion", SCHEMA_VERSION);
}
function migrateBackup(d) {
  d.milestones = (d.milestones || []).map(normalizeMs);
  d.challenges = (d.challenges || []).map(normalizeCh);
  d.stats = d.stats || [];
  if (Array.isArray(d.journal)) d.journal = d.journal.map(normalizeJo);
  d.schemaVersion = SCHEMA_VERSION;
  return d;
}

/* ---------- Vorlagen synchronisieren (neue Inhalte aus data.js) ---------- */
async function syncPresets() {
  const seeded = await getMeta("seeded", false);
  let applied = await getMeta("presetsApplied", null);
  const legacyInstall = applied === null && seeded;
  applied = new Set(applied || []);
  const msAll = await all("milestones"), chAll = await all("challenges");
  let added = 0;
  if (legacyInstall) { // Version 1.x: alte Einträge per Titel zuordnen
    for (const [i, p] of MILESTONE_PRESETS.entries()) if (p.legacy) {
      const m = msAll.find(x => !x.presetId && x.title === p.legacy);
      if (m) { m.presetId = p.id; m.order = i; await put("milestones", m); applied.add(p.id); }
    }
    for (const [i, p] of CHALLENGE_PRESETS.entries()) if (p.legacy) {
      const c = chAll.find(x => !x.presetId && x.title === p.legacy);
      if (c) { c.presetId = p.id; c.order = i; await put("challenges", c); applied.add(p.id); }
    }
  }
  for (const [i, p] of MILESTONE_PRESETS.entries()) if (!applied.has(p.id)) {
    await put("milestones", normalizeMs({id:p.id, presetId:p.id, icon:p.icon, title:p.title, category:p.category, note:p.note || "", order:i}));
    applied.add(p.id); added++;
  }
  for (const [i, p] of CHALLENGE_PRESETS.entries()) if (!applied.has(p.id)) {
    await put("challenges", normalizeCh({id:p.id, presetId:p.id, title:p.title, type:p.type, target:p.target, unit:p.unit, deadline:p.deadline || "", order:i}));
    applied.add(p.id); added++;
  }
  await setMeta("presetsApplied", [...applied]);
  if (!seeded) { await setMeta("seeded", true); await setMeta("installed", today()); return 0; }
  return added;
}

/* Titel/Bereich/Icon geänderter Vorlagen übernehmen – nur wenn Maria den Eintrag nicht selbst umbenannt hat */
async function applyPresetUpdates() {
  const msAll = await all("milestones");
  for (const p of MILESTONE_PRESETS) if (p.from) {
    const m = msAll.find(x => x.presetId === p.id);
    if (m && p.from.includes(m.title)) { Object.assign(m, {title: p.title, category: p.category, icon: p.icon}); await put("milestones", m); }
  }
}
/* Vorbelegung Name/Startdatum (einmalig) */
async function applyProfileDefaults() {
  if (typeof PROFILE_DEFAULTS === "undefined" || await getMeta("profileDefaultsApplied", false)) return;
  if (PROFILE_DEFAULTS.name && !(await getMeta("name", ""))) await setMeta("name", PROFILE_DEFAULTS.name);
  if (PROFILE_DEFAULTS.start && !(await getMeta("start", ""))) await setMeta("start", PROFILE_DEFAULTS.start);
  await setMeta("profileDefaultsApplied", true);
}

/* ---------- State ---------- */
let MS = [], CH = [], ST = [], LOG = [], PROFILE = {name:"", start:""}, REDEEMED = {}, JO = [], VISION = null, SC_NAME = "Coaching-Journal", joFilter = "all";
let msFilter = "all", catFilter = "", chFilter = "all", remOpen = false;
async function logActivity() { LOG.push(today()); if (LOG.length > 5000) LOG = LOG.slice(-5000); await setMeta("activity", LOG); }
async function loadAll() {
  [MS, CH, ST] = await Promise.all([all("milestones"), all("challenges"), all("stats")]);
  MS = MS.map(normalizeMs); CH = CH.map(normalizeCh);
  LOG = await getMeta("activity", []);
  PROFILE = {name: await getMeta("name", ""), start: await getMeta("start", "")};
  REDEEMED = await getMeta("rewardsRedeemed", {}) || {};
  REWARDS_ON = !!(await getMeta("rewardsUnlocked", false)) || (await getMeta("rewardSeen", -1)) >= 0;
  JO = (await all("journal")).map(normalizeJo); VISION = await getMeta("vision", null);
  SC_NAME = await getMeta("shortcutName", "") || (typeof SHORTCUT_NAME !== "undefined" ? SHORTCUT_NAME : "Coaching-Journal");
  renderAll();
}

/* ---------- Challenges: Berechnungen ---------- */
const isPeriodic = c => c.type === "weekly" || c.type === "monthly";
function periodCount(c, key) { return Math.max(0, c.history.filter(h => periodKey(c.type, h.d) === key).reduce((a, h) => a + h.n, 0)); }
function curCount(c) { return isPeriodic(c) ? periodCount(c, periodKey(c.type, today())) : c.current; }
function isDoneNow(c) { return curCount(c) >= c.target; }
function chStreak(c) {
  if (!isPeriodic(c)) return 0;
  let k = periodKey(c.type, today()); if (periodCount(c, k) < c.target) k = prevPeriod(c.type, k);
  let n = 0; for (let i = 0; i < 520 && periodCount(c, k) >= c.target; i++) { n++; k = prevPeriod(c.type, k); }
  return n;
}
function lastPeriods(c, n = 8) {
  const type = isPeriodic(c) ? c.type : "weekly"; let k = periodKey(type, today()); const out = [];
  for (let i = 0; i < n; i++) { out.unshift(k); k = prevPeriod(type, k); }
  return out.map(key => ({key, cnt: Math.max(0, c.history.filter(h => periodKey(type, h.d) === key).reduce((a, h) => a + h.n, 0))}));
}
function completedPeriods(c) {
  if (!isPeriodic(c)) return 0;
  const keys = new Set(c.history.map(h => periodKey(c.type, h.d))); let n = 0; keys.forEach(k => { if (periodCount(c, k) >= c.target) n++; }); return n;
}

/* ---------- Punkte & Level ---------- */
function msBase(m) { const p = MILESTONE_PRESETS.find(x => x.id === m.presetId); return p && p.xp ? p.xp : m.category === BOOK_CAT ? XP.book : XP.ms; }
function msPoints(m) { return +m.xp > 0 ? +m.xp : msBase(m); }
/* Gewichtung: wichtige Meilensteine zählen mehr */
const TIERS = [[500, "Durchbruch", "✦✦✦"], [350, "Großer Erfolg", "✦✦"], [200, "Wichtig", "✦"]];
const tierOf = pts => TIERS.find(t => pts >= t[0]) || null;
/* Alle Punkte mit Datum – Grundlage für Level und „Wachstum letzte 30 Tage“ */
function xpEvents() {
  const ev = [];
  MS.filter(m => m.status === "erreicht").forEach(m => { ev.push([m.date || "", msPoints(m)]); if (m.reflection) ev.push([m.date || "", XP.refl]); });
  ST.forEach(s => ev.push([s.date || "", XP.stat]));
  for (const c of CH) {
    const h = [...c.history].sort((a, b) => a.d.localeCompare(b.d));
    if (isPeriodic(c)) {
      let run = 0; h.forEach(x => { const nx = Math.max(0, run + x.n); ev.push([x.d, (nx - run) * XP.step]); run = nx; });
      new Set(h.map(x => periodKey(c.type, x.d))).forEach(k => { if (periodCount(c, k) >= c.target) ev.push([k, XP.period]); });
    } else {
      let run = 0, pts = 0, done = false;
      h.forEach(x => { const nx = Math.max(0, run + x.n), a = Math.min(nx, c.target) - Math.min(run, c.target);
        if (a) { ev.push([x.d, a * XP.step]); pts += a; } if (!done && nx >= c.target) { ev.push([x.d, XP.goal]); done = true; } run = nx; });
      const rest = Math.min(c.current, c.target) - pts; if (rest > 0) ev.push(["", rest * XP.step]);
      if (!done && c.current >= c.target) ev.push(["", XP.goal]);
    }
  }
  new Set(JO.filter(j => j.type !== "sunday").map(j => j.date)).forEach(d => ev.push([d, XP.journal]));
  JO.filter(j => j.type === "sunday").forEach(j => ev.push([j.date || j.week, XP.ritual]));
  return ev;
}
function xp() { return Math.max(0, xpEvents().reduce((a, e) => a + e[1], 0)); }
function xpSince(days) { const from = addDays(today(), -days); return Math.max(0, xpEvents().filter(e => e[0] && e[0] > from).reduce((a, e) => a + e[1], 0)); }
function level(x) { let i = 0; LEVELS.forEach((l, j) => { if (x >= l[0]) i = j; }); const nx = LEVELS[i+1];
  return {i, icon: LEVELS[i][1], name: LEVELS[i][2], from: LEVELS[i][0], to: nx ? nx[0] : null, next: nx}; }
function levelCheck(before, force) { const up = level(xp()).i > before; if (up || force) setTimeout(() => { if (up) confetti(70); checkRewards(); }, 900); }
/* ---------- Belohnungen von Egid ---------- */
const hasRewards = () => typeof REWARDS !== "undefined" && REWARDS.length;
const rewardFor = i => hasRewards() ? REWARDS.find(r => r.level === i + 1) : null;
const overlayOpen = () => !$("onb").classList.contains("hidden") || !$("gift").classList.contains("hidden");
/* Belohnungen starten erst mit dem ersten WICHTIGEN Meilenstein nach der Einrichtung –
   nicht schon beim Abhaken im Onboarding und nicht automatisch auf Level 1. */
let REWARDS_ON = false, rwChecking = false;
const isImportant = m => msPoints(m) >= TIERS[TIERS.length - 1][0];
async function unlockRewards(m) {
  if (REWARDS_ON || !isImportant(m) || !(await getMeta("onboarded", false))) return false;
  await setMeta("rewardsUnlocked", true); REWARDS_ON = true; return true;
}
async function checkRewards() {
  if (!hasRewards() || !REWARDS_ON || overlayOpen() || rwChecking) return;
  if ($("dlg").open) { $("dlg").addEventListener("close", () => setTimeout(checkRewards, 300), {once: true}); return; }
  rwChecking = true;
  try {
    const L = level(xp()), seen = await getMeta("rewardSeen", -1);
    if (L.i <= seen) return;
    await setMeta("rewardSeen", L.i);
    const news = []; for (let i = seen + 1; i <= L.i; i++) { const r = rewardFor(i); if (r) news.push([i, r]); }
    if (!news.length) { toast(`${L.icon} Neues Level erreicht: ${L.name}!`, 4500); return; }
    const first = seen < 0;
    openDlg(`<div class="eyebrow">${first ? "Deine erste Belohnung" : "Neues Level erreicht"}</div>
      <h3>${L.icon} ${first ? "Für deinen ersten <em>großen Schritt</em>" : `Level ${L.i + 1} · <em>${L.name}</em>`}</h3>
      ${news.length > 1 ? `<p class="mut">Du hast gleich ${news.length} Belohnungen freigeschaltet:</p>` : ""}
      ${news.map(([i, r]) => `<div class="rw-big"><div class="rw-ic">${r.icon}</div><div class="lbl">Level ${i + 1} · ${LEVELS[i][2]}</div><h4>${esc(r.title)}</h4><p>${esc(r.text)}</p></div>`).join("")}
      <div class="rw-sign">${esc(typeof REWARD_SIGN !== "undefined" ? REWARD_SIGN : "")}</div>
      <p class="mut" style="text-align:center">Einlösen kannst du sie jederzeit unter „Fortschritt“ → „Deine Belohnungen“.</p>
      ${closeBar("Danke ❤️")}`, async () => {});
    confetti(50);
  } finally { rwChecking = false; }
}
function rewardsCard() {
  if (!hasRewards()) return "";
  if (!REWARDS_ON) return `<div class="card rwcard" style="margin-top:12px"><div class="row" style="margin:0"><span class="lbl" style="flex:1">Deine Belohnungen ❤️</span><span class="mut"><span class="num">0</span> / <span class="num">${REWARDS.length}</span></span></div>
    <div class="rw-row lock"><div class="rw-ic sm">🎁</div><div style="flex:1;min-width:0"><b>Deine erste Überraschung wartet</b><div class="mut">Schließe einen wichtigen Meilenstein (✦) ab – dann geht’s los.</div></div></div>
    <button class="btn sec sm" data-act="rewards" style="margin-top:12px">Alle Belohnungen</button></div>`;
  const L = level(xp()), got = REWARDS.filter(r => r.level <= L.i + 1), open = got.filter(r => !REDEEMED[r.level]);
  const next = REWARDS.find(r => r.level > L.i + 1), show = open[open.length - 1] || got[got.length - 1];
  return `<div class="card rwcard" style="margin-top:12px"><div class="row" style="margin:0"><span class="lbl" style="flex:1">Deine Belohnungen ❤️</span><span class="mut"><span class="num">${got.length}</span> / <span class="num">${REWARDS.length}</span>${open.length ? ` · ${open.length} offen` : ""}</span></div>
    ${show ? `<div class="rw-row"><div class="rw-ic sm">${show.icon}</div><div style="flex:1;min-width:0"><b>${esc(show.title)}</b><div class="mut">${REDEEMED[show.level] ? "✓ eingelöst am " + fmtD(REDEEMED[show.level]) : "Freigeschaltet – noch offen"}</div></div></div>` : ""}
    ${next ? `<div class="rw-row lock"><div class="rw-ic sm">🔒</div><div style="flex:1;min-width:0"><b>${esc(next.title)}</b><div class="mut">ab Level ${next.level} · ${LEVELS[next.level - 1][1]} ${LEVELS[next.level - 1][2]} · noch <span class="num">${fmtN(LEVELS[next.level - 1][0] - xp())}</span> Punkte</div></div></div>` : ""}
    <button class="btn sec sm" data-act="rewards" style="margin-top:12px">Alle Belohnungen</button></div>`;
}
function rewardsDlg() {
  const L = level(xp()), nextLvl = REWARDS_ON ? (REWARDS.find(r => r.level > L.i + 1) || {}).level : 1;
  openDlg(`<div class="eyebrow">Von Egid für dich</div><h3>Deine <em>Belohnungen</em></h3>
    <p class="mut">Für jedes neue Level wartet eine Überraschung – und sie werden immer größer.${REWARDS_ON ? " Markiere, was wir schon eingelöst haben." : " Die erste gibt es, sobald du einen wichtigen Meilenstein (✦) abschließt."}</p>
    <div class="rwlist">${REWARDS.map(r => { const ok = REWARDS_ON && r.level <= L.i + 1, peek = r.level === nextLvl, red = REDEEMED[r.level], lv = LEVELS[r.level - 1];
      return `<div class="rw ${ok ? "" : "lock"} ${red ? "red" : ""}"><div class="rw-ic sm">${ok || peek ? r.icon : "🎁"}</div><div style="flex:1;min-width:0">
        <div class="lbl">Level ${r.level} · ${lv[1]} ${lv[2]}</div><b>${ok || peek ? esc(r.title) : "Überraschung"}</b>
        ${ok ? `<p>${esc(r.text)}</p><button type="button" class="btn ${red ? "sec" : ""} sm" data-act="reward-redeem" data-l="${r.level}">${red ? "✓ Eingelöst am " + fmtD(red) : "Als eingelöst markieren"}</button>`
          : `<div class="mut">${peek ? (REWARDS_ON ? `noch <span class="num">${fmtN(lv[0] - xp())}</span> Punkte` : "nach deinem ersten wichtigen Meilenstein ✦") : `ab <span class="num">${fmtN(lv[0])}</span> Punkten`}</div>`}</div></div>`; }).join("")}</div>
    <div class="rw-sign">${esc(typeof REWARD_SIGN !== "undefined" ? REWARD_SIGN : "")}</div>${closeBar()}`, async () => {});
}

/* ---------- Aktivität ---------- */
function activityDates() {
  const h = []; CH.forEach(c => c.history.forEach(x => { if (x.n > 0) h.push(x.d); }));
  return [...LOG, ...MS.filter(m => m.status === "erreicht" && m.date).map(m => m.date), ...ST.map(s => s.date), ...h, ...JO.map(j => j.date)];
}
function weekStreak() {
  const weeks = new Set(activityDates().map(weekStart)); let w = weekStart(today()), n = 0;
  if (!weeks.has(w)) w = addDays(w, -7);
  while (weeks.has(w) && n < 520) { n++; w = addDays(w, -7); }
  return n;
}

/* ---------- Grafiken ---------- */
function ring(pct, size, stroke, label, sub, done) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r, off = c * (1 - Math.max(0, Math.min(1, pct)));
  return `<svg class="ring" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
    <circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="var(--line)" stroke-width="${stroke}"/>
    <circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="${done ? "var(--p2)" : "var(--p)"}" stroke-width="${stroke}" stroke-linecap="round"
      stroke-dasharray="${c}" stroke-dashoffset="${c}" transform="rotate(-90 ${size/2} ${size/2})" data-off="${off}" style="transition:stroke-dashoffset 1.2s ease"/>
    <text class="v" x="50%" y="${sub ? "47%" : "53%"}" text-anchor="middle" dominant-baseline="middle" style="font-size:${size/4.2}px">${label}</text>
    ${sub ? `<text class="s" x="50%" y="68%" text-anchor="middle">${sub}</text>` : ""}</svg>`;
}
function animateRings() { requestAnimationFrame(() => requestAnimationFrame(() => document.querySelectorAll("circle[data-off]").forEach(c => c.style.strokeDashoffset = c.dataset.off))); }
function ymd() {
  const s = parse(PROFILE.start), n = parse(today());
  let y = n.getFullYear() - s.getFullYear(), m = n.getMonth() - s.getMonth(), d = n.getDate() - s.getDate();
  if (d < 0) { m--; d += new Date(n.getFullYear(), n.getMonth(), 0).getDate(); } if (m < 0) { y--; m += 12; } return {y, m, d};
}
function heatmap() {
  const cnt = {}; activityDates().forEach(d => cnt[d] = (cnt[d] || 0) + 1);
  const end = today(), W = 26; let d = weekStart(addDays(end, -7 * (W - 1))), h = "", lab = "", col = 0, lastCol = -9, lastM = "";
  while (d <= end) {
    if (parse(d).getDay() === 1) { col++; const m = addDays(d, 6).slice(0, 7);
      if (m !== lastM) { if (col - lastCol >= 4) { lab += `<span style="grid-column:${col}">${parse(m + "-01").toLocaleDateString("de-DE", {month: "short"}).replace(".", "")}</span>`; lastCol = col; } lastM = m; } }
    const c = cnt[d] || 0; h += `<i class="${c >= 3 ? "l3" : c == 2 ? "l2" : c == 1 ? "l1" : ""}" title="${fmtD(d)}: ${c}"></i>`; d = addDays(d, 1);
  }
  return `<div class="heat-m" style="grid-template-columns:repeat(${W},1fr)">${lab}</div><div class="heat" style="grid-template-columns:repeat(${W},1fr)">${h}</div>
    <div class="heat-legend mut"><span>Letzte 6 Monate</span><span>weniger <i></i><i class="l1"></i><i class="l2"></i><i class="l3"></i> mehr</span></div>`;
}
function sinceList() {
  const done = MS.filter(m => m.status === "erreicht" && m.date).sort((a, b) => a.date.localeCompare(b.date));
  if (!done.length) return `<div class="empty">Sobald du Meilensteine erreichst, zählt die App hier die Tage seitdem – ein stiller Beweis, wie weit du schon bist.</div>`;
  return done.slice(-6).reverse().map(m => { const d = daysSince(m.date);
    return `<div class="since"><div class="ic">${esc(m.icon)}</div><div style="flex:1"><div>${esc(m.title)}</div><div class="mut">${fmtD(m.date)}${m.mood ? " · " + m.mood : ""}</div></div><div class="since-n"><b class="num">${fmtN(d)}</b><span class="lbl">${plural(d, "Tag", "Tage")}</span></div></div>`; }).join("");
}
function badges() {
  const done = MS.filter(m => m.status === "erreicht"), d = PROFILE.start ? Math.max(0, daysSince(PROFILE.start)) : 0;
  const chDone = CH.filter(c => !isPeriodic(c) && c.current >= c.target).length;
  const bestStreak = Math.max(0, ...CH.map(chStreak)), refl = MS.filter(m => m.reflection).length;
  const cat = c => { const a = MS.filter(m => m.category === c); return [a.filter(m => m.status === "erreicht").length, a.length]; };
  const [sv, sn] = cat("Sichtbarkeit"), [bv, bn] = cat("Business"), [uv, un] = cat("Studium"), [bk] = cat(BOOK_CAT), L = level(xp());
  const B = [["👣","Erster Schritt","1 Meilenstein",done.length,1],["✋","Fünf","5 Meilensteine",done.length,5],["🔟","Zehn","10 Meilensteine",done.length,10],
    ["🏔️","Gipfel","25 Meilensteine",done.length,25],["🏆","Zielstrebig","1 Ziel-Challenge",chDone,1],["🎖️","Durchhalterin","3 Ziel-Challenges",chDone,3],
    ["🔁","Rhythmus","4 Perioden in Folge",bestStreak,4],["🔥","Im Flow","4 Wochen in Folge aktiv",weekStreak(),4],
    ["🪞","Reflektiert","5 Reflexionen",refl,5],["💯","100 Tage","selbständig",d,100],["🎂","1 Jahr","selbständig",d,365],["🗓️","1.000 Tage","selbständig",d,1000],
    ["📊","Zahlenmensch","5 Stats-Einträge",ST.length,5],["📣","Sichtbar","alle Sichtbarkeits-Meilensteine",sv,sn || 1],
    ["💼","Unternehmerin","alle Business-Meilensteine",bv,bn || 1],["🎓","Studium","alle Studium-Meilensteine",uv,un || 1],
    ["📖","Leseratte","5 Bücher gelesen",bk,5],["📚","Bücherwurm","15 Bücher gelesen",bk,15],
    ["📓","Tagebuch","10 Journal-Einträge",JO.filter(j => j.type !== "sunday").length,10],["🕯️","Sonntagskind","4 Sonntagsrituale",JO.filter(j => j.type === "sunday").length,4],
    ["🖼️","Visionärin","Vision Board mit 5 Bausteinen",((VISION || {}).items || []).length,5],["🌲","Wald","Level „Wald“ erreicht",L.i + 1,LEVELS.length - 1],[LEVELS[LEVELS.length-1][1],"Weitblick","höchstes Level",L.i + 1,LEVELS.length]];
  const ok = b => b[3] >= b[4], n = B.filter(ok).length;
  return `<p class="mut">${n} von ${B.length} freigeschaltet</p><div class="badges">${B.map(b => `<div class="bdg ${ok(b) ? "" : "lock"}"><span class="e">${b[0]}</span><span class="t">${b[1]}</span><small>${b[2]}</small>
    ${ok(b) ? "" : `<div class="bprog"><i style="width:${Math.min(100, b[3] / b[4] * 100)}%"></i></div><small class="num">${fmtN(Math.min(b[3], b[4]))} / ${fmtN(b[4])}</small>`}</div>`).join("")}</div>`;
}
function linkedinCard() {
  const s = ST.filter(r => r.followers != null).sort((a, b) => a.date.localeCompare(b.date));
  if (s.length < 2) return `<div class="card span2"><span class="lbl">LinkedIn-Follower</span><p class="mut">Ab zwei Einträgen unter „Stats“ siehst du hier dein Wachstum.</p><button class="btn sm" data-act="edit-st">Werte erfassen</button></div>`;
  const a = s[0], b = s[s.length-1], diff = b.followers - a.followers, pct = a.followers ? Math.round(diff / a.followers * 100) : null;
  const ref = [...s].reverse().find(r => r.date <= addDays(today(), -30)), d30 = ref && ref !== b ? b.followers - ref.followers : null;
  const W = 320, H = 56, min = Math.min(...s.map(r => r.followers)), max = Math.max(...s.map(r => r.followers));
  const P = s.map((r, i) => [(i / (s.length-1) * W).toFixed(1), (H - ((r.followers - min) / ((max - min) || 1)) * (H - 4) - 2).toFixed(1)]);
  const line = P.map(p => p.join(",")).join(" "), sg = n => (n >= 0 ? "+" : "−") + fmtN(Math.abs(n));
  return `<div class="card span2" data-act="tab" data-t="st" style="cursor:pointer"><span class="lbl">LinkedIn-Follower</span>
    <div class="kpirow"><div><b class="num xl">${fmtN(b.followers)}</b><span class="mut">aktuell</span></div>
      <div><b class="num lg ${diff >= 0 ? "up" : "down"}">${sg(diff)}</b><span class="mut">seit ${fmtShort(a.date)}${pct != null ? ` · ${pct >= 0 ? "+" : "−"}${Math.abs(pct)} %` : ""}</span></div>
      ${d30 != null ? `<div><b class="num lg ${d30 >= 0 ? "up" : "down"}">${sg(d30)}</b><span class="mut">letzte 30 Tage</span></div>` : ""}</div>
    <svg class="spark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" width="100%" height="${H}"><defs><linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--p)" stop-opacity=".28"/><stop offset="1" stop-color="var(--p)" stop-opacity="0"/></linearGradient></defs>
      <polygon points="0,${H} ${line} ${W},${H}" fill="url(#sg)"/><polyline points="${line}" fill="none" stroke="var(--p)" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg></div>`;
}
function levelCard() {
  const x = xp(), L = level(x), lp = L.to ? (x - L.from) / (L.to - L.from) : 1, x30 = xpSince(30);
  const weeks = L.to && x30 > 0 ? Math.ceil((L.to - x) / x30 * 30 / 7) : null;
  const segs = LEVELS.map((l, i) => `<i class="${i < L.i ? "on" : i === L.i ? "cur" : ""}"${i === L.i ? ` style="--f:${(lp * 100).toFixed(1)}%"` : ""}></i>`).join("");
  return `<div class="card lvlcard"><div class="lvl"><div class="plant">${L.icon}</div><div style="flex:1;min-width:0">
      <div class="lbl lvl-top">Level ${L.i + 1} von ${LEVELS.length}<button type="button" class="info" data-act="level-info" aria-label="So funktionieren Punkte und Level">i</button></div>
      <h3>${L.name}</h3><div class="mut"><span class="num">${fmtN(x)}</span> Punkte</div></div></div>
    <div class="segs">${segs}</div>
    <div class="mut lvl-next">${L.next ? `Noch <b class="num">${fmtN(L.to - x)}</b> Punkte bis ${L.next[1]} ${L.next[2]}` : "Höchstes Level erreicht – Weitblick 🏔️"}</div>
    <div class="lvl-stats"><div><b class="num">+${fmtN(x30)}</b><span class="mut">Punkte in 30 Tagen</span></div>
      <div><b class="num">${!L.next ? "–" : weeks == null ? "–" : weeks <= 1 ? "≤ 1" : "≈ " + fmtN(weeks)}</b><span class="mut">${!L.next ? "alles erreicht" : weeks == null ? "Tempo noch offen" : plural(weeks, "Woche", "Wochen") + " bis zum nächsten Level"}</span></div></div></div>`;
}
function levelInfo() {
  const L = level(xp());
  const rows = [["🏁 Meilenstein erreicht", "+" + XP.ms], ["✦ Wichtiger Meilenstein", "+200"], ["✦✦ Großer Erfolg (z. B. erstes bezahltes Coaching)", "+350"], ["✦✦✦ Durchbruch (Bachelor, eigenes Buch)", "+500"], ["📖 Buch gelesen", "+" + XP.book], ["🪞 Reflexion festgehalten", "+" + XP.refl], ["📓 Journal-Eintrag (1× pro Tag)", "+" + XP.journal], ["🕯️ Sonntagsritual", "+" + XP.ritual],
    ["➕ Challenge-Schritt", "+" + XP.step], ["🔥 Woche/Monat geschafft", "+" + XP.period], ["🏆 Ziel-Challenge geschafft", "+" + XP.goal], ["📊 Stats-Eintrag", "+" + XP.stat]];
  openDlg(`<h3>So wächst dein <em>Garten</em></h3><p class="mut">Punkte gibt es für alles, was dich voranbringt. Wichtige Meilensteine zählen mehr. Die Abstände zwischen den Level werden größer – und für jedes neue Level gibt es eine Belohnung von Egid ❤️${REWARDS_ON ? "" : " Die erste wartet auf deinen ersten wichtigen Meilenstein (✦)."}</p>
    <div class="list">${rows.map(r => `<div class="li"><span>${r[0]}</span><b class="num">${r[1]}</b></div>`).join("")}</div>
    <h3 style="font-size:22px;margin:22px 0 8px">Alle Level</h3>
    <div class="list">${LEVELS.map((l, i) => `<div class="li ${i === L.i ? "cur" : ""} ${i > L.i ? "lock" : ""}"><span>${l[1]}&nbsp; ${i + 1}. ${l[2]}${REWARDS_ON && rewardFor(i) && i <= L.i ? ` <small>${rewardFor(i).icon}</small>` : ""}</span><b class="num">${fmtN(l[0])}</b></div>`).join("")}</div>
    ${closeBar()}`, async () => {});
}
function periodicSummary() {
  const p = CH.filter(isPeriodic); if (!p.length) return "";
  return `<h2 class="sec-t">Deine <em>Routinen</em></h2><div class="grid g2">${p.map(c => { const cc = curCount(c), st = chStreak(c);
    return `<div class="card ringcard" data-act="tab" data-t="ch" style="cursor:pointer">${ring(cc / c.target, 100, 6, `${cc}/${c.target}`, "", cc >= c.target)}<span class="lbl">${esc(c.title)}</span>
      <div class="mut" style="margin-top:4px">${c.type === "weekly" ? "diese Woche" : "diesen Monat"}${st ? ` · 🔥 ${st}` : ""}</div></div>`; }).join("")}</div>`;
}
function renderDash() {
  const x = xp(), L = level(x);
  const doneN = MS.filter(m => m.status === "erreicht").length;
  let hero;
  if (PROFILE.start && daysSince(PROFILE.start) >= 0) {
    const d = daysSince(PROFILE.start), t = ymd(), nextAnn = (() => { const s = parse(PROFILE.start); let a = new Date(new Date().getFullYear(), s.getMonth(), s.getDate()); if (iso(a) <= today()) a.setFullYear(a.getFullYear()+1); return daysBetween(today(), iso(a)); })();
    hero = `<div class="card hero"><div class="hero-top">${ring((365 - nextAnn) / 365, 104, 7, `${t.y + 1}.`, "JAHR")}
      <div><span class="lbl">Selbständig seit ${fmtD(PROFILE.start)}</span><div class="bignum num">${fmtN(d)} <span class="bignum-u">${plural(d, "Tag", "Tage")}</span></div></div></div>
      <div class="units"><div><b class="num">${t.y}</b><span class="lbl">${plural(t.y, "Jahr", "Jahre")}</span></div><div><b class="num">${t.m}</b><span class="lbl">${plural(t.m, "Monat", "Monate")}</span></div><div><b class="num">${t.d}</b><span class="lbl">${plural(t.d, "Tag", "Tage")}</span></div><div><b class="num">${fmtN(d * 24)}</b><span class="lbl">Stunden</span></div></div>
      <div class="anni">${nextAnn === 0 ? "🎂 Heute ist dein Jubiläum!" : `Noch ${nextAnn} ${plural(nextAnn, "Tag", "Tage")} bis zu deinem ${t.y + 1}. Jubiläum 🎂`}</div></div>`;
  } else hero = `<div class="card"><span class="lbl">Tage-Zähler</span><p>Trag unter „Daten“ den Start deiner Selbständigkeit ein – dann zählt die App jeden Tag mit.</p><button class="btn sm" data-act="tab" data-t="se">Startdatum eintragen</button></div>`;

  const cats = CATEGORIES.filter(c => MS.some(m => m.category === c));
  const rings = cats.map(c => { const a = MS.filter(m => m.category === c), dn = a.filter(m => m.status === "erreicht").length, ok = a.length && dn === a.length;
    return `<div class="card ringcard ${ok ? "ok" : ""}" data-act="cat" data-c="${esc(c)}" style="cursor:pointer">${ring(a.length ? dn / a.length : 0, 110, 7, `${dn}/${a.length}`, "", ok)}<span class="lbl">${esc(c)}</span>${ok ? `<span class="done-tag">✓ geschafft</span>` : ""}</div>`; }).join("");
  const nextM = MS.filter(m => m.status !== "erreicht" && m.category !== BOOK_CAT).sort((a, b) => (a.targetDate || "9999").localeCompare(b.targetDate || "9999") || a.order - b.order)[0];
  const nextCard = nextM ? `<div class="card"><span class="lbl">Nächster Meilenstein</span><div class="ms" style="margin-top:10px" data-act="edit-ms" data-id="${nextM.id}"><div class="ic">${esc(nextM.icon)}</div>
    <div style="flex:1"><h3 style="margin:0">${esc(nextM.title)}</h3><div class="mut">${nextM.targetDate ? (daysSince(nextM.targetDate) <= 0 ? `noch ${-daysSince(nextM.targetDate)} Tage · ${fmtD(nextM.targetDate)}` : `Ziel war ${fmtD(nextM.targetDate)}`) : "Noch ohne Zieldatum"}</div></div>
    <button class="btn sm" data-act="achieve" data-id="${nextM.id}">Geschafft!</button></div></div>` : `<div class="card"><span class="lbl">Nächster Meilenstein</span><p>Alles erreicht! 🎉 Zeit für neue Ziele.</p></div>`;
  const streak = weekStreak();
  $("dash").innerHTML = `${hero}
    ${focusCard()}
    ${visionCard()}
    <h2 class="sec-t">Dein <em>Wachstum</em></h2>
    ${levelCard()}
    ${rewardsCard()}
    <div class="grid g2" style="margin-top:12px">
      <div class="card ringcard">${ring(MS.length ? doneN / MS.length : 0, 130, 8, `${MS.length ? Math.round(doneN / MS.length * 100) : 0} %`, "ERREICHT")}<span class="lbl"><span class="num">${doneN}</span> von <span class="num">${MS.length}</span> Meilensteinen</span></div>
      <div class="card ringcard streak"><b class="num">${streak}</b><span class="lbl">${plural(streak, "Woche", "Wochen")} in Folge aktiv 🔥</span>
        <p class="mut">${streak ? "Bleib dran!" : "Diese Woche etwas abhaken startet deine Serie."}</p></div>
      ${linkedinCard()}
    </div>
    ${periodicSummary()}
    ${rings ? `<h2 class="sec-t">Deine <em>Bereiche</em></h2><div class="grid g2">${rings}</div>` : ""}
    <h2 class="sec-t">Seit <em>diesem</em> Tag</h2><div class="card">${sinceList()}</div>
    <div style="margin-top:12px">${nextCard}</div>
    <h2 class="sec-t">Deine <em>Aktivität</em></h2><div class="card">${heatmap()}</div>
    <h2 class="sec-t">Deine <em>Auszeichnungen</em></h2>${badges()}
    <h2 class="sec-t">Dein <em>Jahr</em></h2><div class="card"><p class="mut" style="margin-top:0">Alle Meilensteine, Zahlen und Momente eines Jahres auf einen Blick – auf Wunsch als Bild zum Teilen.</p><button class="btn" data-act="year">📖 Jahresrückblick öffnen</button></div>`;
  animateRings();
}

/* ---------- Journal ---------- */
function normalizeJo(j) {
  return Object.assign({type:"day", date: today(), week:"", prompt:"", mood:"", text:"", summary:"", points:[], takeaway:"", photo:"",
    good:"", letgo:"", grateful:"", focus:"", createdAt: Date.now()}, j);
}
const moodLabel = e => (MOODS.find(x => x[0] === e) || ["", ""])[1];
function todaysPrompt() {
  const P = typeof JOURNAL_PROMPTS !== "undefined" && JOURNAL_PROMPTS.length ? JOURNAL_PROMPTS : ["Was beschäftigt dich heute?"];
  return P[((daysBetween("2024-01-01", today()) % P.length) + P.length) % P.length];
}
/* Antwort des Kurzbefehls auslesen (ZUSAMMENFASSUNG / KERNPUNKTE / STIMMUNG / GEDANKE / DIKTAT) */
function parseDictation(raw) {
  const out = {text:"", summary:"", points:[], mood:"", takeaway:""};
  const s = String(raw || "").replace(/\r/g, "").trim(); if (!s) return out;
  const re = /^[\s#*]*(ZUSAMMENFASSUNG|KERNPUNKTE|STIMMUNG|GEDANKE|DIKTAT)[\s*]*:[\s*]*/i;
  const buf = {}; let cur = "PRE", found = false;
  for (const line of s.split("\n")) { const m = line.match(re);
    if (m) { cur = m[1].toUpperCase(); found = true; buf[cur] = buf[cur] || []; const rest = line.slice(m[0].length); if (rest.trim()) buf[cur].push(rest); }
    else (buf[cur] = buf[cur] || []).push(line); }
  if (!found) { out.text = s; return out; }
  const j = k => (buf[k] || []).join("\n").trim();
  out.summary = j("ZUSAMMENFASSUNG"); out.takeaway = j("GEDANKE"); out.text = j("DIKTAT") || j("PRE");
  out.points = (buf.KERNPUNKTE || []).map(l => l.replace(/^\s*([-•*–]|\d+[.)])\s*/, "").trim()).filter(Boolean);
  const md = j("STIMMUNG").toLowerCase(), mm = MOODS.find(x => md === x[1]) || MOODS.find(x => md.includes(x[1]) || md.includes(x[0]));
  out.mood = mm ? mm[0] : "";
  return out;
}
const DICT = "cj-dictating";
function startDictation() {
  try { localStorage.setItem(DICT, String(Date.now())); } catch (e) {}
  location.href = "shortcuts://run-shortcut?name=" + encodeURIComponent(SC_NAME);
  setTimeout(renderJO, 800);
}
function dictationPending() { try { const t = +localStorage.getItem(DICT); return !!t && Date.now() - t < 30 * 60 * 1000; } catch (e) { return false; } }
function clearDictation() { try { localStorage.removeItem(DICT); } catch (e) {} }
function showDictationReturn() {
  if (!dictationPending() || overlayOpen() || $("dlg").open) return;
  goTab("jo");
  openDlg(`<div class="eyebrow">Journal</div><h3>Willkommen <em>zurück</em></h3>
    <p>Dein Diktat liegt bereit. Tippe auf „Übernehmen“ – iOS fragt eventuell kurz nach „Einfügen“.</p>
    <div class="dlg-actions"><button class="btn sec" value="cancel" formnovalidate>Später</button><button type="button" class="btn" data-act="jo-paste">Übernehmen</button></div>`, async () => {});
}
async function pasteDictation() {
  let txt = "";
  try { if (navigator.clipboard && navigator.clipboard.readText) txt = await navigator.clipboard.readText(); } catch (e) {}
  clearDictation(); renderJO();
  if (!txt || !txt.trim()) return pasteFallback();
  editJournal(null, parseDictation(txt));
}
function pasteFallback() {
  openDlg(`<h3>Diktat <em>einfügen</em></h3><p class="mut">Halte im Feld gedrückt und tippe auf „Einfügen“.</p>
    <textarea name="raw" style="min-height:180px"></textarea>${btns(false, "Übernehmen")}`,
  async fd => { const r = (fd.get("raw") || "").trim(); if (!r) return false; setTimeout(() => editJournal(null, parseDictation(r)), 60); });
}
function editJournal(id, pre) {
  const ex = JO.find(x => x.id === id), isNew = !ex;
  const j = ex ? normalizeJo(Object.assign({}, ex)) : normalizeJo(Object.assign({id: uid(), date: today()}, pre || {}));
  const dict = !!(j.summary || j.points.length || j.takeaway);
  const fText = `<textarea name="text" style="min-height:${dict ? 120 : 160}px" placeholder="Schreib einfach drauflos – oder tippe auf das Mikrofon deiner Tastatur …">${esc(j.text)}</textarea>`;
  const fSum = `<label>Zusammenfassung</label><textarea name="summary" style="min-height:70px" placeholder="In 2–3 Sätzen …">${esc(j.summary)}</textarea>
    <label>Kernpunkte (eine Zeile pro Punkt)</label><textarea name="points" style="min-height:70px">${esc(j.points.join("\n"))}</textarea>
    <label>Gedanke zum Mitnehmen</label><input name="takeaway" value="${esc(j.takeaway)}">`;
  openDlg(`<div class="eyebrow">${isNew ? (dict ? "Dein Diktat" : "Neuer Eintrag") : fmtLong(j.date)}</div><h3>Mein <em>Journal</em></h3>
    ${j.prompt ? `<p class="jo-q">${esc(j.prompt)}</p><input type="hidden" name="prompt" value="${esc(j.prompt)}">` : ""}
    <label>Datum</label>${dateField("date", j.date, "", true)}
    <label>Wie geht es dir?</label>${moodPicker(j.mood)}
    ${dict ? `${fSum}<details class="more"><summary>Ganzes Diktat</summary>${fText}</details>`
           : `<label>Was beschäftigt dich?</label>${fText}<details class="more"><summary>Zusammenfassung & Kernpunkte (optional)</summary>${fSum}</details>`}
    ${photoField(j)}${btns(!isNew)}`,
  async (fd, act) => {
    if (act === "del") { await del("journal", j.id); return loadAll(); }
    const before = level(xp()).i, firstToday = !JO.some(x => x.type !== "sunday" && x.date === (fd.get("date") || today()) && x.id !== j.id);
    Object.assign(j, {date: fd.get("date") || today(), mood: fd.get("mood") || "", text: (fd.get("text") || "").trim(), summary: (fd.get("summary") || "").trim(),
      points: (fd.get("points") || "").split("\n").map(s => s.replace(/^\s*[-•*–]\s*/, "").trim()).filter(Boolean), takeaway: (fd.get("takeaway") || "").trim()});
    if (!j.text && !j.summary && !j.points.length && !j.takeaway) { alert("Der Eintrag ist noch leer."); return false; }
    if (fd.get("photoRemove")) j.photo = "";
    const f = fd.get("photoFile"); if (f && f.size) { try { j.photo = await resizeImage(f); } catch (e) { alert(e.message); } }
    await put("journal", j);
    if (isNew) { await logActivity(); toast(`📓 Eintrag gespeichert${firstToday ? ` · +${XP.journal} Punkte` : ""}`); }
    await loadAll(); levelCheck(before);
  });
}
/* ---------- Sonntagsritual ---------- */
const hasRitual = w => JO.some(j => j.type === "sunday" && j.week === w);
function ritualWeek() { const w = weekStart(today()); return new Date().getDay() === 1 && !hasRitual(addDays(w, -7)) ? addDays(w, -7) : w; }
function ritualStreak() { let w = weekStart(today()), n = 0; if (!hasRitual(w)) w = addDays(w, -7); while (hasRitual(w) && n < 520) { n++; w = addDays(w, -7); } return n; }
function weekStats(w) {
  const end = addDays(w, 6), inW = d => d && d >= w && d <= end;
  return {ms: MS.filter(m => m.status === "erreicht" && inW(m.date)), pts: Math.max(0, xpEvents().filter(e => inW(e[0])).reduce((a, e) => a + e[1], 0)),
    days: new Set(activityDates().filter(inW)).size, jo: JO.filter(j => j.type !== "sunday" && inW(j.date)),
    ch: CH.filter(c => c.type === "weekly").map(c => [c, periodCount(c, w)])};
}
function ritualCard() {
  const w = ritualWeek(), done = hasRitual(w), dow = new Date().getDay(), st = ritualStreak();
  const txt = done ? "✓ Für diese Woche erledigt – schön, dass du dir die Zeit genommen hast."
    : dow === 0 ? "Heute ist Sonntag – Zeit für deinen Wochenrückblick."
    : w !== weekStart(today()) ? "Dein Rückblick auf letzte Woche ist noch offen."
    : "Am Sonntag wartet dein Wochenrückblick – du kannst auch jetzt schon starten.";
  return `<div class="card ritual ${dow === 0 && !done ? "now" : ""}"><div class="row" style="margin:0"><span class="rit-ic">🕯️</span><div style="flex:1"><span class="lbl">Sonntagsritual</span><h3 style="margin:2px 0 0">Deine <em>Woche</em></h3></div>${st ? `<span class="badge ok">🔥 ${st} ${plural(st, "Woche", "Wochen")}</span>` : ""}</div>
    <p class="mut">${txt}</p><button class="btn ${done ? "sec" : ""} sm" data-act="ritual" data-w="${w}">${done ? "Ansehen" : "Ritual starten"}</button></div>`;
}
function ritualDlg(w) {
  const ex = JO.find(j => j.type === "sunday" && j.week === w);
  const r = ex ? normalizeJo(Object.assign({}, ex)) : normalizeJo({id: uid(), type: "sunday", week: w, date: today()}), S = weekStats(w);
  const V = (VISION || {}).items || [];
  openDlg(`<div class="eyebrow">Sonntagsritual · ${fmtShort(w)} – ${fmtShort(addDays(w, 6))}</div><h3>Deine <em>Woche</em></h3>
    <div class="yr"><div><b>${S.ms.length}</b><span class="lbl">Meilensteine</span></div><div><b>+${fmtN(S.pts)}</b><span class="lbl">Punkte</span></div><div><b>${S.days}</b><span class="lbl">aktive Tage</span></div></div>
    ${S.ms.length ? `<div class="list">${S.ms.map(m => `<div class="li"><span>${esc(m.icon)} ${esc(m.title)}</span><b class="mut">${fmtShort(m.date)}</b></div>`).join("")}</div>` : ""}
    ${S.ch.length ? `<div class="list">${S.ch.map(([c, n]) => `<div class="li"><span>${n >= c.target ? "✅" : "◻️"} ${esc(c.title)}</span><b class="num">${n}/${c.target}</b></div>`).join("")}</div>` : ""}
    ${S.jo.length ? `<p class="mut">${S.jo.length} Journal-${plural(S.jo.length, "Eintrag", "Einträge")}${S.jo.some(j => j.mood) ? " · Stimmungen: " + S.jo.map(j => j.mood).filter(Boolean).join(" ") : ""}</p>` : ""}
    ${V.length ? `<div class="vstrip">${visionTiles(V, 4)}</div><p class="mut" style="text-align:center;margin-top:6px">Erinnere dich an dein Warum.</p>` : ""}
    <label>Was lief diese Woche gut?</label><textarea name="good" style="min-height:70px">${esc(r.good)}</textarea>
    <label>Was darf ich loslassen?</label><textarea name="letgo" style="min-height:60px">${esc(r.letgo)}</textarea>
    <label>Wofür bin ich dankbar?</label><textarea name="grateful" style="min-height:60px">${esc(r.grateful)}</textarea>
    <label>Mein Fokus für die nächste Woche</label><input name="focus" value="${esc(r.focus)}" placeholder="Ein Satz, der dich durch die Woche trägt">
    <label>Wie fühlt sich die Woche an?</label>${moodPicker(r.mood)}
    ${btns(!!ex, ex ? "Speichern" : "Ritual abschließen")}`,
  async (fd, act) => {
    if (act === "del") { await del("journal", r.id); return loadAll(); }
    const before = level(xp()).i;
    Object.assign(r, {good: (fd.get("good") || "").trim(), letgo: (fd.get("letgo") || "").trim(), grateful: (fd.get("grateful") || "").trim(), focus: (fd.get("focus") || "").trim(), mood: fd.get("mood") || ""});
    if (!r.good && !r.letgo && !r.grateful && !r.focus) { alert("Beantworte mindestens eine Frage."); return false; }
    await put("journal", r);
    if (!ex) { await logActivity(); confetti(40); toast(`🕯️ Ritual abgeschlossen · +${XP.ritual} Punkte`); }
    await loadAll(); levelCheck(before);
  });
}
function focusCard() {
  const w = weekStart(today()), r = JO.filter(j => j.type === "sunday" && j.focus && j.week >= addDays(w, -7)).sort((a, b) => b.week.localeCompare(a.week))[0];
  return r ? `<div class="card focus" data-act="ritual" data-w="${r.week}"><span class="lbl">Dein Fokus für diese Woche</span><p>${esc(r.focus)}</p></div>` : "";
}
/* ---------- Journal-Ansicht ---------- */
function joCard(j) {
  if (j.type === "sunday") return `<div class="card jo sun" data-act="ritual" data-w="${j.week}"><div class="jo-h"><span class="lbl">🕯️ Sonntagsritual · ${fmtShort(j.week)} – ${fmtShort(addDays(j.week, 6))}</span>${j.mood ? `<span>${j.mood}</span>` : ""}</div>
    ${[["Gut lief", j.good], ["Loslassen", j.letgo], ["Dankbar für", j.grateful]].filter(x => x[1]).map(x => `<p><b>${x[0]}:</b> ${esc(x[1])}</p>`).join("")}
    ${j.focus ? `<blockquote>${esc(j.focus)}</blockquote>` : ""}</div>`;
  const body = j.summary || (j.text.length > 260 ? j.text.slice(0, 257) + " …" : j.text);
  return `<div class="card jo" data-act="edit-jo" data-id="${j.id}"><div class="jo-h"><span class="lbl">${fmtLong(j.date)}</span>${j.mood ? `<span title="${moodLabel(j.mood)}">${j.mood}</span>` : ""}</div>
    ${j.prompt ? `<div class="jo-q">${esc(j.prompt)}</div>` : ""}${body ? `<p>${esc(body)}</p>` : ""}
    ${j.points.length ? `<ul>${j.points.map(p => `<li>${esc(p)}</li>`).join("")}</ul>` : ""}
    ${j.takeaway ? `<blockquote>${esc(j.takeaway)}</blockquote>` : ""}${j.photo ? `<img class="thumb" src="${j.photo}" alt="">` : ""}</div>`;
}
function renderJO() {
  if (!$("joTop")) return;
  const pend = dictationPending();
  $("joTop").innerHTML = `${pend ? `<div class="banner"><span>🎙️ Diktat fertig? Dann hier übernehmen.</span><button class="btn sm" data-act="jo-paste">Übernehmen</button></div>` : ""}
    <div class="card jo-start"><button class="jo-mic" data-act="jo-dictate" aria-label="Diktat starten"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg></button>
      <h3>Sprich einfach <em>los</em></h3><p class="mut">Ein Tipp startet dein Diktat. Dein iPhone fasst es zusammen – lokal auf dem Gerät.</p>
      <div class="row" style="justify-content:center;margin-bottom:0"><button class="btn sec sm" data-act="edit-jo">✍️ Schreiben</button><button class="btn sec sm" data-act="jo-paste">📋 Einfügen</button></div>
      <button class="btn link" data-act="sc-help">Kurzbefehl einrichten</button></div>
    <div class="card jo-impuls" data-act="jo-prompt"><span class="lbl">Impuls für heute</span><p>${esc(todaysPrompt())}</p><span class="mut">Tippen, um darüber zu schreiben ›</span></div>
    ${ritualCard()}`;
  $("joFilter").innerHTML = [["all", "Alle"], ["day", "Tagebuch"], ["sunday", "Sonntagsrituale"]]
    .map(([k, l]) => `<button data-act="jof" data-f="${k}" class="${joFilter === k ? "active" : ""}">${l}</button>`).join("");
  const list = JO.filter(j => joFilter === "all" || (joFilter === "sunday" ? j.type === "sunday" : j.type !== "sunday"))
    .sort((a, b) => (b.date || "").localeCompare(a.date || "") || b.createdAt - a.createdAt);
  let html = "", last = "";
  list.forEach(j => { const m = (j.date || "").slice(0, 7); if (m !== last) { html += `<h3 class="cathead">${parse(m + "-01").toLocaleDateString("de-DE", {month: "long", year: "numeric"})}</h3>`; last = m; } html += joCard(j); });
  $("joList").innerHTML = html || `<div class="empty">Dein Journal ist noch leer. Tippe auf das Mikrofon und erzähl, was dich heute bewegt.</div>`;
}
/* ---------- Kurzbefehl-Anleitung ---------- */
const scPrompt = () => typeof SHORTCUT_PROMPT !== "undefined" ? SHORTCUT_PROMPT : "";
async function copyPrompt() { try { await navigator.clipboard.writeText(scPrompt()); toast("Prompt kopiert ✅"); } catch (e) { toast("Bitte im Feld markieren und kopieren."); } }
function scHelp() {
  openDlg(`<div class="eyebrow">Einmal einrichten</div><h3>Dein <em>Journal</em>-Kurzbefehl</h3>
    <p class="mut">Der Kurzbefehl nimmt dein Diktat auf, lässt es von der Apple-KI auf dem iPhone zusammenfassen und legt alles in die Zwischenablage. Zurück in der App tippst du auf „Übernehmen“.</p>
    <ol class="steps-ol">
      <li>App <b>Kurzbefehle</b> öffnen → <b>+</b> → Name: <b>${esc(SC_NAME)}</b> (genau so).</li>
      <li>Aktion <b>„Text diktieren“</b> hinzufügen. Sprache: Deutsch · Beenden: „Nach Pause“ oder „Bei Tippen“.</li>
      <li>Aktion <b>„Modell verwenden“</b> (Apple Intelligence) → Modell <b>„Auf dem Gerät“</b>. Prompt unten einfügen und am Ende die Variable <b>„Diktierter Text“</b> einsetzen.</li>
      <li>Aktion <b>„Text“</b>: Variable <b>„Antwort“</b>, neue Zeile, <b>DIKTAT:</b>, neue Zeile, Variable <b>„Diktierter Text“</b>.</li>
      <li>Aktion <b>„In Zwischenablage kopieren“</b> (Eingabe: Text).</li>
      <li>Optional: <b>„Mitteilung anzeigen“</b> → „Fertig – zurück zur Coaching-Reise“.</li>
    </ol>
    <label>Prompt für „Modell verwenden“</label><textarea readonly style="min-height:200px;font-size:13px">${esc(scPrompt())}</textarea>
    <div class="row"><button type="button" class="btn sec sm" data-act="sc-copy">Prompt kopieren</button><button type="button" class="btn sm" data-act="jo-dictate">Kurzbefehl testen</button></div>
    <p class="mut">Tipp: Unter Einstellungen → Action-Taste → Kurzbefehl kannst du das Journal auch direkt per Taste starten. Bei sehr langen Diktaten im Kurzbefehl auf „Private Cloud Compute“ umstellen.</p>
    ${closeBar()}`, async () => {});
}
/* ---------- Vision Board ---------- */
function visionTiles(items, max) {
  return items.slice(0, max).map(it => it.photo ? `<div class="vt img"><img src="${it.photo}" alt=""></div>`
    : `<div class="vt txt ${(it.text || "").length > 38 ? "w2" : ""}">${it.icon ? `<span class="vt-ic">${esc(it.icon)}</span>` : ""}<span>${esc(it.text)}</span></div>`).join("");
}
function visionCard() {
  const V = VISION || {}, items = V.items || [];
  if (!items.length) return `<div class="card vision" style="margin-top:12px"><span class="lbl">Dein Vision Board</span><h3 style="margin:6px 0">Wohin soll deine <em>Reise</em> gehen?</h3>
    <p class="mut">Sammle Bilder und Sätze, die dein Ziel lebendig machen – deine Praxis, dein Retreat, dein Buch.</p><button class="btn sm" data-act="vision">Vision Board gestalten</button></div>`;
  return `<div class="card vision" data-act="vision" style="margin-top:12px;cursor:pointer"><div class="row" style="margin:0 0 12px"><div style="flex:1;min-width:0"><span class="lbl">Dein Vision Board${V.year ? " · " + esc(V.year) : ""}</span>
    <h3 style="margin:2px 0 0">${esc(V.title || "Meine Vision")}</h3></div><span class="chev">›</span></div><div class="vgrid">${visionTiles(items, 9)}</div></div>`;
}
function visionDlg() {
  const V = Object.assign({title: "", year: "", items: []}, VISION || {});
  openDlg(`<div class="eyebrow">Vision Board</div><h3>Deine <em>Vision</em></h3>
    <p class="mut">Bilder und Sätze, die dich an dein Warum erinnern. Formuliere so, als wäre es schon wahr.</p>
    <div class="vhead"><div><label>Titel</label><input name="title" value="${esc(V.title)}" placeholder="z. B. Mein Leben als Coachin"></div><div><label>Bis</label><input name="year" inputmode="numeric" maxlength="4" value="${esc(V.year)}" placeholder="2028"></div></div>
    <label>Deine Bausteine</label>
    <div class="vedit">${V.items.map(it => `<label class="ve">${it.photo ? `<img src="${it.photo}" alt="">` : `<span class="ve-t">${esc(it.icon || "")} ${esc(it.text)}</span>`}<span class="ve-x"><input type="checkbox" name="rm" value="${it.id}"> entfernen</span></label>`).join("") || `<p class="mut">Noch leer – leg los!</p>`}</div>
    <label>Satz hinzufügen</label><div class="vadd"><input name="newIcon" placeholder="🌿" maxlength="4"><input name="newText" placeholder="z. B. Ich begleite Menschen in meiner eigenen Praxis"></div>
    <label>Bilder hinzufügen</label><label class="btn tint photo-btn"><span data-itxt>📷 Bilder auswählen</span><input type="file" name="newImgs" accept="image/*" multiple class="vh"></label>
    ${btns(false)}`,
  async fd => {
    V.title = (fd.get("title") || "").trim(); V.year = (fd.get("year") || "").trim();
    const rm = new Set(fd.getAll("rm")); V.items = V.items.filter(it => !rm.has(it.id));
    const t = (fd.get("newText") || "").trim(); if (t) V.items.push({id: uid(), text: t, icon: (fd.get("newIcon") || "").trim()});
    for (const f of fd.getAll("newImgs")) if (f && f.size) { try { V.items.push({id: uid(), photo: await resizeImage(f, 800)}); } catch (e) {} }
    await setMeta("vision", V); await loadAll(); toast("🖼️ Vision Board gespeichert");
  });
}
document.addEventListener("change", e => { const i = e.target; if (i.name !== "newImgs" || !i.files) return; const s = i.parentElement.querySelector("[data-itxt]"); if (s) s.textContent = i.files.length ? `📷 ${i.files.length} ${plural(i.files.length, "Bild", "Bilder")} ausgewählt` : "📷 Bilder auswählen"; });
/* ---------- Demo: Journal & Vision ---------- */
async function seedDemoJournal() {
  if (await getMeta("demoJournalSeeded", false)) return;
  const t = today(), w = weekStart(t);
  const E = [
    {date: addDays(t, -1), mood: "🥹", summary: "Heute hatte ich ein Klarheitsgespräch, das mich sehr berührt hat. Meine Klientin hat zum ersten Mal ausgesprochen, was sie wirklich will.", points: ["Zuhören wirkt mehr als jede Frage", "Pausen aushalten lohnt sich", "Ich darf meinem Gespür vertrauen"], takeaway: "Wenn ich langsamer werde, passiert das Wichtigste.", text: "Also heute war wirklich besonders …"},
    {date: addDays(t, -3), mood: "💪", prompt: "Worauf bist du heute stolz?", summary: "Ich habe meinen ersten Post über traumasensibles Coaching veröffentlicht. Die Resonanz war viel größer als gedacht.", points: ["Sichtbar sein ist weniger schlimm als befürchtet", "Drei neue Kontaktanfragen"], takeaway: "Meine Themen interessieren Menschen."},
    {date: addDays(t, -6), mood: "😌", text: "Ruhiger Tag. Morgens Statistik gelernt, nachmittags mit den Kindern im Park. Ich merke, wie gut mir diese Mischung tut."},
    {date: addDays(t, -10), mood: "😅", summary: "Die Klausur in Modul 2 rückt näher und ich bin nervös. Gleichzeitig habe ich einen guten Lernplan.", points: ["Jeden Tag 45 Minuten", "Altklausuren durchgehen"], takeaway: "Schritt für Schritt."},
    {date: addDays(t, -15), mood: "🤩", prompt: "Wovon träumst du gerade?", summary: "Ich habe eine Idee für ein Retreat am See: drei Tage, kleine Gruppe, Natur und Neuorientierung.", points: ["Max. 8 Teilnehmerinnen", "Location am Ammersee prüfen"], takeaway: "Ich will Räume schaffen, in denen Menschen durchatmen."}
  ];
  for (const e of E) await put("journal", normalizeJo(Object.assign({id: uid()}, e)));
  const R = [
    {week: addDays(w, -7), good: "Zwei schöne Coachings und eine gute Lernwoche.", letgo: "Den Perfektionismus bei meiner Website.", grateful: "Für Egid, der mir den Rücken freihält.", focus: "Klausurvorbereitung mit Ruhe und Pausen.", mood: "😌"},
    {week: addDays(w, -14), good: "Erster Post mit über 1.000 Impressionen!", letgo: "Die Sorge, was andere denken.", grateful: "Für die Nachrichten meiner Klientinnen.", focus: "Retreat-Idee konkretisieren.", mood: "🤩"},
    {week: addDays(w, -21), good: "Neue Kooperation angestoßen.", letgo: "Zu viele Termine an einem Tag.", grateful: "Für einen freien Sonntag mit den Kindern.", focus: "Einen festen freien Tag einplanen.", mood: "🙂"}
  ];
  for (const r of R) await put("journal", normalizeJo(Object.assign({id: uid(), type: "sunday", date: addDays(r.week, 6)}, r)));
  await setMeta("vision", {title: "Mein Leben als Coachin", year: "2028", items: [
    {id: uid(), icon: "🏡", text: "Meine eigene Praxis – hell, ruhig, mit Blick ins Grüne"}, {id: uid(), icon: "🌄", text: "Zweimal im Jahr ein Retreat am See"},
    {id: uid(), icon: "🎓", text: "Bachelor Psychologie"}, {id: uid(), icon: "📕", text: "Mein erstes Buch im Regal"},
    {id: uid(), icon: "👨‍👩‍👧‍👦", text: "Freitags gehört die Zeit uns"}, {id: uid(), icon: "🤝", text: "Klientinnen kommen über Empfehlungen zu mir"}]});
  await setMeta("demoJournalSeeded", true);
}

/* ---------- Erinnerungen ---------- */
async function renderReminders() {
  const box = $("reminders"); const items = [];
  const dismissed = await getMeta("remindDismissed", "");
  const lb = await getMeta("lastBackup", null);
  if (!DEMO && ((lb && Date.now() - lb > 30 * 864e5) || (!lb && (MS.some(m => m.status === "erreicht") || ST.length))))
    items.push(["💾 Zeit für ein Backup – das letzte ist länger als 30 Tage her (oder es gibt noch keins).", "export", "Backup erstellen"]);
  if (new Date().getDay() === 0 && !JO.some(j => j.type === "sunday" && j.week === weekStart(today())))
    items.push(["🕯️ Heute ist Sonntag – Zeit für dein Wochenritual.", "ritual", "Starten"]);
  if (dismissed !== today()) {
    const lastSt = ST.map(s => s.date).sort().pop(), inst = await getMeta("installed", today());
    if (lastSt ? daysSince(lastSt) >= 14 : daysSince(inst) >= 7) items.push([`📈 ${lastSt ? `Seit ${daysSince(lastSt)} Tagen` : "Noch"} keine Zahlen eingetragen.`, "edit-st", "Jetzt eintragen"]);
    const dow = new Date().getDay();
    const openW = CH.filter(c => c.type === "weekly" && !isDoneNow(c));
    if ((dow >= 4 || dow === 0) && openW.length) items.push([`🔥 Diese Woche noch offen: ${openW.map(c => esc(c.title)).join(", ")}`, "tab", "Zu den Challenges", "ch"]);
    const openM = CH.filter(c => c.type === "monthly" && !isDoneNow(c));
    if (new Date().getDate() >= 20 && openM.length) items.push([`🗓️ Diesen Monat noch offen: ${openM.map(c => esc(c.title)).join(", ")}`, "tab", "Zu den Challenges", "ch"]);
    MS.filter(m => m.status !== "erreicht" && m.targetDate && daysSince(m.targetDate) <= 0 && daysSince(m.targetDate) >= -7)
      .forEach(m => items.push([`⏳ „${esc(m.title)}“ ist ${daysSince(m.targetDate) === 0 ? "heute" : `in ${-daysSince(m.targetDate)} Tagen`} fällig.`, "edit-ms", "Ansehen", "", m.id]));
  }
  if (!items.length) { box.innerHTML = ""; return; }
  const shown = remOpen ? items : items.slice(0, 1), more = items.length - 1;
  box.innerHTML = `<div class="rem">${shown.map(i => `<div class="banner"><span>${i[0]}</span><button class="btn sm" data-act="${i[1]}" data-t="${i[3] || ""}" data-id="${i[4] || ""}">${i[2]}</button></div>`).join("")}
    <div class="rem-foot">${more > 0 ? `<button class="btn link" data-act="rem-toggle">${remOpen ? "Weniger anzeigen" : `+${more} ${plural(more, "weiterer Hinweis", "weitere Hinweise")}`}</button>` : "<span></span>"}
    ${dismissed !== today() ? `<button class="btn link" data-act="dismiss">Heute ausblenden</button>` : ""}</div></div>`;
}

/* ---------- Render: Kopf, Meilensteine, Challenges, Stats, Einstellungen ---------- */
function renderHeader() {
  $("greet").innerHTML = PROFILE.name ? `${esc(PROFILE.name)}s <em>Coaching</em>-Reise` : "Meine <em>Coaching</em>-Reise";
  const done = MS.filter(m => m.status === "erreicht").length; let sub = `${done} von ${MS.length} Meilensteinen erreicht`;
  if (PROFILE.start) { const d = daysSince(PROFILE.start); if (d >= 0) sub += ` · seit ${fmtN(d)} ${plural(d, "Tag", "Tagen")} selbständig`; }
  $("navTitle").textContent = PROFILE.name ? `${PROFILE.name}s Coaching-Reise` : "Meine Coaching-Reise";
  $("sub").textContent = sub; $("totalBar").style.width = MS.length ? (done / MS.length * 100) + "%" : "0";
}
function msCard(m) {
  const done = m.status === "erreicht", book = m.category === BOOK_CAT;
  return `<div class="card ms ${done ? "done" : "plan"}" data-act="edit-ms" data-id="${m.id}"><div class="ic">${esc(m.icon || "🏁")}</div>
    <div style="flex:1;min-width:0"><h3>${esc(m.title)}</h3>${m.note ? `<div class="mut" style="margin:-2px 0 6px">${esc(m.note)}</div>` : ""}<span class="badge ${done ? "ok" : "plan"}">${done ? (book ? "✓ gelesen" : "✓ erreicht") : (book ? "Leseliste" : "geplant")}</span>${(t => t ? `<span class="badge w" title="${t[1]} · ${msPoints(m)} Punkte">${t[2]} ${t[1]}</span>` : "")(tierOf(msPoints(m)))}${m.category ? `<span class="badge">${esc(m.category)}</span>` : ""}${m.mood ? `<span class="badge">${m.mood}</span>` : ""}
      <div class="mut" style="margin-top:4px">${done ? fmtD(m.date) : (m.targetDate ? "Ziel: " + fmtD(m.targetDate) : "")}</div></div>
    ${done ? "" : `<button class="btn sm" data-act="achieve" data-id="${m.id}">${book ? "Gelesen!" : "Geschafft!"}</button>`}</div>`;
}
function journalCard(m) {
  return `<div class="card" data-act="edit-ms" data-id="${m.id}" style="cursor:pointer"><div class="row" style="margin:0"><span style="font-size:26px">${esc(m.icon)}</span>
    <div style="flex:1"><h3 style="margin:0;font-size:22px">${esc(m.title)}</h3><div class="mut">${fmtD(m.date)}${m.mood ? " · " + m.mood + " " + (MOODS.find(x => x[0] === m.mood) || ["", ""])[1] : ""}</div></div></div>
    ${m.reflection ? `<blockquote>${esc(m.reflection)}</blockquote>` : `<p class="mut">Noch keine Reflexion – tippe, um eine zu ergänzen.</p>`}
    ${m.photo ? `<img class="thumb" src="${m.photo}" alt="">` : ""}</div>`;
}
function renderMS() {
  $("msFilter").innerHTML = [["all","Alle"],["erreicht","Erreicht"],["geplant","Geplant"],["timeline","Zeitstrahl"],["journal","Tagebuch"]]
    .map(([k, l]) => `<button data-act="msf" data-f="${k}" class="${msFilter === k ? "active" : ""}">${l}</button>`).join("");
  $("catFilter").innerHTML = [["", "Alle Bereiche"], ...CATEGORIES.filter(c => MS.some(m => m.category === c)).map(c => [c, c])]
    .map(([k, l]) => `<button data-act="cat" data-c="${esc(k)}" class="${catFilter === k ? "active" : ""}">${esc(l)}</button>`).join("");
  const sk = m => m.status === "erreicht" ? (m.date || "0") : (m.targetDate || "9999");
  let list = MS.filter(m => !catFilter || m.category === catFilter);
  if (msFilter === "journal") {
    list = list.filter(m => m.status === "erreicht").sort((a, b) => (b.date || "").localeCompare(a.date || ""));
    $("msList").innerHTML = list.length ? `<div class="journal">${list.map(journalCard).join("")}</div>` : `<div class="empty">Dein Tagebuch füllt sich, sobald du Meilensteine erreichst.</div>`; return;
  }
  if (msFilter === "timeline") {
    list.sort((a, b) => (a.status === "erreicht" ? 0 : 1) - (b.status === "erreicht" ? 0 : 1) || sk(a).localeCompare(sk(b)) || a.order - b.order);
    $("msList").innerHTML = list.length ? `<div class="tl">${list.map(msCard).join("")}</div>` : `<div class="empty">Noch keine Meilensteine</div>`; return;
  }
  if (msFilter !== "all") list = list.filter(m => m.status === msFilter);
  list.sort((a, b) => msFilter === "erreicht" ? sk(b).localeCompare(sk(a)) : (a.status === "erreicht" ? 1 : 0) - (b.status === "erreicht" ? 1 : 0) || sk(a).localeCompare(sk(b)) || a.order - b.order);
  $("msList").innerHTML = list.length ? `<div class="grid">${list.map(msCard).join("")}</div>` : `<div class="empty">Hier ist noch nichts – leg los!</div>`;
}
function chCard(c) {
  const per = isPeriodic(c), cc = curCount(c), done = cc >= c.target, p = Math.min(100, c.target ? cc / c.target * 100 : 0);
  const bars = lastPeriods(c, 8), maxB = Math.max(c.target, ...bars.map(b => b.cnt), 1), st = chStreak(c);
  const barsHtml = `<div class="mini">${bars.map((b, i) => `<i class="${(per ? b.cnt >= c.target : b.cnt > 0) ? "ok" : ""} ${i === bars.length - 1 ? "cur" : ""}" style="height:${Math.max(6, b.cnt / maxB * 100)}%" title="${fmtPeriod(per ? c.type : "weekly", b.key)}: ${b.cnt}"></i>`).join("")}</div>
    <div class="mut" style="display:flex;justify-content:space-between;font-size:11px"><span>vor ${bars.length - 1} ${c.type === "monthly" ? "Monaten" : "Wochen"}</span><span>${c.type === "monthly" ? "dieser Monat" : "diese Woche"}</span></div>`;
  return `<div class="card"><div class="row" style="margin:0;align-items:flex-start"><div style="flex:1"><span class="badge">${TYPE_LABEL[c.type]}</span>${!per && c.deadline ? `<span class="badge">bis ${fmtD(c.deadline)}</span>` : ""}
      <h3 style="margin:6px 0 0;font-size:22px">${done ? "🏆 " : ""}${esc(c.title)}</h3></div><button class="btn sec sm" data-act="edit-ch" data-id="${c.id}">✏️</button></div>
    <div class="prog ${done ? "done" : ""}"><div style="width:${p}%"></div></div>
    <div class="row" style="margin:0"><span style="flex:1"><b class="num" style="font-size:26px;font-weight:400">${fmtN(cc)}</b> / ${fmtN(c.target)} ${esc(c.unit || "")} ${per ? `<span class="mut">${c.type === "weekly" ? "diese Woche" : "diesen Monat"}</span>` : ""}</span>
      <button class="btn sec sm" data-act="bump" data-id="${c.id}" data-n="-1">−</button><button class="btn sm" data-act="bump" data-id="${c.id}" data-n="1">+1</button></div>
    ${per ? `<div class="mut" style="margin-top:8px">${st ? `🔥 ${st} ${c.type === "weekly" ? plural(st, "Woche", "Wochen") : plural(st, "Monat", "Monate")} in Folge geschafft` : "Schaffe das Ziel, um eine Serie zu starten."}</div>` : ""}
    ${barsHtml}</div>`;
}
function renderCH() {
  $("chFilter").innerHTML = [["all","Alle"],["weekly","Wöchentlich"],["monthly","Monatlich"],["goal","Ziele"]]
    .map(([k, l]) => `<button data-act="chf" data-f="${k}" class="${chFilter === k ? "active" : ""}">${l}</button>`).join("");
  const order = {weekly:0, monthly:1, goal:2};
  const list = CH.filter(c => chFilter === "all" || c.type === chFilter).sort((a, b) => order[a.type] - order[b.type] || a.order - b.order);
  $("chList").innerHTML = list.length ? list.map(chCard).join("") : `<div class="empty">Noch keine Challenges</div>`;
}
function renderST() {
  const s = [...ST].sort((a, b) => a.date.localeCompare(b.date));
  $("kpis").innerHTML = METRICS.map(m => {
    const v = s.filter(r => r[m.k] != null), cur = v[v.length-1], pv = v[v.length-2];
    let d = `<div class="delta flat">${cur ? "Stand " + fmtShort(cur.date) : "noch kein Wert"}</div>`;
    if (cur && pv) { const x = cur[m.k] - pv[m.k]; d = `<div class="delta ${x > 0 ? "up" : x < 0 ? "down" : "flat"}">${x > 0 ? "▲" : x < 0 ? "▼" : "="} <span class="num">${fmtM(m, Math.abs(x))}</span> seit ${fmtShort(pv.date)}</div>`; }
    return `<button type="button" class="card kpi ${m.wide ? "span2" : ""}" data-act="metric" data-k="${m.k}"><span class="kpi-g">${m.g}</span><span class="kpi-l">${m.s}</span><b class="num">${fmtM(m, cur ? cur[m.k] : null)}</b>${d}</button>`;
  }).join("");
  const sel = $("metricSel"), cur = sel.value || "followers";
  sel.innerHTML = METRICS.map(m => `<option value="${m.k}" ${m.k === cur ? "selected" : ""}>${m.l}</option>`).join("");
  drawChart(s, sel.value);
  $("stTable").innerHTML = s.length ? [...s].reverse().map(r => `<button type="button" class="entry" data-act="edit-st" data-id="${r.id}"><span class="entry-d">${fmtD(r.date)}</span>
      <span class="entry-v">${METRICS.filter(m => r[m.k] != null).map(m => `<span><small>${m.s}</small> <b class="num">${fmtM(m, r[m.k])}</b></span>`).join("") || `<span class="mut">keine Werte</span>`}</span><span class="chev">›</span></button>`).join("")
    : `<div class="empty">Noch keine Werte. Tipp: einmal pro Woche die Zahlen aus LinkedIn eintragen.</div>`;
}
function drawChart(s, k) {
  const M = METRICS.find(x => x.k === k) || METRICS[0], box = $("chart");
  const pts = s.filter(r => r[k] != null).map(r => ({d: parse(r.date).getTime(), v: r[k], label: r.date}));
  if (pts.length < 2) { box.innerHTML = `<div class="empty">Mindestens 2 Einträge nötig für einen Verlauf</div>`; return; }
  const W = Math.max(280, Math.round(box.clientWidth || 330)), H = 190, L = 8, R = 8, T = 12, B = 24, minD = pts[0].d, maxD = pts[pts.length-1].d;
  let minV = Math.min(...pts.map(p => p.v)), maxV = Math.max(...pts.map(p => p.v)); if (minV === maxV) { minV -= 1; maxV += 1; }
  const pad = (maxV - minV) * .12; minV = Math.max(0, minV - pad); maxV += pad;
  const x = d => L + (d - minD) / ((maxD - minD) || 1) * (W - L - R), y = v => T + (1 - (v - minV) / (maxV - minV)) * (H - T - B);
  const line = pts.map(p => `${x(p.d).toFixed(1)},${y(p.v).toFixed(1)}`).join(" "), area = `${x(pts[0].d).toFixed(1)},${H-B} ${line} ${x(pts[pts.length-1].d).toFixed(1)},${H-B}`;
  const grid = [0, .5, 1].map(f => { const v = minV + (maxV - minV) * f, yy = y(v).toFixed(1);
    return `<line x1="${L}" x2="${W-R}" y1="${yy}" y2="${yy}" stroke="var(--line)" ${f ? 'stroke-dasharray="3 4"' : ""}/><text x="${W-R}" y="${(+yy - 4).toFixed(1)}" text-anchor="end">${fmtM(M, Math.round(v))}</text>`; }).join("");
  const lp = pts[pts.length-1];
  box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Verlauf ${esc(M.l)}"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--p)" stop-opacity=".30"/><stop offset="1" stop-color="var(--p)" stop-opacity="0"/></linearGradient></defs>
    ${grid}<polygon points="${area}" fill="url(#g)"/><polyline points="${line}" fill="none" stroke="var(--p)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
    ${pts.length <= 40 ? pts.map(p => `<circle cx="${x(p.d).toFixed(1)}" cy="${y(p.v).toFixed(1)}" r="2.5" fill="var(--p)"/>`).join("") : ""}
    <circle cx="${x(lp.d).toFixed(1)}" cy="${y(lp.v).toFixed(1)}" r="5" fill="var(--p)" stroke="var(--card)" stroke-width="2"/>
    <text x="${L}" y="${H-6}">${fmtD(pts[0].label)}</text><text x="${W-R}" y="${H-6}" text-anchor="end">${fmtD(lp.label)}</text></svg>`;
}
async function renderSettings() {
  $("ver").textContent = APP_VERSION + (DEMO ? " · Testmodus" : ""); $("schemaV").textContent = await getMeta("schemaVersion", SCHEMA_VERSION);
  $("scIn").value = SC_NAME;
  $("nameIn").value = PROFILE.name; $("startIn").value = PROFILE.start; syncDate($("startIn"));
  const lb = await getMeta("lastBackup", null);
  $("lastBackup").textContent = lb ? "Letztes Backup: " + new Date(lb).toLocaleString("de-DE") : "Noch kein Backup erstellt.";
  if (navigator.storage && navigator.storage.persisted) {
    const p = await navigator.storage.persisted(); let t = p ? "✅ Speicher ist als dauerhaft markiert." : "⚠️ Speicher noch nicht als dauerhaft markiert.";
    if (navigator.storage.estimate) { const e = await navigator.storage.estimate(); t += ` Belegt: ${(e.usage / 1024 / 1024).toFixed(1)} MB.`; }
    $("storageInfo").textContent = t;
  } else $("storageInfo").textContent = "Speicherstatus nicht abfragbar – regelmäßige Backups empfohlen.";
}
function renderAll() { renderHeader(); renderDash(); renderMS(); renderJO(); renderCH(); renderST(); renderSettings(); renderReminders(); }

/* ---------- Dialoge ---------- */
function openDlg(html, onSave) {
  const f = $("dlgForm"); f.innerHTML = html; const d = $("dlg");
  f.onsubmit = async e => { const b = e.submitter;
    if (b && b.value === "save") { e.preventDefault(); if (await onSave(new FormData(f), "save") !== false) d.close(); }
    else if (b && b.value === "del") { e.preventDefault(); if (confirm("Wirklich löschen?")) { await onSave(null, "del"); d.close(); } }
  };
  if (!d.open) d.showModal(); d.scrollTop = 0;
}
const btns = (canDel, saveLabel = "Speichern", cancelLabel = "Abbrechen") => `<div class="dlg-actions">${canDel ? `<button class="btn dang" value="del">Löschen</button>` : ""}<span style="flex:1"></span><button class="btn sec" value="cancel" formnovalidate>${cancelLabel}</button><button class="btn" value="save">${saveLabel}</button></div>`;
const closeBar = (label = "Schließen") => `<div class="dlg-actions"><span style="flex:1"></span><button class="btn" value="cancel" formnovalidate>${label}</button></div>`;
/* Datum: deutsche Anzeige, darüber liegt unsichtbar das native iOS-Datumsfeld */
const dateField = (name, v, id = "", req = false) => `<div class="datef"><span class="datef-v ${v ? "" : "ph"}">${v ? fmtLong(v) : "Datum wählen"}</span><input type="date" ${name ? `name="${name}"` : ""} ${id ? `id="${id}"` : ""} ${req ? "required" : ""} value="${v || ""}" aria-label="Datum"></div>`;
function syncDate(i) { const sp = i && i.parentElement && i.parentElement.querySelector(".datef-v"); if (sp) { sp.textContent = i.value ? (i.dataset.short ? fmtD(i.value) : fmtLong(i.value)) : (sp.dataset.ph || "Datum wählen"); sp.classList.toggle("ph", !i.value); } }
const moodPicker = cur => `<div class="moods">${MOODS.map(([e, l]) => `<label><input type="radio" name="mood" value="${e}" ${cur === e ? "checked" : ""}><span>${e}<small>${l}</small></span></label>`).join("")}</div>`;
const photoField = m => `<label>Foto (z. B. Zertifikat, erste Rechnung, Moment)</label><div class="photo"><img class="thumb ${m.photo ? "" : "hidden"}" data-prev src="${m.photo || ""}" alt="">
  <label class="btn tint photo-btn"><span data-ptxt>📷 ${m.photo ? "Anderes Foto wählen" : "Foto auswählen"}</span><input type="file" name="photoFile" accept="image/*" class="vh"></label>
  ${m.photo ? `<label class="check"><input type="checkbox" name="photoRemove"> Foto entfernen</label>` : ""}</div>`;
function resizeImage(file, max = 1000) {
  return new Promise((res, rej) => { const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => { const s = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement("canvas");
      c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url); res(c.toDataURL("image/jpeg", .8)); };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error("Bild konnte nicht gelesen werden")); }; img.src = url; });
}
async function applyReflection(m, fd) {
  m.mood = fd.get("mood") || ""; m.reflection = (fd.get("reflection") || "").trim();
  if (fd.get("photoRemove")) m.photo = "";
  const f = fd.get("photoFile"); if (f && f.size) { try { m.photo = await resizeImage(f); } catch (e) { alert(e.message); } }
}
function editMilestone(id) {
  const isNew = !MS.find(x => x.id === id);
  const m = isNew ? normalizeMs({id: uid(), icon: catFilter === BOOK_CAT ? "📖" : "🏁", category: catFilter || ""}) : MS.find(x => x.id === id);
  const book = m.category === BOOK_CAT;
  openDlg(`<h3>${isNew ? (book ? "Neues Buch" : "Neuer Meilenstein") : (book ? "Buch bearbeiten" : "Meilenstein bearbeiten")}</h3>
    <div class="two"><div><label>Icon (Emoji)</label><input name="icon" value="${esc(m.icon)}" maxlength="4"></div>
    <div><label>Bereich</label><select name="category">${["", ...CATEGORIES].map(c => `<option value="${esc(c)}" ${m.category === c ? "selected" : ""}>${c || "–"}</option>`).join("")}${m.category && !CATEGORIES.includes(m.category) ? `<option selected>${esc(m.category)}</option>` : ""}</select></div></div>
    <label>Titel</label><input name="title" required value="${esc(m.title)}">
    <label>Status</label><select name="status"><option value="geplant" ${m.status === "geplant" ? "selected" : ""}>${book ? "auf der Leseliste" : "geplant"}</option><option value="erreicht" ${m.status === "erreicht" ? "selected" : ""}>${book ? "gelesen" : "erreicht"}</option></select>
    <label>Bedeutung</label><select name="xp"><option value="">Standard (${msBase(m)} Punkte${tierOf(msBase(m)) ? " · " + tierOf(msBase(m))[1] : ""})</option>${[[100, "Normal"], [200, "✦ Wichtig"], [350, "✦✦ Großer Erfolg"], [500, "✦✦✦ Durchbruch"]].map(([v, l]) => `<option value="${v}" ${+m.xp === v ? "selected" : ""}>${l} · ${v} Punkte</option>`).join("")}</select>
    <div class="two"><div><label>${book ? "Gelesen am" : "Erreicht am"}</label>${dateField("date", m.date)}</div><div><label>Zieldatum</label>${dateField("targetDate", m.targetDate)}</div></div>
    <label>${book ? "Autor:in / Notiz" : "Notiz"}</label><textarea name="note" style="min-height:50px">${esc(m.note)}</textarea>
    <h3 style="font-size:22px;margin:22px 0 0">Reflexion</h3>
    <label>Wie hat es sich angefühlt?</label>${moodPicker(m.mood)}
    <label>${book ? "Was nimmst du aus dem Buch mit?" : "Was nimmst du mit?"}</label><textarea name="reflection">${esc(m.reflection)}</textarea>
    ${photoField(m)}${btns(!isNew)}`,
  async (fd, act) => {
    if (act === "del") { await del("milestones", m.id); return loadAll(); }
    const was = m.status === "erreicht", before = level(xp()).i;
    Object.assign(m, {icon: fd.get("icon"), title: fd.get("title").trim(), category: fd.get("category"), status: fd.get("status"), date: fd.get("date"), targetDate: fd.get("targetDate"), note: fd.get("note"), xp: fd.get("xp") || ""});
    if (m.status === "erreicht" && !m.date) m.date = today();
    await applyReflection(m, fd);
    await put("milestones", m); if (!was && m.status === "erreicht") { await logActivity(); confetti(); }
    const unl = !was && m.status === "erreicht" && await unlockRewards(m);
    await loadAll(); levelCheck(before, unl);
  });
}
async function achieve(id) {
  const m = MS.find(x => x.id === id), before = level(xp()).i, book = m.category === BOOK_CAT;
  m.status = "erreicht"; m.date = m.date || today(); await put("milestones", m); await logActivity();
  const unl = await unlockRewards(m); await loadAll(); confetti();
  const tr = tierOf(msPoints(m));
  openDlg(`<div class="eyebrow">${book ? "Gelesen" : "Geschafft"} · +${msPoints(m)} Punkte</div><h3>${esc(m.icon)} ${esc(m.title)}</h3>${tr ? `<p class="tier-note">${tr[2]} ${tr[1]} – das ist ein besonderer Schritt!</p>` : ""}
    <p class="mut">Nimm dir einen Moment. Du kannst das auch überspringen und später im Tagebuch ergänzen.</p>
    <label>Wann?</label>${dateField("date", m.date)}
    <label>Wie fühlt es sich an?</label>${moodPicker("")}
    <label>${book ? "Was nimmst du aus dem Buch mit?" : "Was nimmst du aus diesem Schritt mit?"}</label><textarea name="reflection" placeholder="${book ? "Ein Gedanke, ein Satz, eine Idee für deine Coachings …" : "Was war schwer? Was hat dich getragen? Worauf bist du stolz?"}"></textarea>
    ${photoField(m)}${btns(false, "Festhalten", "Überspringen")}`,
  async fd => { m.date = fd.get("date") || m.date; await applyReflection(m, fd); await put("milestones", m); await loadAll(); if (m.reflection) toast(`🪞 Reflexion festgehalten (+${XP.refl} Punkte)`); });
  $("dlg").addEventListener("close", () => levelCheck(before, unl), {once: true});
}
function editChallenge(id) {
  const isNew = !CH.find(x => x.id === id);
  const c = isNew ? normalizeCh({id: uid(), type: "weekly", target: 1}) : CH.find(x => x.id === id);
  openDlg(`<h3>${isNew ? "Neue Challenge" : "Challenge bearbeiten"}</h3>
    <label>Titel</label><input name="title" required value="${esc(c.title)}" placeholder="z. B. LinkedIn-Posts pro Woche">
    <label>Art</label><select name="type">${Object.entries(TYPE_LABEL).map(([k, l]) => `<option value="${k}" ${c.type === k ? "selected" : ""}>${l}${k === "goal" ? " (einmalig)" : k === "weekly" ? " (jede Woche neu)" : " (jeden Monat neu)"}</option>`).join("")}</select>
    <div class="two"><div><label>Ziel (bei Routinen: pro Woche/Monat)</label><input type="number" name="target" min="1" required value="${c.target}"></div><div><label>Einheit</label><input name="unit" value="${esc(c.unit)}" placeholder="Posts"></div></div>
    <div class="two"><div><label>Aktueller Stand (nur Ziele)</label><input type="number" name="current" min="0" value="${c.current}"></div><div><label>Deadline (nur Ziele)</label>${dateField("deadline", c.deadline)}</div></div>
    ${btns(!isNew)}`,
  async (fd, act) => {
    if (act === "del") { await del("challenges", c.id); return loadAll(); }
    const newCur = +fd.get("current") || 0;
    if (fd.get("type") === "goal" && newCur !== c.current) c.history.push({d: today(), n: newCur - c.current});
    Object.assign(c, {title: fd.get("title").trim(), type: fd.get("type"), target: +fd.get("target"), current: newCur, unit: fd.get("unit"), deadline: fd.get("deadline")});
    await put("challenges", c); await loadAll();
  });
}
async function bump(id, n) {
  const c = CH.find(x => x.id === id), before = level(xp()).i, was = curCount(c);
  if (n < 0 && was <= 0) return;
  if (!isPeriodic(c)) c.current = Math.max(0, c.current + n);
  c.history.push({d: today(), n});
  await put("challenges", c); if (n > 0) await logActivity(); await loadAll();
  const now = curCount(c);
  if (was < c.target && now >= c.target) {
    confetti();
    if (isPeriodic(c)) { const s = chStreak(c); toast(s > 1 ? `🔥 ${s} ${c.type === "weekly" ? "Wochen" : "Monate"} in Folge – stark!` : `✅ ${c.type === "weekly" ? "Wochenziel" : "Monatsziel"} geschafft!`); }
    else toast(`🏆 Challenge geschafft! +${XP.goal} Punkte`);
  }
  levelCheck(before);
}
function editStat(id) {
  const s0 = [...ST].sort((a, b) => b.date.localeCompare(a.date))[0] || {}, isNew = !ST.find(x => x.id === id), r = isNew ? {id: uid(), date: today()} : ST.find(x => x.id === id);
  const last = k => { const v = [...ST].filter(x => x[k] != null).sort((a, b) => b.date.localeCompare(a.date))[0]; return v ? v[k] : ""; };
  openDlg(`<h3>${isNew ? "Werte erfassen" : "Werte bearbeiten"}</h3><p class="mut">LinkedIn-Zahlen findest du in der LinkedIn-App unter deinem Profil → Analysen. Coachings, Stunden und Rechnungen bitte als Gesamtstand eintragen. Leere Felder werden ignoriert; grau ist der letzte Wert.</p>
    <label>Datum</label>${dateField("date", r.date, "", true)}
    ${[...new Set(METRICS.map(m => m.g))].map(g => `<h3 style="font-size:20px;margin:20px 0 0">${g}</h3><div class="two">${METRICS.filter(m => m.g === g).map(m => `<div><label>${m.l}</label><input type="number" step="any" inputmode="decimal" name="${m.k}" value="${r[m.k] ?? ""}" placeholder="${last(m.k)}"></div>`).join("")}</div>`).join("")}${btns(!isNew)}`,
  async (fd, act) => {
    if (act === "del") { await del("stats", r.id); return loadAll(); }
    const before = level(xp()).i; r.date = fd.get("date"); METRICS.forEach(m => r[m.k] = num(fd.get(m.k))); await put("stats", r); await loadAll(); levelCheck(before);
  });
}

/* ---------- Jahresrückblick ---------- */
function yearData(y) {
  const inY = d => d && d.startsWith(String(y));
  const ms = MS.filter(m => m.status === "erreicht" && inY(m.date)).sort((a, b) => a.date.localeCompare(b.date));
  let steps = 0; CH.forEach(c => c.history.forEach(h => { if (inY(h.d) && h.n > 0) steps += h.n; }));
  const days = new Set(activityDates().filter(inY)).size;
  const st = ST.filter(s => inY(s.date)).sort((a, b) => a.date.localeCompare(b.date));
  const delta = k => { const v = st.filter(s => s[k] != null); return v.length >= 2 ? v[v.length-1][k] - v[0][k] : null; };
  const lastV = k => { const v = st.filter(s => s[k] != null); return v.length ? v[v.length-1][k] : null; };
  return {y, ms, steps, days, refl: ms.filter(m => m.reflection).length, folDelta: delta("followers"), coachings: lastV("coachings"), books: ms.filter(m => m.category === BOOK_CAT).length};
}
function openYear(y) {
  const years = new Set([new Date().getFullYear()]);
  [...MS.map(m => m.date), ...ST.map(s => s.date), PROFILE.start].filter(Boolean).forEach(d => years.add(+d.slice(0, 4)));
  if (!y) y = new Date().getMonth() === 0 && years.has(new Date().getFullYear() - 1) ? new Date().getFullYear() - 1 : new Date().getFullYear();
  const D = yearData(y);
  openDlg(`<div class="eyebrow">Jahresrückblick</div><div class="row" style="margin:0"><h3 style="margin:0;flex:1">Dein Jahr <em>${y}</em></h3>
    <select id="yearSel" style="width:auto">${[...years].sort().reverse().map(v => `<option ${v === y ? "selected" : ""}>${v}</option>`).join("")}</select></div>
    <div class="yr"><div><b>${D.ms.length}</b><span class="lbl">Meilensteine</span></div><div><b>${fmtN(D.steps)}</b><span class="lbl">Challenge-Schritte</span></div><div><b>${D.days}</b><span class="lbl">aktive Tage</span></div>
      <div><b>${D.folDelta == null ? "–" : (D.folDelta >= 0 ? "+" : "") + fmtN(D.folDelta)}</b><span class="lbl">Follower</span></div><div><b>${fmtN(D.coachings)}</b><span class="lbl">Coachings gesamt</span></div><div><b>${D.books}</b><span class="lbl">Bücher gelesen</span></div></div>
    <div class="yrlist">${D.ms.length ? D.ms.map(m => `<div><span>${esc(m.icon)}</span><span>${esc(m.title)}</span><span>${parse(m.date).toLocaleDateString("de-DE", {day: "2-digit", month: "short"})}</span></div>`).join("") : `<p class="mut">In diesem Jahr noch keine erreichten Meilensteine.</p>`}</div>
    <div class="dlg-actions"><button type="button" class="btn sec" data-act="year-share" data-y="${y}">Als Bild teilen</button><span style="flex:1"></span><button class="btn" value="cancel" formnovalidate>Schließen</button></div>`, async () => {});
  $("yearSel").onchange = e => openYear(+e.target.value);
}
async function shareYear(y) {
  const D = yearData(y), W = 1080, H = 1350, c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d");
  try { await document.fonts.load('400 80px "Cormorant Garamond"'); } catch (e) {}
  const serif = s => `400 ${s}px "Cormorant Garamond", Georgia, serif`, sans = (s, w = 400) => `${w} ${s}px -apple-system, "Segoe UI", sans-serif`;
  g.fillStyle = "#f9f8f4"; g.fillRect(0, 0, W, H); g.fillStyle = "#2b2823"; g.fillRect(0, 0, W, 70);
  g.fillStyle = "#e9e4dc"; g.font = sans(20); g.textAlign = "center"; g.fillText("M E I N   J A H R   A L S   C O A C H", W / 2, 44);
  g.textAlign = "left"; g.fillStyle = "#be997e"; g.fillRect(90, 160, 50, 2); g.font = sans(20); g.fillText("R Ü C K B L I C K  " + y, 160, 168);
  g.fillStyle = "#2b2823"; g.font = serif(92); g.fillText(PROFILE.name ? `${PROFILE.name}s Jahr` : "Mein Jahr", 90, 280);
  g.fillStyle = "#4d5c49"; g.font = "italic " + serif(92); g.fillText(String(y), 90, 380);
  const stats = [[D.ms.length, "Meilensteine"], [fmtN(D.steps), "Challenge-Schritte"], [D.days, "aktive Tage"]];
  stats.forEach((s, i) => { const x = 90 + i * 310; g.fillStyle = "#2b2823"; g.font = sans(96, 300); g.fillText(String(s[0]), x, 560); g.fillStyle = "#7a746c"; g.font = sans(20); g.fillText(s[1].toUpperCase(), x, 600); });
  g.strokeStyle = "#e6e1d8"; g.lineWidth = 2; g.beginPath(); g.moveTo(90, 650); g.lineTo(W - 90, 650); g.stroke();
  let yy = 720; D.ms.slice(-8).forEach(m => { g.font = sans(34); g.fillStyle = "#2b2823"; g.fillText(m.icon, 90, yy); g.font = serif(40); g.fillText(m.title.length > 38 ? m.title.slice(0, 37) + "…" : m.title, 150, yy);
    g.font = sans(20); g.fillStyle = "#7a746c"; g.textAlign = "right"; g.fillText(parse(m.date).toLocaleDateString("de-DE", {day: "2-digit", month: "short"}), W - 90, yy); g.textAlign = "left"; yy += 66; });
  if (!D.ms.length) { g.font = "italic " + serif(44); g.fillStyle = "#7a746c"; g.fillText("Der Weg beginnt mit dem ersten Schritt.", 90, yy); }
  const L = level(xp()); g.fillStyle = "#4d5c49"; g.fillRect(90, H - 150, W - 180, 76); g.fillStyle = "#fff"; g.font = sans(22, 500); g.textAlign = "center";
  g.fillText(`${L.icon}  LEVEL ${L.i + 1} · ${L.name.toUpperCase()}`, W / 2, H - 103);
  const blob = await new Promise(r => c.toBlob(r, "image/png")), file = new File([blob], `jahresrueckblick-${y}.png`, {type: "image/png"});
  try { if (navigator.canShare && navigator.canShare({files: [file]})) await navigator.share({files: [file], title: `Mein Jahr ${y}`});
    else { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
  } catch (e) { if (e.name !== "AbortError") alert("Teilen fehlgeschlagen: " + e.message); }
}

/* ---------- CSV-Import ---------- */
$("csvIn").onchange = async e => {
  const f = e.target.files[0]; if (!f) return; const txt = await f.text(); e.target.value = "";
  const lines = txt.trim().split(/\r?\n/), sep = lines[0].includes(";") ? ";" : ",", head = lines[0].split(sep).map(h => h.trim().replace(/"/g, ""));
  const alias = {datum:"date",follower:"followers",kontakte:"connections",impressionen:"impressions",profilaufrufe:"profileViews",umsatz:"revenue",klienten:"clients",
    coachings:"coachings",rechnungen:"invoices","coaching-stunden":"coachingHours",coachingstunden:"coachingHours",stunden:"coachingHours"};
  const keys = head.map(h => { const l = h.toLowerCase(); return alias[l] || METRICS.find(m => m.k.toLowerCase() === l)?.k || (l === "date" ? "date" : null); });
  if (!keys.includes("date")) { alert("CSV braucht eine Spalte 'date' oder 'Datum'."); return; }
  let n = 0;
  for (const ln of lines.slice(1)) { const c = ln.split(sep).map(v => v.trim().replace(/"/g, "")), r = {id: uid()};
    keys.forEach((k, i) => { if (!k) return; if (k === "date") { const v = c[i] || "", m = v.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/); r.date = m ? `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}` : v; } else r[k] = num((c[i] || "").replace(/\./g, "").replace(",", ".")); });
    if (/^\d{4}-\d{2}-\d{2}$/.test(r.date)) { const ex = ST.find(s => s.date === r.date);
      if (ex) { Object.keys(r).forEach(k => { if (k !== "id" && r[k] != null) ex[k] = r[k]; }); await put("stats", ex); } else await put("stats", r); n++; } }
  await loadAll(); toast(`${n} Zeilen importiert ✅`);
};

/* ---------- Backup ---------- */
async function exportData() {
  const meta = await all("meta");
  const data = {app: "coaching-journey", schemaVersion: SCHEMA_VERSION, appVersion: APP_VERSION, exportedAt: new Date().toISOString(),
    milestones: await all("milestones"), challenges: await all("challenges"), stats: await all("stats"), journal: await all("journal"), meta: meta.filter(m => m.key !== "lastBackup")};
  const name = `coaching-backup-${today()}.json`, blob = new Blob([JSON.stringify(data)], {type: "application/json"}), file = new File([blob], name, {type: "application/json"});
  try { if (navigator.canShare && navigator.canShare({files: [file]})) await navigator.share({files: [file], title: name});
    else { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
    await setMeta("lastBackup", Date.now()); renderSettings(); renderReminders();
  } catch (e) { if (e.name !== "AbortError") alert("Export fehlgeschlagen: " + e.message); }
}
async function importBackupFile(f) {
  let d = JSON.parse(await f.text());
  if (d.app !== "coaching-journey") throw new Error("Keine gültige Backup-Datei.");
  if ((d.schemaVersion || 1) > SCHEMA_VERSION) throw new Error("Backup stammt aus einer neueren App-Version. Bitte App erst aktualisieren.");
  d = migrateBackup(d);
  if (!confirm(`Backup vom ${new Date(d.exportedAt).toLocaleString("de-DE")} wiederherstellen?\nAktuelle Daten werden ersetzt.`)) return false;
  for (const s of ["milestones", "challenges", "stats"]) { await clear(s); for (const o of d[s]) await put(s, o); }
  if (Array.isArray(d.journal)) { await clear("journal"); for (const o of d.journal) await put("journal", o); }
  const keepGift = await getMeta("giftOpened", false), keepOnb = await getMeta("onboarded", false), keepPD = await getMeta("profileDefaultsApplied", false), keepSeen = await getMeta("rewardSeen", -1), keepRw = await getMeta("rewardsUnlocked", false);
  await clear("meta"); for (const m of d.meta || []) await put("meta", m);
  await setMeta("schemaVersion", SCHEMA_VERSION); await setMeta("seeded", true);
  if (keepGift) await setMeta("giftOpened", true); if (keepOnb) await setMeta("onboarded", true); if (keepPD) await setMeta("profileDefaultsApplied", true);
  if ((await getMeta("rewardSeen", -1)) < keepSeen) await setMeta("rewardSeen", keepSeen);
  if (keepRw) await setMeta("rewardsUnlocked", true);
  await syncPresets(); await applyPresetUpdates(); applyTheme(await getMeta("theme", null)); await loadAll(); return true;
}
$("jsonIn").onchange = async e => { const f = e.target.files[0]; if (!f) return; e.target.value = "";
  try { if (await importBackupFile(f)) toast("Wiederhergestellt ✅"); } catch (err) { alert("Import fehlgeschlagen: " + err.message); } };

/* ---------- Geschenk, Vorschau (Testmodus) & Einrichtung ---------- */
const FIRST = "cj-firstrun"; // "tour" = Vorschau läuft, "custom" = Einrichtung, "done" = fertig
const firstRun = () => { try { return localStorage.getItem(FIRST) || ""; } catch (e) { return "done"; } };
const setFirstRun = v => { try { localStorage.setItem(FIRST, v); } catch (e) {} };
function showGift(replay) {
  const g = $("gift"); g.classList.remove("hidden");
  g.innerHTML = `<div class="lbl" style="color:#be997e;margin-bottom:60px">Für ${esc(GIFT.to)}</div>
    <div class="box" id="giftBox"><div class="lid"><div class="bow"></div></div><div class="b"></div></div><div class="hint">Zum Auspacken tippen</div>`;
  $("giftBox").onclick = () => {
    $("giftBox").classList.add("open"); g.querySelector(".hint").remove(); if (navigator.vibrate) navigator.vibrate(60);
    setTimeout(() => confetti(70), 300);
    setTimeout(() => {
      g.innerHTML = `<div class="letter"><div class="eyebrow" style="justify-content:center">Ein Geschenk für dich</div>
        <h2>${esc(GIFT.title)} <em>🎄</em></h2>${GIFT.text.map(p => `<p>${esc(p)}</p>`).join("")}<div class="sig">${esc(GIFT.from)}</div>
        <div class="row" style="justify-content:center;margin-top:24px"><button class="btn" id="giftGo">${replay ? "Schließen" : "Meine Reise beginnen →"}</button></div></div>`;
      $("giftGo").onclick = async () => { g.classList.add("hidden"); if (replay) return; await setMeta("giftOpened", true);
        onboarding(0); };
    }, 1100);
  };
}
function tourWelcome() {
  openDlg(`<div class="eyebrow">Deine Vorschau</div><h3>Schau dich erst mal <em>um</em></h3>
    <p>So kann deine Coaching-Reise nach einiger Zeit aussehen – hier mit Beispieldaten.</p>
    <div class="list">
      <div class="li"><span>🌱 <b>Fortschritt</b> – Tage, Level, Bereiche, Auszeichnungen</span></div>
      <div class="li"><span>🏁 <b>Meilensteine</b> – abhaken, reflektieren, Bücher, Tagebuch</span></div>
      <div class="li"><span>🔥 <b>Challenges</b> – Routinen pro Woche und Monat</span></div>
      <div class="li"><span>🎙️ <b>Journal</b> – diktieren, zusammenfassen lassen, Sonntagsritual</span></div>
      <div class="li"><span>🖼️ <b>Vision Board</b> – Bilder & Sätze für dein Ziel</span></div>
      <div class="li"><span>📈 <b>Stats</b> – LinkedIn, Coachings, Stunden, Rechnungen</span></div>
      <div class="li"><span>❤️ <b>Belohnungen</b> – für jedes neue Level eine Überraschung</span></div></div>
    <p class="mut">Probier ruhig alles aus – nichts davon landet in deinen echten Daten. Wenn du bereit bist, tippe oben auf <b>„Meine Reise starten“</b> – dann wartet noch eine kleine Überraschung, bevor du deine eigene Reise einrichtest.</p>
    ${closeBar("Los geht’s")}`, async () => {});
}
function onboarding(step) {
  const o = $("onb"); o.classList.remove("hidden");
  const dots = `<div class="steps">${[0, 1, 2, 3].map(i => `<i class="${i <= step ? "on" : ""}"></i>`).join("")}</div>`;
  const nav = (nextLabel) => `<div class="row" style="margin-top:26px"><button class="btn link" id="obSkip">Überspringen</button><span style="flex:1"></span><button class="btn" id="obNext">${nextLabel}</button></div>`;
  if (step === 0) {
    o.innerHTML = `<div class="wrap">${dots}<div class="eyebrow">Schritt 1 von 4</div><h2>Jetzt wird es <em>deine</em> Reise</h2>
      <p class="mut">Damit die App dich persönlich begrüßt und deine Tage zählen kann.</p>
      <label>Dein Vorname</label><input id="obName" value="${esc(PROFILE.name || GIFT.to)}">
      <label>Wann hast du dich selbständig gemacht?</label>${dateField("", PROFILE.start || (typeof PROFILE_DEFAULTS !== "undefined" ? PROFILE_DEFAULTS.start : ""), "obStart")}${nav("Weiter →")}</div>`;
    $("obNext").onclick = async () => { await setMeta("name", $("obName").value.trim()); if ($("obStart").value) await setMeta("start", $("obStart").value); await loadAll(); onboarding(1); };
  }
  if (step === 1) {
    const open = MS.filter(m => m.status !== "erreicht");
    o.innerHTML = `<div class="wrap">${dots}<div class="eyebrow">Schritt 2 von 4</div><h2>Was hast du <em>schon</em> geschafft?</h2>
      <p class="mut">Hak ab, was du bereits erreicht oder gelesen hast. Tippe rechts auf <b>📅 Datum</b>, um einzutragen, wann es war – ohne Datum zählt heute. Alles lässt sich später ändern.</p>
      ${CATEGORIES.filter(c => open.some(m => m.category === c)).map(c => `<h3 class="cathead">${c}</h3>${open.filter(m => m.category === c).sort((a, b) => a.order - b.order).map(m => `<div class="chk"><input type="checkbox" data-id="${m.id}"><span>${esc(m.icon)} ${esc(m.title)}</span><div class="datef ob-d"><span class="datef-v ph" data-ph="📅 Datum">📅 Datum</span><input type="date" data-d="${m.id}" data-short="1" aria-label="Datum: ${esc(m.title)}"></div></div>`).join("")}`).join("")}
      ${nav("Übernehmen →")}</div>`;
    /* Abgehakt, aber ohne Datum → Datumsfeld hervorheben */
    const mark = id => { const d = o.querySelector(`input[data-d="${id}"]`), cb = o.querySelector(`input[data-id="${id}"]`); d.closest(".ob-d").classList.toggle("need", cb.checked && !d.value); };
    o.querySelectorAll("input[data-id]").forEach(cb => cb.onchange = () => mark(cb.dataset.id));
    o.querySelectorAll("input[data-d]").forEach(i => i.onchange = () => { if (i.value) o.querySelector(`input[data-id="${i.dataset.d}"]`).checked = true; mark(i.dataset.d); });
    $("obNext").onclick = async () => { let n = 0;
      for (const cb of o.querySelectorAll("input[type=checkbox]:checked")) { const m = MS.find(x => x.id === cb.dataset.id); m.status = "erreicht"; m.date = o.querySelector(`input[data-d="${m.id}"]`).value || today(); await put("milestones", m); n++; }
      await loadAll(); if (n) confetti(30 + n * 3); onboarding(2); };
  }
  if (step === 2) {
    o.innerHTML = `<div class="wrap">${dots}<div class="eyebrow">Schritt 3 von 4</div><h2>Welche <em>Routinen</em> willst du pflegen?</h2>
      <p class="mut">Wähle die Challenges, die zu dir passen. Die anderen werden ausgeblendet – du kannst jederzeit neue anlegen.</p>
      ${["weekly", "monthly", "goal"].map(t => `<h3 class="cathead">${t === "goal" ? "Ziele" : TYPE_LABEL[t]}</h3>${CH.filter(c => c.type === t).sort((a, b) => a.order - b.order).map(c => `<div class="chk"><input type="checkbox" data-c="${c.id}" checked><span>${esc(c.title)}</span><span class="mut">${c.target} ${esc(c.unit)}${t === "weekly" ? " / Woche" : t === "monthly" ? " / Monat" : ""}</span></div>`).join("")}`).join("")}
      ${nav("Übernehmen →")}</div>`;
    $("obNext").onclick = async () => { for (const cb of o.querySelectorAll("input[data-c]")) if (!cb.checked) await del("challenges", cb.dataset.c); await loadAll(); onboarding(3); };
  }
  if (step === 3) {
    o.innerHTML = `<div class="wrap">${dots}<div class="eyebrow">Schritt 4 von 4</div><h2>Hast du ein <em>Backup</em>?</h2>
      <p class="mut">Wenn du die App schon auf einem anderen Gerät genutzt hast, kannst du deine Daten jetzt übernehmen. Sonst starte einfach direkt.</p>
      <input type="file" id="obFile" accept=".json,application/json" class="hidden">
      <div class="row" style="margin-top:26px"><button class="btn sec" id="obImp">Backup importieren</button><span style="flex:1"></span><button class="btn" id="obNext">Ohne Import starten →</button></div></div>`;
    $("obImp").onclick = () => $("obFile").click();
    $("obFile").onchange = async e => { const f = e.target.files[0]; if (!f) return; try { if (await importBackupFile(f)) finishOnb(); } catch (err) { alert("Import fehlgeschlagen: " + err.message); } };
  }
  const nx = $("obNext"); if (step === 3) nx.onclick = finishOnb;
  const sk = $("obSkip"); if (sk) sk.onclick = () => onboarding(step + 1);
  o.scrollTop = 0;
}
async function finishOnb() { await setMeta("onboarded", true); setFirstRun("done"); $("onb").classList.add("hidden"); goTab("fo"); await loadAll(); confetti(40); }

/* ---------- Theme ---------- */
const THEME_KEYS = {p: "cP", p2: "cP2", bg: "cBg", card: "cCard"};
function applyTheme(t) {
  const r = document.documentElement.style; Object.keys(THEME_KEYS).forEach(k => { if (t && t[k]) r.setProperty("--" + k, t[k]); else r.removeProperty("--" + k); });
  const cs = getComputedStyle(document.documentElement); Object.entries(THEME_KEYS).forEach(([k, id]) => $(id).value = cs.getPropertyValue("--" + k).trim());
}
async function saveTheme() { const t = {}; Object.entries(THEME_KEYS).forEach(([k, id]) => t[k] = $(id).value); await setMeta("theme", t); applyTheme(t); }
async function resetTheme() { await setMeta("theme", null); applyTheme(null); }

/* ---------- Testmodus ---------- */
async function seedDemo() {
  if (await getMeta("demoSeeded", false)) return;
  const t = today(); await setMeta("name", PROFILE_DEFAULTS.name || "Maria"); await setMeta("start", PROFILE_DEFAULTS.start || addDays(t, -430));
  await setMeta("giftOpened", true); await setMeta("onboarded", true);
  const ms = await all("milestones"); const pick = ["ms-anmeldung","ms-steuernummer","ms-geschaeftskonto","ms-ausbildung","ms-preise","ms-erstes-coaching","ms-linkedin-profil","ms-fotos","ms-website","ms-erster-post","ms-erstgespraech","ms-erstes-bezahltes","ms-erste-rechnung","ms-erste-zahlung","ms-erste-fortbildung","ms-erster-blog","ms-testimonial","ms-100-follower","ms-10-coachings","ms-steuererklaerung","ms-immatrikulation","ms-modul-m1","ms-modul-m2","ms-modul-m3","bk-trauma-in-dir","bk-kind-in-dir","bk-schlippe-schweitzer","bk-gfk"];
  const refl = ["Ich war so aufgeregt – und dann war es einfach ein gutes Gespräch.", "Endlich fühlt es sich offiziell an.", "Mut gehört dazu. Ich bin stolz auf mich."];
  pick.forEach((id, i) => { const m = ms.find(x => x.id === id); if (!m) return; m.status = "erreicht"; m.date = addDays(t, -420 + i * 15);
    if (i % 4 === 0) { m.reflection = refl[i % 3]; m.mood = MOODS[i % MOODS.length][0]; } put("milestones", m); });
  const nx = ms.find(x => x.id === "ms-500-follower"); if (nx) { nx.targetDate = addDays(t, 5); put("milestones", nx); }
  for (let i = 0; i < 14; i++) await put("stats", {id: uid(), date: addDays(t, -13 * 14 + i * 14), followers: 80 + i * 22 + (i % 3) * 5, connections: 300 + i * 15, impressions: 800 + i * 260, profileViews: 40 + i * 6,
    coachings: 2 + i * 2, coachingHours: 3 + i * 3, clients: 1 + Math.floor(i / 2), invoices: 1 + Math.floor(i * 1.5), revenue: i < 10 ? null : 3200 + (i - 10) * 650});
  for (const c of await all("challenges")) { const n = normalizeCh(c);
    for (let w = 0; w < 10; w++) { const k = n.type === "monthly" ? 3 : 1; if (Math.random() < .8) for (let j = 0; j < (n.type === "goal" ? 1 : n.target); j++) n.history.push({d: addDays(t, -w * 7 * k - j), n: 1}); }
    if (n.type === "goal") n.current = Math.min(n.target, n.history.length);
    await put("challenges", n); }
  await setMeta("rewardsRedeemed", {1: addDays(t, -300), 2: addDays(t, -200)}); await setMeta("rewardsUnlocked", true);
  await setMeta("demoSeeded", true);
}

/* ---------- Navigation & Aktionen ---------- */
function goTab(t) {
  document.querySelectorAll("nav button").forEach(x => x.classList.toggle("active", x.dataset.t === t));
  ["fo", "ms", "jo", "ch", "st", "se"].forEach(k => $("tab-" + k).classList.toggle("hidden", k !== t)); window.scrollTo(0, 0); if (t === "fo") renderDash(); if (t === "st") renderST(); if (t === "jo") renderJO();
}
const ACTIONS = {
  "tab": el => { if ($("dlg").open) $("dlg").close(); goTab(el.dataset.t); },
  "edit-ms": el => editMilestone(el.dataset.id), "achieve": el => achieve(el.dataset.id),
  "edit-ch": el => editChallenge(el.dataset.id), "bump": el => bump(el.dataset.id, +el.dataset.n),
  "edit-st": el => editStat(el.dataset.id),
  "msf": el => { msFilter = el.dataset.f; renderMS(); },
  "cat": el => { catFilter = el.dataset.c; if (!$("tab-ms").classList.contains("hidden")) renderMS(); else { msFilter = "all"; renderMS(); goTab("ms"); } },
  "chf": el => { chFilter = el.dataset.f; renderCH(); },
  "click": el => $(el.dataset.target).click(),
  "export": exportData, "save-theme": saveTheme, "reset-theme": resetTheme,
  "save-profile": async () => { await setMeta("name", $("nameIn").value.trim()); await setMeta("start", $("startIn").value); await loadAll(); toast("Gespeichert ✅"); },
  "persist": async () => { if (navigator.storage && navigator.storage.persist) { const ok = await navigator.storage.persist(); toast(ok ? "Speicher ist dauerhaft ✅" : "Nicht bestätigt – als Home-Bildschirm-App sind die Daten trotzdem geschützt. Backups bleiben wichtig.", 5000); renderSettings(); } else toast("Wird auf diesem Gerät nicht unterstützt."); },
  "gift-replay": () => showGift(true),
  "reset-all": async () => { if (!confirm("ALLE Daten löschen? Das kann nicht rückgängig gemacht werden.") || !confirm("Wirklich sicher? Am besten vorher ein Backup machen.")) return;
    for (const s of STORES) await clear(s); await syncPresets(); await applyProfileDefaults(); applyTheme(null); await loadAll(); showGift(); },
  "demo-open": () => { location.href = "./?demo=1"; },
  "demo-exit": () => { if (firstRun() === "tour") setFirstRun("custom"); location.href = "./"; },
  "demo-reset": () => { if (!confirm("Testdaten zurücksetzen?")) return; db.close(); const r = indexedDB.deleteDatabase(DB_NAME); r.onsuccess = r.onerror = r.onblocked = () => location.reload(); },
  "dismiss": async () => { await setMeta("remindDismissed", today()); renderReminders(); },
  "year": () => openYear(), "year-share": el => shareYear(+el.dataset.y),
  "level-info": () => levelInfo(),
  "rewards": () => rewardsDlg(),
  "edit-jo": el => editJournal(el.dataset.id), "jo-dictate": () => startDictation(), "jo-paste": () => pasteDictation(),
  "jo-prompt": () => editJournal(null, {prompt: todaysPrompt()}), "jof": el => { joFilter = el.dataset.f; renderJO(); },
  "ritual": el => ritualDlg(el.dataset.w || ritualWeek()), "vision": () => visionDlg(),
  "sc-help": () => scHelp(), "sc-copy": () => copyPrompt(),
  "save-sc": async () => { await setMeta("shortcutName", $("scIn").value.trim()); await loadAll(); toast("Gespeichert ✅"); },
  "reward-redeem": async el => { const l = el.dataset.l, r = Object.assign({}, REDEEMED);
    if (r[l]) { if (!confirm("Doch noch nicht eingelöst?")) return; delete r[l]; } else { r[l] = today(); confetti(30); }
    await setMeta("rewardsRedeemed", r); REDEEMED = r; renderDash(); rewardsDlg(); },
  "rem-toggle": () => { remOpen = !remOpen; renderReminders(); },
  "metric": el => { $("metricSel").value = el.dataset.k; renderST(); $("chartCard").scrollIntoView({behavior: "smooth", block: "center"}); },
  "apply-update": () => { if (waitingSW) waitingSW.postMessage("skipWaiting"); }
};
document.addEventListener("click", e => { const el = e.target.closest("[data-act]"); if (!el || !ACTIONS[el.dataset.act]) return; e.preventDefault(); e.stopPropagation(); ACTIONS[el.dataset.act](el); });
$("metricSel").onchange = () => renderST();
const onDateInput = e => { if (e.target.matches && e.target.matches(".datef input")) syncDate(e.target); };
document.addEventListener("input", onDateInput); document.addEventListener("change", onDateInput);
document.addEventListener("change", e => { const i = e.target; if (!i.matches || !i.matches('input[name="photoFile"]') || !i.files[0]) return;
  const w = i.closest(".photo"), img = w.querySelector("[data-prev]"); img.src = URL.createObjectURL(i.files[0]); img.classList.remove("hidden");
  w.querySelector("[data-ptxt]").textContent = "📷 Anderes Foto wählen"; const rm = w.querySelector('input[name="photoRemove"]'); if (rm) rm.checked = false; });
addEventListener("scroll", () => document.body.classList.toggle("scrolled", scrollY > 70), {passive: true});
let rsT; addEventListener("resize", () => { clearTimeout(rsT); rsT = setTimeout(() => { if (!$("tab-st").classList.contains("hidden")) renderST(); }, 200); });

/* ---------- Service Worker: Updates kommen automatisch ---------- */
let waitingSW = null;
const busy = () => $("dlg").open || !$("onb").classList.contains("hidden") || !$("gift").classList.contains("hidden");
if ("serviceWorker" in navigator) {
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register("sw.js", {updateViaCache: "none"}).then(reg => {
    const show = w => { waitingSW = w; if (!busy()) w.postMessage("skipWaiting"); else $("updateBanner").classList.remove("hidden"); };
    if (reg.waiting && navigator.serviceWorker.controller) show(reg.waiting);
    reg.addEventListener("updatefound", () => { const n = reg.installing; n.addEventListener("statechange", () => { if (n.state === "installed" && navigator.serviceWorker.controller) show(n); }); });
    const check = () => reg.update().catch(() => {});
    document.addEventListener("visibilitychange", () => { if (!document.hidden) check(); });
    addEventListener("online", check); setInterval(check, 30 * 60 * 1000);
  }).catch(() => {});
  let reloading = false; navigator.serviceWorker.addEventListener("controllerchange", () => { if (hadController && !reloading) { reloading = true; location.reload(); } });
}
document.addEventListener("visibilitychange", async () => { if (!document.hidden && db) { await loadAll(); if (dictationPending()) setTimeout(showDictationReturn, 400); } }); // Datum wechselt über Nacht

/* ---------- Start ---------- */
(async () => {
  /* Allererster Start: zuerst die Vorschau mit Beispieldaten, danach Geschenk & Einrichtung */
  if (!DEMO && !firstRun()) {
    db = await openDB();
    const fresh = !(await getMeta("seeded", false)) && !(await getMeta("giftOpened", false));
    setFirstRun(fresh ? "tour" : "done");
    if (fresh) { db.close(); location.replace("./?demo=1"); return; }
  }
  const tour = DEMO && firstRun() === "tour";
  if (DEMO) { document.body.classList.add("demo"); $("demoActions").classList.remove("hidden");
    if (tour) { document.querySelector('[data-act="demo-exit"]').textContent = "Meine Reise starten →"; document.querySelector('[data-act="demo-reset"]').classList.add("hidden"); $("demoLabel").textContent = "Vorschau"; } }
  if (!db) db = await openDB();
  await migrateStored();
  const added = await syncPresets();
  await applyPresetUpdates();
  await applyProfileDefaults();
  if (DEMO) { await seedDemo(); await seedDemoJournal(); }
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  applyTheme(await getMeta("theme", null)); await loadAll();
  if (dictationPending()) setTimeout(showDictationReturn, 600);
  if (DEMO) { if (tour && !(await getMeta("tourShown", false))) { await setMeta("tourShown", true); tourWelcome(); } return; }
  if (added > 0 && await getMeta("onboarded", false)) setTimeout(() => toast(`✨ ${added} neue ${plural(added, "Vorschlag", "Vorschläge")} für Meilensteine & Challenges`, 5000), 800);
  if (!(await getMeta("giftOpened", false))) showGift();
  else if (!(await getMeta("onboarded", false))) onboarding(0);
  else setTimeout(checkRewards, 1200);
})();
