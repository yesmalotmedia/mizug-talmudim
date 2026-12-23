// חיפוש חכם: הכלים המשותפים לבניית האינדקס (app/api/search/reindex) ולחיפוש (app/api/search).
// אותו מנגנון כמו בחיפוש של אתר הזוהר: כל קטע מקבל "טביעת משמעות" (Voyage voyage-4, 1024 ממדים),
// והקטעים נשמרים ב-Supabase (טבלה mizug_chunks, scripts/search/mizug-search.sql).
// משתני סביבה: VOYAGE_API_KEY, SUPABASE_URL, SUPABASE_ANON_KEY (חיפוש), SUPABASE_SERVICE_ROLE_KEY (עדכון בלבד).
import { decodeEntities } from "./html";

// ---------- טקסט ----------

const NIQQUD = /[֑-ׇ]/g;

// לחיפוש המילים המדויקות: בלי ניקוד וטעמים, גרשיים אחידים, רווחים אחידים
export function plain(s) {
  return String(s || "")
    .replace(NIQQUD, "")
    .replace(/[״“”„]/g, '"')
    .replace(/[׳‘’`]/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

// HTML → שורות טקסט: כל בלוק (פסקה, תא בטבלת ההשוואה, כותרת) שורה משלו
export function htmlToLines(html) {
  const text = String(html || "")
    .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|h\d|li|blockquote|tr|td|th)>/gi, "\n")
    .replace(/<[^>]*>/g, " ");
  return decodeEntities(text)
    .split("\n")
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter((l) => l.length > 1);
}

const words = (s) => s.split(" ").filter(Boolean).length;
const TARGET = 150;
const MAX = 220;

// שורות → קטעים של כ-150 מילים, עם חפיפה של שורה אחת (רעיון שנחתך בגבול לא הולך לאיבוד)
export function chunkLines(lines) {
  const out = [];
  let i = 0;
  while (i < lines.length) {
    let j = i;
    let n = 0;
    while (j < lines.length && (n < TARGET || j === i) && (j === i || n + words(lines[j]) <= MAX)) n += words(lines[j++]);
    out.push(lines.slice(i, j).join("\n"));
    if (j >= lines.length) break;
    i = j - 1 > i ? j - 1 : j;
  }
  return out;
}

// ---------- Voyage ----------

export async function embed(texts, inputType) {
  const key = process.env.VOYAGE_API_KEY;
  if (!key) throw new Error("VOYAGE_API_KEY חסר");
  for (let attempt = 0; ; attempt++) {
    const r = await fetch("https://api.voyageai.com/v1/embeddings", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: "voyage-4", input: texts, input_type: inputType, output_dimension: 1024 }),
      signal: AbortSignal.timeout(30000),
    });
    if (r.ok) {
      const j = await r.json();
      return { vecs: j.data.map((d) => d.embedding), tokens: j.usage?.total_tokens || 0 };
    }
    if ((r.status === 429 || r.status >= 500) && attempt < 4) {
      await new Promise((res) => setTimeout(res, 3000 * 2 ** attempt));
      continue;
    }
    throw new Error(`Voyage ${r.status}: ${(await r.text()).slice(0, 200)}`);
  }
}

// ---------- Supabase ----------

export function supabase(role) {
  const url = process.env.SUPABASE_URL;
  const key = role === "service" ? process.env.SUPABASE_SERVICE_ROLE_KEY : process.env.SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error("פרטי Supabase חסרים");
  const headers = { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" };
  return async (path, init = {}) => {
    const r = await fetch(`${url}/rest/v1/${path}`, {
      ...init,
      headers: { ...headers, ...init.headers },
      cache: "no-store",
      signal: AbortSignal.timeout(30000),
    });
    if (!r.ok) throw new Error(`Supabase ${r.status}: ${(await r.text()).slice(0, 200)}`);
    return r.status === 204 || init.headers?.Prefer === "return=minimal" ? null : r.json();
  };
}
