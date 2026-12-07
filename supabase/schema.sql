-- Ski Resort Sentiment Explorer: database setup
-- Run this once in Supabase > SQL Editor, before running the upload cells in the notebook.

-- pgvector stores the sentence embeddings for search
create extension if not exists vector;

-- one row per resort, with its Gemini summary
create table if not exists resorts (
  name    text primary key,
  slug    text unique not null,   -- used in the page url, e.g. /resorts/big-sky
  state   text,
  posts   int,
  summary text
);

-- one row per Reddit post, with its full text (shown in search results)
create table if not exists posts (
  id        bigint primary key,
  resort    text,
  text      text not null,
  provider  text,
  post_date date,
  post_url  text
);

-- one row per unique sentence, with its topic, sentiment, and embedding
create table if not exists sentences (
  id                bigint primary key,
  post_id           bigint,
  sentence          text not null,
  post_resort       text,
  provider          text,          -- subreddit
  post_url          text,          -- link to the original Reddit post
  post_date         date,
  topic_label       text,          -- LDA topic
  topic_prob        real,
  compound          real,          -- VADER compound score
  vader_label       text,          -- positive / neutral / negative
  emotion           text,          -- GoEmotions top emotion
  emotion_sentiment text,          -- GoEmotions grouped into positive / neutral / negative
  embedding         vector(384)    -- multi-qa-MiniLM-L6-cos-v1
);

-- which resort(s) each sentence is credited to (from the NER step)
create table if not exists sentence_resorts (
  sentence_id   bigint references sentences(id) on delete cascade,
  resort        text references resorts(name) on delete cascade,
  credit_source text,              -- 'mentioned' (named in the sentence) or 'post' (the post's resort)
  primary key (sentence_id, resort)
);

-- the 3 most similar resorts for each resort (from the embeddings step)
create table if not exists similar_resorts (
  resort  text references resorts(name) on delete cascade,
  similar_resort text references resorts(name) on delete cascade,
  score   real,
  rank    int,
  primary key (resort, rank)
);

-- one row per sentence x resort, without the embedding (used for quotes)
create or replace view resort_sentences with (security_invoker = true) as
select sr.resort,
       sr.credit_source,
       sr.credit_source = 'mentioned' as named,
       s.id, s.sentence, s.provider, s.post_date, s.topic_label,
       s.compound, s.vader_label, s.emotion_sentiment,
       length(s.sentence) as len
from sentence_resorts sr
join sentences s on s.id = sr.sentence_id;

-- average VADER score and sentence count for each resort x topic (the heatmap)
create or replace view resort_topic_scores with (security_invoker = true) as
select resort,
       topic_label,
       avg(compound)::real as avg_compound,
       count(*)::int       as n
from resort_sentences
group by resort, topic_label;

-- semantic search: the sentences closest in meaning to a query embedding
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

-- the website can read everything but change nothing
alter table resorts          enable row level security;
alter table posts            enable row level security;
alter table sentences        enable row level security;
alter table sentence_resorts enable row level security;
alter table similar_resorts  enable row level security;

drop policy if exists "public read" on resorts;
drop policy if exists "public read" on posts;
drop policy if exists "public read" on sentences;
drop policy if exists "public read" on sentence_resorts;
drop policy if exists "public read" on similar_resorts;

create policy "public read" on resorts          for select to anon, authenticated using (true);
create policy "public read" on posts            for select to anon, authenticated using (true);
create policy "public read" on sentences        for select to anon, authenticated using (true);
create policy "public read" on sentence_resorts for select to anon, authenticated using (true);
create policy "public read" on similar_resorts  for select to anon, authenticated using (true);

-- let the API roles use the tables, views, and search function
grant usage on schema public to anon, authenticated, service_role;
grant select, insert, update, delete on all tables in schema public to service_role;
grant select on all tables in schema public to anon, authenticated;
grant execute on function match_sentences(vector, int, text, text, text) to anon, authenticated, service_role;
