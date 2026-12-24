-- משוב מהאתר (כפתור "משוב"). להריץ פעם אחת בעורך ה-SQL של Supabase (פרויקט yesmalot-transcriptions).
-- רק השרת של האתר כותב וקורא (מפתח השירות). לדפדפן אין גישה לטבלה.
create table if not exists mizug_feedback (
  id          bigserial primary key,
  created_at  timestamptz not null default now(),
  type        text not null default 'other',   -- bug | idea | content | other
  message     text not null,
  name        text,
  contact     text,
  page        text,                              -- הכתובת שממנה נשלח
  page_title  text,
  screen      text,                              -- רוחב x גובה, הגדלה
  user_agent  text,
  status      text not null default 'new',     -- new | fixed | asked | done | ignored
  note        text                               -- מה נעשה עם המשוב
);
create index if not exists mizug_feedback_status on mizug_feedback (status, created_at desc);
alter table mizug_feedback enable row level security;
revoke all on mizug_feedback from anon, authenticated;
