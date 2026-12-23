-- חיפוש חכם באתר מיזוג התלמודים (פרויקט Supabase: yesmalot-transcriptions, כמו חיפוש הזוהר).
-- מריצים פעם אחת ב-SQL Editor של Supabase. בטוח להריץ שוב (if not exists / or replace).
--
-- mizug_chunks: קטעים מהמאמרים (kind='memuzag') ומהשיעורים (kind='lesson'), כל קטע עם טביעת משמעות
-- (Voyage voyage-4, 1024 ממדים). הטבלה סגורה (RLS בלי מדיניות): רק השרת עם המפתח הראשי כותב.
-- האתר (המפתח הציבורי) יכול רק להריץ את search_mizug.

-- vector ו-pg_trgm כבר מותקנים בפרויקט (חיפוש הזוהר); search_path מוצא אותם בכל סכמה שבה הם נמצאים
set search_path = public, extensions;
create extension if not exists vector;
create extension if not exists pg_trgm with schema extensions;

create table if not exists mizug_chunks (
  id         bigserial primary key,
  kind       text not null check (kind in ('memuzag', 'lesson')),
  item_id    int  not null,
  seq        int  not null,                 -- מספר הקטע בתוך המאמר או השיעור
  title      text not null,
  meta       jsonb not null default '{}',   -- talmud, masechet, daf, page / rabbi
  text       text not null,                 -- הטקסט כמו באתר (לקטע שמוצג ולקישור לתוך הדף)
  plain      text not null,                 -- בלי ניקוד וגרשיים אחידים (לחיפוש המילים המדויקות)
  modified   text,                          -- modified_gmt מוורדפרס: מה השתנה מאז העדכון האחרון
  embedding  vector(1024) not null
);
create index if not exists mizug_chunks_item on mizug_chunks (kind, item_id);
create index if not exists mizug_chunks_vec on mizug_chunks using hnsw (embedding vector_cosine_ops);
create index if not exists mizug_chunks_plain_trgm on mizug_chunks using gin (plain gin_trgm_ops);
alter table mizug_chunks enable row level security;

-- לפי משמעות + קטעים שמכילים את מילות החיפוש בדיוק (מקבלים תוספת ציון), כמו בזוהר
create or replace function match_mizug_chunks(
  query_embedding vector(1024), query_text text default '', match_count int default 40, kind_filter text default null
)
returns table (kind text, item_id int, seq int, title text, meta jsonb, text text, score float)
language sql stable set search_path = public, extensions as $$
  with v as (
    select id, 1 - (embedding <=> query_embedding) as sim
    from mizug_chunks
    where kind_filter is null or kind = kind_filter
    order by embedding <=> query_embedding limit 80
  ), e as (
    select id from mizug_chunks
    where length(query_text) > 2 and plain ilike '%' || query_text || '%'
      and (kind_filter is null or kind = kind_filter)
    limit 80
  )
  select c.kind, c.item_id, c.seq, c.title, c.meta, c.text,
         coalesce(v.sim, 1 - (c.embedding <=> query_embedding)) + case when e.id is not null then 0.15 else 0 end as score
  from mizug_chunks c
  left join v on v.id = c.id
  left join e on e.id = c.id
  where v.id is not null or e.id is not null
  order by score desc
  limit match_count;
$$;
revoke execute on function match_mizug_chunks from public, anon, authenticated;

-- הפונקציה היחידה שהמפתח הציבורי (anon) רשאי להריץ
create or replace function search_mizug(
  query_embedding vector(1024), query_text text default '', match_count int default 40, kind_filter text default null
)
returns table (kind text, item_id int, seq int, title text, meta jsonb, text text, score float)
language sql stable security definer set search_path = public, extensions as $$
  select * from match_mizug_chunks(query_embedding, query_text, least(match_count, 40), kind_filter);
$$;
revoke execute on function search_mizug from public;
grant execute on function search_mizug to anon;

analyze mizug_chunks;
