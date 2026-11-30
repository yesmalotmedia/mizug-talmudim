// מה שנשמר בדפדפן של הלומד (כמו באתרי הזוהר ומעלות): גודל טקסט הלימוד, והמקום האחרון שבו עצר.
// אין כאן שרת ואין חשבון: הכול ב-localStorage, ונשאר רק במכשיר הזה.

// ---------- גודל טקסט הלימוד (components/reading/ReadingTools) ----------
export const READING_SCALES = [1, 1.12, 1.25, 1.4];
const SCALE_KEY = "readingScale";

export function loadReadingScale() {
  try {
    const v = parseFloat(localStorage.getItem(SCALE_KEY));
    return READING_SCALES.includes(v) ? v : 1;
  } catch {
    return 1;
  }
}

export function saveReadingScale(v) {
  document.documentElement.style.setProperty("--reading-scale", String(v));
  try {
    localStorage.setItem(SCALE_KEY, String(v));
  } catch {}
}

// רץ ב-<head> לפני הציור הראשון, כדי שהטקסט לא יקפוץ בגודל אחרי הטעינה
export const READING_BOOT = `(function(){try{var v=parseFloat(localStorage.getItem("${SCALE_KEY}"));if(v)document.documentElement.style.setProperty("--reading-scale",String(v));}catch(e){}})();`;

// ---------- המקום האחרון (components/learning) ----------
// visit = { type: "memuzag" | "lesson", id, title, subtitle, href, at, progress (0-1) }
const visitKey = (type) => (type ? `lastVisit:${type}` : "lastVisit");

export function loadLastVisit(type) {
  try {
    return JSON.parse(localStorage.getItem(visitKey(type)) || "null");
  } catch {
    return null;
  }
}

export function saveLastVisit(visit) {
  const record = { ...visit, at: Date.now() };
  try {
    localStorage.setItem(visitKey(), JSON.stringify(record));
    localStorage.setItem(visitKey(visit.type), JSON.stringify(record));
  } catch {}
}

// עדכון ההתקדמות בדף (כמה מהדף נקרא) בלי לשנות את שאר הפרטים
export function saveProgress(type, id, progress) {
  for (const key of [visitKey(), visitKey(type)]) {
    try {
      const v = JSON.parse(localStorage.getItem(key) || "null");
      if (v && v.type === type && String(v.id) === String(id)) {
        localStorage.setItem(key, JSON.stringify({ ...v, progress }));
      }
    } catch {}
  }
}

// ---------- "הפינה שלי" (app/MyCorner) ----------
// היסטוריה: כל דף שנפתח (האחרון בראש), עם ההתקדמות הגבוהה ביותר שהגיע אליה. שמורים: מה שהלומד סימן.
const HISTORY_KEY = "learningHistory";
const SAVED_KEY = "savedItems";
const HISTORY_MAX = 200;
const sameItem = (a, b) => a.type === b.type && String(a.id) === String(b.id);

function readList(key) {
  try {
    const v = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}
function writeList(key, list) {
  try {
    localStorage.setItem(key, JSON.stringify(list));
  } catch {}
}

export const loadHistory = () => readList(HISTORY_KEY);

export function recordHistory(item, progress) {
  const list = readList(HISTORY_KEY);
  const old = list.find((x) => sameItem(x, item));
  const entry = {
    type: item.type,
    id: item.id,
    title: item.title,
    subtitle: item.subtitle,
    href: item.href,
    at: Date.now(),
    first: old?.first || Date.now(),
    progress: Math.max(old?.progress || 0, progress || 0),
  };
  writeList(HISTORY_KEY, [entry, ...list.filter((x) => !sameItem(x, item))].slice(0, HISTORY_MAX));
}

export const loadSaved = () => readList(SAVED_KEY);
export const isSaved = (item) => readList(SAVED_KEY).some((x) => sameItem(x, item));

export function toggleSaved(item) {
  const list = readList(SAVED_KEY);
  const saved = list.some((x) => sameItem(x, item));
  writeList(
    SAVED_KEY,
    saved
      ? list.filter((x) => !sameItem(x, item))
      : [{ type: item.type, id: item.id, title: item.title, subtitle: item.subtitle, href: item.href, at: Date.now() }, ...list]
  );
  return !saved;
}

export function clearLearningData() {
  try {
    for (const key of [HISTORY_KEY, SAVED_KEY, "lastVisit", "lastVisit:memuzag", "lastVisit:lesson"]) localStorage.removeItem(key);
  } catch {}
}

// ---------- האזנה בנגן (components/player) ----------
// לכל שיעור: t (שניות), d (אורך), done. שיעור שהגיע ל-95% נחשב כגמור, וההאזנה הבאה מתחילה מההתחלה.
const LISTEN_KEY = "listening";
const LISTEN_EVENT = "listening-change";

function readListening() {
  try {
    return JSON.parse(localStorage.getItem(LISTEN_KEY) || "{}") || {};
  } catch {
    return {};
  }
}

export function getListening(id) {
  return readListening()[id] || null;
}

export function saveListening(lesson, t, d) {
  if (!lesson?.id || !d) return;
  const done = t / d > 0.95;
  const all = readListening();
  all[lesson.id] = { t: done ? 0 : t, d, done, updated: Date.now() };
  try {
    localStorage.setItem(LISTEN_KEY, JSON.stringify(all));
  } catch {}
  // גם להיסטוריה של "הפינה שלי"
  recordHistory(
    {
      type: "lesson",
      id: lesson.id,
      title: lesson.title,
      subtitle: lesson.rabbiName || "",
      href: `/BeitHamidrash/${lesson.id}`,
    },
    done ? 1 : t / d
  );
  window.dispatchEvent(new Event(LISTEN_EVENT));
}

export const LISTENING_EVENT = LISTEN_EVENT;
