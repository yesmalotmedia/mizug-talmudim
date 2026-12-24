// שיעורי הדף היומי בירושלמי של הרב מנחם ויצמן (ערוץ יוטיוב, באישורו, 2026-12-24).
// הנתונים: data/dafYomiYerushalmi.json (נבנה ב-scripts/dafyomi/build.mjs). בשרת בלבד.
import { HDate, gematriya } from "@hebcal/core";
import { YerushalmiYomiEvent } from "@hebcal/learning";
import data from "@/data/dafYomiYerushalmi.json";
import { jewishToday } from "@/lib/jewishCalendar";

export const DAF_YOMI_CHANNEL = "https://www.youtube.com/@dafyomiyerushalmi";
export const MASECHTOT = data.order;

export const dafLabel = (n) => gematriya(n).replace(/[׳״]/g, "");
export const pagesOf = (masechet) => data.videos[masechet]?.length || 0;
export const dafHref = (masechet, daf) => `/DafYomi?masechet=${encodeURIComponent(masechet)}&daf=${daf}`;

// כל הדפים ברצף, לניווט לדף הקודם והבא (גם בין מסכתות)
const SEQUENCE = MASECHTOT.flatMap((m) => data.videos[m].map((_, i) => [m, i + 1]));
const indexOf = (m, d) => SEQUENCE.findIndex(([sm, sd]) => sm === m && sd === d);

// הדף היומי של היום (לפי הלוח, מהדורת וילנא)
export function todayDaf() {
  const y = jewishToday().yerushalmi;
  return y ? { masechet: y.masechet, daf: y.daf } : null;
}

export function getDaf(masechet, daf) {
  const videos = data.videos[masechet];
  if (!videos || !(daf >= 1 && daf <= videos.length)) return null;
  const ids = [].concat(videos[daf - 1] || []);
  const i = indexOf(masechet, daf);
  const today = todayDaf();
  return {
    masechet,
    daf,
    label: `${masechet} דף ${dafLabel(daf)}`,
    videoIds: ids,
    sefaria: sefariaUrl(masechet, daf),
    prev: i > 0 ? SEQUENCE[i - 1] : null,
    next: i < SEQUENCE.length - 1 ? SEQUENCE[i + 1] : null,
    isToday: !!today && today.masechet === masechet && today.daf === daf,
  };
}

function sefariaUrl(masechet, daf) {
  const name = data.english[masechet];
  if (!name) return null;
  try {
    return new YerushalmiYomiEvent(new HDate(), { name, blatt: daf, ed: "vilna" }).url();
  } catch {
    return null;
  }
}
