import extractYoutubeUrl from "./extractYoutubeUrl";
import getRabbieNameById from "./getRabbieNameById";
import extractSpotifyUrl from "./extractSpotifyUrl";

import { decodeEntities as decodeHtmlEntities } from "@/lib/html";

const ExtractPostsData = (data, rabbies = []) => {
  return data.map((item) => ({
    id: item?.id,
    date: item?.date?.split("T")[0], // Extract only the date part
    heDate: item?.meta?.heDate,
    title: decodeHtmlEntities(item?.title?.rendered), // Decode HTML entities in the title
    rabbiName: getRabbieNameById(item.rabbies?.[0], rabbies),
    contentType: item.acf?.contentType || "",
    url: extractYoutubeUrl(item?.acf?.url),
    article: item.acf?.articleContent,
    dedicatedTo: item.acf?.dedicatedTo,
    audioUrl: item.acf?.audioUrl,
    categories: item.categories,
    combinedValues: [
      item?.date?.split("T")[0],
      item?.meta?.heDate,
      decodeHtmlEntities(item?.title?.rendered),
      getRabbieNameById(item.rabbies?.[0], rabbies),
      ...(item.categories || []),
    ],
  }));
};

export default ExtractPostsData;
