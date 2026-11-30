import { notFound } from "next/navigation";
import PostDetails from "@/page-components/whatsnew/PostDetails";
import { getNewsItem } from "@/lib/wp";
import { decodeEntities, plainText } from "@/lib/html";
import { OG_IMAGES } from "@/lib/site";

export const revalidate = 3600;

export async function generateMetadata({ params }) {
  const { postId } = await params;
  const post = await getNewsItem(postId);
  if (!post) return { title: "הכתבה לא נמצאה", robots: { index: false } };
  const title = decodeEntities(post.title?.rendered);
  const description = plainText(post.content?.rendered, 160);
  return {
    title,
    description,
    alternates: { canonical: `/WhatsNew/${post.id}` },
    openGraph: { title, description, type: "article", url: `/WhatsNew/${post.id}`, images: OG_IMAGES },
  };
}

export default async function Page({ params }) {
  const { postId } = await params;
  if (!(await getNewsItem(postId))) notFound();
  return <PostDetails />;
}
