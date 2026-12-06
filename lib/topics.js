// the 4 LDA topics from the notebook, in the same order as the heatmap
// `names` lists every label the notebook might have uploaded for that topic,
// so renaming a topic in the notebook doesn't break the website
export const TOPICS = [
  {
    label: 'Skis, Gear & Terrain',
    short: 'Gear & terrain',
    about: 'Skis, boots, runs, and the mountain itself',
    names: ['Skis, Gear & Terrain', 'Topic 0'],
  },
  {
    label: 'Access, Crowds & Location',
    short: 'Access & crowds',
    about: 'Getting there, crowds, location, and housing when people weigh one resort against another',
    names: ['Access, Crowds & Location', 'Resort Comparison', 'Topic 1'],
  },
  {
    label: 'Passes & Trip Planning',
    short: 'Passes & trips',
    about: 'Season passes, ski days, and planning a trip',
    names: ['Passes & Trip Planning', 'Topic 2'],
  },
  {
    label: 'Season Work & Advice',
    short: 'Work & advice',
    about: 'Working a season, lift and instructor jobs, and advice for newcomers',
    names: ['Season Work & Advice', 'Topic 3'],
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
