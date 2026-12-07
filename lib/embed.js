// turns a search query into the same kind of 384-number embedding as the notebook
// Xenova/multi-qa-MiniLM-L6-cos-v1 is the browser (ONNX) copy of multi-qa-MiniLM-L6-cos-v1,
// a model trained to match questions to answers (same model as the notebook),
// so query embeddings line up with the sentence embeddings stored in Supabase.
// It runs in the visitor's browser (about 23 MB, downloaded once, then cached).

const TRANSFORMERS_URL = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1';
let extractorPromise = null;

function loadExtractor() {
  if (!extractorPromise) {
    extractorPromise = import(/* webpackIgnore: true */ TRANSFORMERS_URL)
      .then(({ pipeline }) => pipeline('feature-extraction', 'Xenova/multi-qa-MiniLM-L6-cos-v1'))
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
