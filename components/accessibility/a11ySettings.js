// הגדרות הנגישות נשמרות בדפדפן ומוחלות כמאפיינים על <html> (העיצוב עצמו ב-app/globals.css).
// הועתק מאתר ישיבת מעלות. מצב לילה וניגודיות גבוהה לא הועברו: הם דורשים שכל הצבעים באתר יהיו משתני CSS.
export const STORAGE_KEY = "a11y";

export const TEXT_SIZES = [0.9, 1, 1.15, 1.3, 1.5];

export const DEFAULTS = {
  textSize: 1,
  theme: "light", // light | dark
  contrast: "normal", // normal | high
  invert: false,
  grayscale: false,
  links: false,
  readableFont: false,
  reduceMotion: false,
};

export function applySettings(settings, root = document.documentElement) {
  const s = { ...DEFAULTS, ...settings };
  root.style.setProperty("--a11y-zoom", String(s.textSize));
  root.dataset.theme = s.theme;
  root.dataset.contrast = s.contrast;
  root.dataset.invert = String(s.invert);
  root.dataset.grayscale = String(s.grayscale);
  root.dataset.links = String(s.links);
  root.dataset.font = s.readableFont ? "readable" : "default";
  root.dataset.motion = s.reduceMotion ? "reduce" : "default";
}

export function loadSettings() {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") };
  } catch {
    return { ...DEFAULTS };
  }
}

export function saveSettings(settings) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {}
}

// רץ ב-<head> לפני הציור הראשון, כדי שלא יהיה הבהוב של הצבעים הרגילים.
export const BOOT_SCRIPT = `(function(){try{var s=JSON.parse(localStorage.getItem("${STORAGE_KEY}")||"{}"),r=document.documentElement;
r.style.setProperty("--a11y-zoom",String(s.textSize||1));r.dataset.theme=s.theme||"light";r.dataset.contrast=s.contrast||"normal";
r.dataset.invert=String(!!s.invert);r.dataset.grayscale=String(!!s.grayscale);r.dataset.links=String(!!s.links);
r.dataset.font=s.readableFont?"readable":"default";r.dataset.motion=s.reduceMotion?"reduce":"default";}catch(e){}})();`;
