import { decodeEntities as decodeHtmlEntities } from "@/lib/html";

// שם הרב לפי המזהה שלו בוורדפרס (טקסונומיה rabbies).
// המקור הראשי הוא רשימת הרבנים שנטענת מוורדפרס (rabbiesData), כך שרב חדש
// שנוסף בוורדפרס מופיע באתר בלי לשנות קוד. הרשימה הקבועה כאן היא גיבוי בלבד,
// לזמן שבו הרשימה עוד לא נטענה או שהטעינה נכשלה.
const FALLBACK_NAMES = {
  13: "הרב ישי ויצמן",
  14: "הרב מנחם ויצמן",
  30: "הרב יהושע ויצמן",
  104: "הרב שמעון הרבסט",
  108: "הרב אלעזר אהרנסון",
  110: "כל הרבנים",
  179: "הרב שמואל טייב",
  184: "הרב אלעזר אהרונסון",
  185: "הרב שי לוי",
};

const MISSING_NAME = "חסר שם רב";

const getRabbieNameById = (id, rabbies = []) => {
  const fromWordPress = Array.isArray(rabbies)
    ? rabbies.find((rabbi) => rabbi?.id === id)
    : undefined;
  if (fromWordPress?.name) return decodeHtmlEntities(fromWordPress.name).trim();

  return FALLBACK_NAMES[id] || MISSING_NAME;
};

export default getRabbieNameById;
