// the 4 LDA topics from the notebook, in the same order as the heatmap
// `names` lists every label the notebook might have uploaded for that topic,
// so renaming a topic in the notebook doesn't break the website
export const TOPICS = [
  {
    label: 'Passes & Trip Planning',
    short: 'Passes & trips',
    about: 'Season passes, lift tickets, ski days, and planning a trip',
    names: ['Passes & Trip Planning', 'Topic 0'],
  },
  {
    label: 'Access, Work & Housing',
    short: 'Access & work',
    about: 'Getting there, comparing resorts, and working and living there for a season',
    names: ['Access, Work & Housing', 'Topic 1'],
  },
  {
    label: 'Season & Snow Experience',
    short: 'Season & snow',
    about: 'How the season and snow have been, and first-time experiences',
    names: ['Season & Snow Experience', 'Topic 2'],
  },
  {
    label: 'Terrain & Runs',
    short: 'Terrain & runs',
    about: 'Runs, black diamonds, bowls, and the terrain itself',
    names: ['Terrain & Runs', 'Topic 3'],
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
