// the 4 LDA topics from the notebook, in the same order as the heatmap
export const TOPICS = [
  {
    label: 'Skis, Gear & Terrain',
    short: 'Gear & terrain',
    about: 'Skis, boots, runs, and the mountain itself',
  },
  {
    label: 'Resort Comparison',
    short: 'Comparing resorts',
    about: 'Access, crowds, location, and housing when people weigh one resort against another',
  },
  {
    label: 'Passes & Trip Planning',
    short: 'Passes & trips',
    about: 'Season passes, ski days, and planning a trip',
  },
  {
    label: 'Season Work & Advice',
    short: 'Work & advice',
    about: 'Working a season, lift and instructor jobs, and advice for newcomers',
  },
];

// same rule as my Unit 3 heatmap: hide averages built on fewer than 3 sentences
export const MIN_SENTENCES = 3;

export const SENTIMENTS = ['positive', 'neutral', 'negative'];
