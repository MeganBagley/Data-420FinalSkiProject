import Link from 'next/link';
import { TOPICS } from '@/lib/topics';

export const metadata = { title: 'How it works' };

export default function AboutPage() {
  return (
    <>
      <section className="hero">
        <h1>How it works</h1>
        <p className="lead">
          Ski resort marketing shows snowfall and run counts. This site shows what skiers say about lift lines, crowds, passes, and jobs, in their own words.
        </p>
      </section>

      <section aria-labelledby="pipeline-title" className="measure">
        <h2 id="pipeline-title">From Reddit post to score</h2>
        <ol className="steps">
          <li>
            <strong>Collect and clean</strong>
            Posts from r/ski, r/skiing, and r/skibums about 32 US resorts, pulled with the Reddit API. Links, quoted replies, and deleted posts are removed, and each post is split into sentences.
          </li>
          <li>
            <strong>Find the resort</strong>
            A pretrained named entity recognition model (BERT) and a list of nicknames like "Breck" and "A-Basin" find which resorts each sentence names. A comparison counts toward both resorts. Sentences that name no resort stay with the resort the post was about.
          </li>
          <li>
            <strong>Find the topic</strong>
            LDA topic modeling (confirmed with KMeans clustering) found 4 themes. Each sentence is assigned its strongest one, and sentences that don't clearly fit a theme are left out.
          </li>
          <li>
            <strong>Score the sentiment</strong>
            VADER, with added ski slang like "pow" and "bluebird", scores each sentence from −1 to +1. A second model trained on Reddit comments (GoEmotions) checks it, and quotes are only shown when both agree.
          </li>
          <li>
            <strong>Search by meaning</strong>
            Every sentence is turned into a sentence embedding (MiniLM), which powers search, the Ask page, and similar resorts.
          </li>
          <li>
            <strong>Summarize</strong>
            Gemini writes each resort's short summary, and answers on the Ask page, using only the retrieved Reddit sentences.
          </li>
        </ol>
      </section>

      <section aria-labelledby="topics-title" className="measure">
        <h2 id="topics-title">The 4 topics</h2>
        {TOPICS.map((t) => (
          <p key={t.label}><strong>{t.label}.</strong> {t.about}.</p>
        ))}
      </section>

      <section aria-labelledby="limits-title" className="measure">
        <h2 id="limits-title">What the scores can't tell you</h2>
        <ul>
          <li>Reddit users aren't all skiers, and people post more when something goes wrong or very right.</li>
          <li>Some resorts have only a few posts, so their averages move a lot with each sentence. Averages from fewer than 3 sentences are hidden.</li>
          <li>VADER misses sarcasm, and it reads neutral facts (like prices) as neutral even when the writer is upset.</li>
          <li>A sentence that names no resort is credited to the post's resort, even if the writer meant somewhere else.</li>
          <li>Posts range from 2014 to 2026, so older opinions may not match the resort today.</li>
        </ul>
        <p><Link href="/">Back to all resorts</Link></p>
      </section>
    </>
  );
}
