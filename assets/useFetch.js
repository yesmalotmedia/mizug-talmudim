import { useEffect, useState } from "react";

// מושך את כל העמודים של רשימה מוורדפרס (לפי הכותרת x-wp-totalpages), במקביל.
// url ריק = לא למשוך (למשל כשהנתונים כבר הגיעו מהשרת).
function useFetch(url) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(!!url);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!url) return;
    let alive = true;
    const pageUrl = (page) => `${url}${url.includes("?") ? "&" : "?"}page=${page}`;

    (async () => {
      setLoading(true);
      try {
        const first = await fetch(pageUrl(1));
        if (!first.ok) throw new Error(`WordPress ${first.status}`);
        const totalPages = parseInt(first.headers.get("x-wp-totalpages") || "1", 10);
        const rest = await Promise.all(
          Array.from({ length: Math.max(0, totalPages - 1) }, (_, i) =>
            fetch(pageUrl(i + 2)).then((r) => (r.ok ? r.json() : []))
          )
        );
        const all = [...(await first.json()), ...rest.flat()];
        if (alive) setData(all);
      } catch (err) {
        if (alive) setError(err);
      } finally {
        if (alive) setLoading(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, [url]);

  return { data, loading, error };
}

export default useFetch;
