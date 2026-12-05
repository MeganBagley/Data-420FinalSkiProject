// turns a search query into the same kind of 384-number embedding as the notebook
// Xenova/paraphrase-MiniLM-L6-v2 is the browser (ONNX) copy of paraphrase-MiniLM-L6-v2,
// so query embeddings line up with the sentence embeddings stored in Supabase.
// It runs in the visitor's browser (about 23 MB, downloaded once, then cached).

const TRANSFORMERS_URL = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1';
let extractorPromise = null;

function loadExtractor() {
  if (!extractorPromise) {
    extractorPromise = import(/* webpackIgnore: true */ TRANSFORMERS_URL)
      .then(({ pipeline }) => pipeline('feature-extraction', 'Xenova/paraphrase-MiniLM-L6-v2'))
      .catch((err) => {
        extractorPromise = null; // let the next search try again
        throw err;
      });
  }
  return extractorPromise;
}

export async function embed(text) {
  const extractor = await loadExtractor();
  // mean pooling matches sentence-transformers; normalizing doesn't change cosine similarity
  const output = await extractor(text, { pooling: 'mean', normalize: true });
  return Array.from(output.data);
}
