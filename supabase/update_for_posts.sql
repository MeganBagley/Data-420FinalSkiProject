-- run once in Supabase > SQL Editor to update a database that already exists:
-- adds Reddit post links, a table of full posts, and returns the post with each search match

-- 1) a link column on each sentence (skipped if it's already there)
alter table sentences add column if not exists post_url text;

-- 2) one row per Reddit post, with its full text
create table if not exists posts (
  id        bigint primary key,
  resort    text,
  text      text not null,
  provider  text,
  post_date date,
  post_url  text
);
alter table posts enable row level security;
drop policy if exists "public read" on posts;
create policy "public read" on posts for select to anon, authenticated using (true);
grant select on posts to anon, authenticated;
grant select, insert, update, delete on posts to service_role;

-- 3) rebuild the search function so it also returns each sentence's post id and link
drop function if exists match_sentences(vector, int, text, text, text);
create or replace function match_sentences(
  query_embedding  vector(384),
  match_count      int  default 20,
  filter_resort    text default null,
  filter_sentiment text default null,
  filter_topic     text default null
)
returns table (
  id          bigint,
  post_id     bigint,
  sentence    text,
  resorts     text[],
  topic_label text,
  compound    real,
  vader_label text,
  provider    text,
  post_date   date,
  post_url    text,
  similarity  real
)
language sql stable
as $$
  select s.id,
         s.post_id,
         s.sentence,
         array(select sr.resort from sentence_resorts sr where sr.sentence_id = s.id order by sr.resort),
         s.topic_label,
         s.compound,
         s.vader_label,
         s.provider,
         s.post_date,
         s.post_url,
         (1 - (s.embedding <=> query_embedding))::real
  from sentences s
  where (filter_resort is null
         or exists (select 1 from sentence_resorts sr where sr.sentence_id = s.id and sr.resort = filter_resort))
    and (filter_sentiment is null or s.vader_label = filter_sentiment)
    and (filter_topic is null or s.topic_label = filter_topic)
    and length(s.sentence) between 20 and 400
  order by s.embedding <=> query_embedding
  limit match_count;
$$;
grant execute on function match_sentences(vector, int, text, text, text) to anon, authenticated, service_role;
