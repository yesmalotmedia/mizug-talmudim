import { decodeEntities } from "@/lib/html";

// "2024-11-27" -> "27-11-2024"
function convertDateFormat(dateStr = "") {
  const [y, m, d] = dateStr.split("-");
  return `${d}-${m}-${y}`;
}

const ExtractNewsData = (data) => {
  return data.map((post) => ({
    thumbnail: [post?.acf?.image],
    postId: post?.id,
    id: post?.id,
    date: convertDateFormat(post?.date?.split("T")[0]),
    title: decodeEntities(post?.title?.rendered),
    article: post?.content?.rendered,
  }));
};

export default ExtractNewsData;
