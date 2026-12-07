// the 4 LDA topics shown on the heatmap (from the 5-topic LDA model in the notebook)
// Topic 1 (resort comparisons) is dropped in the notebook, so it never reaches the website
// `names` lists every label the notebook might have uploaded for that topic,
// so renaming a topic in the notebook doesn't break the website
export const TOPICS = [
  {
    label: 'Passes & Tickets',
    short: 'Passes & tickets',
    about: 'Season passes, lift tickets, and planning ski days',
    names: ['Passes & Tickets', 'Topic 0'],
  },
  {
    label: 'Season & Snow',
    short: 'Season & snow',
    about: 'How the season and snow have been, and first-time experiences',
    names: ['Season & Snow', 'Topic 2'],
  },
  {
    label: 'Terrain & Runs',
    short: 'Terrain & runs',
    about: 'Runs, black diamonds, bowls, and conditions on the mountain',
    names: ['Terrain & Runs', 'Topic 3'],
  },
  {
    label: 'Work & Housing',
    short: 'Work & housing',
    about: 'Working a season, instructor jobs, and finding housing',
    names: ['Work & Housing', 'Topic 4'],
  },
];

// the website's name for whatever topic label is stored in Supabase
export function canonicalTopic(stored) {
  const topic = TOPICS.find((t) => t.names.includes(stored));
  return topic ? topic.label : stored;
}

// same rule as my Unit 3 heatmap: hide averages built on fewer than 3 sentences
export const MIN_SENTENCES = 3;

export const SENTIMENTS = ['positive', 'neutral', 'negative'];
