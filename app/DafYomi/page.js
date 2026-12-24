// הדף היומי בירושלמי: שיעור וידאו של הרב מנחם ויצמן לכל דף (page-components/dafYomi, lib/dafYomi.js).
// בלי פרמטרים: הדף של היום. ?masechet=ברכות&daf=2 — דף מסוים.
import { notFound } from "next/navigation";
import DafYomiPage from "@/page-components/dafYomi/DafYomiPage";
import { getDaf, todayDaf } from "@/lib/dafYomi";

async function resolve(searchParams) {
  const { masechet, daf } = await searchParams;
  if (!masechet) {
    const t = todayDaf();
    return t ? getDaf(t.masechet, t.daf) : getDaf("ברכות", 1);
  }
  return getDaf(String(masechet), Number(daf) || 1);
}

export async function generateMetadata({ searchParams }) {
  const d = await resolve(searchParams);
  if (!d) return { title: "דף יומי בירושלמי" };
  return {
    title: `${d.label} — דף יומי בירושלמי`,
    description: `שיעור הדף היומי בתלמוד ירושלמי, ${d.label}, מאת הרב מנחם ויצמן.`,
    alternates: { canonical: `/DafYomi?masechet=${encodeURIComponent(d.masechet)}&daf=${d.daf}` },
  };
}

export default async function Page({ searchParams }) {
  const d = await resolve(searchParams);
  if (!d) notFound();
  return <DafYomiPage daf={d} />;
}
