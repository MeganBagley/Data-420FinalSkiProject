-- run once in Supabase > SQL Editor to add Reddit post links to a database that already exists

-- 1) a column for each sentence's Reddit post link
alter table sentences add column if not exists post_url text;

-- 2) rebuild the search function so it also returns the link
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

-- 3) let the website call it
grant execute on function match_sentences(vector, int, text, text, text) to anon, authenticated, service_role;
