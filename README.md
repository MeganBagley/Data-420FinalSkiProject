# Ski Resort Sentiment Explorer

What Reddit skiers actually say about 32 US ski resorts, broken out by topic. Final project for DATA 5420/6420 (Megan Bagley).

The Colab notebook (`Final_Project_MeganBagley_Fa26.ipynb`) runs all of the models and uploads the results to Supabase. This Next.js site only reads from Supabase, so it stays fast and runs on Vercel's free plan.

## How the pieces connect

| Page | What it shows | Method behind it |
| --- | --- | --- |
| `/` | Every resort's sentiment by topic, grouped by state | LDA topics + VADER (Units 2-3) |
| Hover over a resort name | State, post count, and Gemini summary | NER credit, embeddings, Gemini |
| `/search` | Search by meaning: Gemini's advice on where to go, the resorts ranked for that search, and the Reddit posts behind it | Sentence embeddings + pgvector + Gemini |

Search runs the same embedding model in the visitor's browser (`Xenova/multi-qa-MiniLM-L6-cos-v1`, the browser copy of `multi-qa-MiniLM-L6-cos-v1`, a model trained for question-to-answer search), so query embeddings match the ones the notebook stored.

## Setup

### 1. Supabase

1. Create a free project at supabase.com.
2. Open **SQL Editor**, paste in `supabase/schema.sql`, and run it.
3. From **Project Settings > API**, copy the Project URL, the `anon` key, and the `service_role` key.

### 2. Run the notebook in Colab

1. Upload `USSKIDATASET (2).csv` to `/content/`.
2. Turn on a GPU: **Runtime > Change runtime type > T4 GPU**.
3. Click the key icon in the left sidebar and add three secrets (turn on notebook access for each):
   - `GEMINI_API_KEY`
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_KEY` (the `service_role` key; it can write, so never put it in the website)
4. **Runtime > Run all.** The last cells upload 4 tables: `resorts`, `sentences`, `sentence_resorts`, `similar_resorts`.

### 3. Run the site locally

```bash
cp .env.example .env.local   # then fill in the URL and publishable key
npm install
npm run dev                  # http://localhost:3000
```

### 4. Deploy on Vercel

1. Push this folder to a GitHub repo.
2. In Vercel, **Add New > Project** and import the repo.
3. Under **Environment Variables**, add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` (as Config, not Secret).
4. Deploy.

Pages re-read Supabase at most once an hour. After re-running the notebook, redeploy in Vercel to see the new data right away.

## Files

```
app/
  page.js                 home: resort board
  search/                 semantic search (page + browser component)
  api/search/route.js     calls match_sentences in Supabase
components/               shared pieces (score chips, resort table, hover cards, filters, results)
lib/
  data.js                 every Supabase read
  embed.js                query embeddings in the browser
  findings.js             the "What stands out" sentences above the heatmap
  rank.js                 ranks resorts for a search (weighted VADER of the matching sentences)
  topics.js               the 4 LDA topics on the heatmap (5-topic model, Topic 1 dropped)
supabase/schema.sql       tables, views, search function, read-only policies
```

## Notes

- The anon key is safe in the browser: the policies in `schema.sql` only allow reading.
- Averages from fewer than 3 sentences are hidden, the same rule as the Unit 3 heatmap.
