// מה קורה היום בלוח העברי (לפי ארץ ישראל): תאריך, פרשה, חג קרוב, והדף היומי בירושלמי ובבבלי.
// לפי lib/jewishCalendar.js באתר ישיבת מעלות. רץ בשרת בכל טעינה של דף הבית.
//
// הדף היומי בירושלמי לפי הסדר המקובל (מהדורת וילנא). בקטגוריה "דף יומי בירושלמי" באתר יש רק 4 שיעורים
// ישנים (2024), ולכן הקישור הוא ללימוד הדף בספריא, ולא לשיעור באתר.
import { HDate, HebrewCalendar, Locale, Sedra, flags } from "@hebcal/core";
import { DafYomi, yerushalmiYomi, vilna, YerushalmiYomiEvent } from "@hebcal/learning";

const LOCALE = "he-x-NoNikud";
const HOLIDAY_WINDOW_DAYS = 10;

// מהימים הממלכתיים (יום השפה העברית, יום בן-גוריון, סיגד...) מציגים רק את אלה. החלטת המשתמש, 2026-12-24
const MODERN_KEEP = new Set(["Yom HaZikaron", "Yom HaAtzma'ut", "Yom Yerushalayim"]);
const isShown = (e) => !(e.getFlags() & flags.MODERN_HOLIDAY) || MODERN_KEEP.has(e.getDesc());

// התאריך של היום בישראל (השרת רץ ב-UTC)
function israelToday() {
  const [y, m, d] = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jerusalem",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  })
    .format(new Date())
    .split("-")
    .map(Number);
  return new Date(y, m - 1, d);
}

// "ערכין דף י״ג" -> { masechet: "ערכין", daf: "יג" }
function splitDaf(rendered) {
  const [masechet, daf = ""] = rendered.split(" דף ");
  return { masechet: masechet.trim(), daf: daf.replace(/[״׳"']/g, "").trim(), label: rendered };
}

export function jewishToday(date) {
  const today = date || israelToday();
  const hd = new HDate(today);

  // פרשת השבוע: השבת הקרובה
  const shabbat = hd.onOrAfter(6);
  const sedra = new Sedra(shabbat.getFullYear(), true).lookup(shabbat);
  const parasha = sedra.chag ? null : sedra.parsha.map((p) => Locale.gettext(p, LOCALE)).join("-");

  // חג או מועד קרוב (חגים, תעניות וימים מיוחדים; בלי ראש חודש ושבתות מיוחדות)
  const end = new Date(today.getTime() + HOLIDAY_WINDOW_DAYS * 864e5);
  const event = HebrewCalendar.calendar({ start: today, end, il: true, locale: LOCALE, noRoshChodesh: true, noSpecialShabbat: true })
    .find((e) => isShown(e) && !/^ערב /.test(e.render(LOCALE)));
  const holiday = event && {
    name: event.render(LOCALE).replace(/:.*$/, ""),
    daysAway: Math.round((event.getDate().greg() - today) / 864e5),
  };

  const yDaf = yerushalmiYomi(hd, vilna);
  const yEvent = yDaf && new YerushalmiYomiEvent(hd, yDaf);

  return {
    hebrewDate: hd.renderGematriya(true),
    parasha,
    holiday,
    yerushalmi: yEvent && {
      label: yEvent.render(LOCALE).replace(/^Yerushalmi\s*/, ""),
      url: yEvent.url(),
    },
    bavli: splitDaf(new DafYomi(today).render(LOCALE)),
  };
}
