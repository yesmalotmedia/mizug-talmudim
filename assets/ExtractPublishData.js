import { decodeEntities } from "@/lib/html";

// "2024-11-27" -> "27-11-2024"
function convertDateFormat(dateStr = "") {
  const [y, m, d] = dateStr.split("-");
  return `${d}-${m}-${y}`;
}

const ExtractPublishData = (data) => {
  return data.map((post) => ({
    image: post?.acf?.image,
    id: post?.id,
    date: convertDateFormat(post?.date?.split("T")[0]),
    title: decodeEntities(post?.title?.rendered),
    article: post?.content?.rendered,
    pdfFile: post?.acf?.pdfFile,
    author: post?.acf?.author,
    price: post?.acf?.price,
    discountPrice: post?.acf?.discountPrice,
  }));
};

export default ExtractPublishData;
