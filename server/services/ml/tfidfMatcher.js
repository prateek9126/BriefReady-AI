/**
 * Lightweight TF-IDF + Cosine Similarity Engine (Pure Node.js)
 * Computes text similarity between an active project brief and historical
 * approved briefs without fabricating calibrated accuracy percentages.
 */

const STOPWORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'for', 'to', 'of', 'in', 'on', 'with', 'we',
  'need', 'want', 'should', 'have', 'it', 'is', 'are', 'be', 'this', 'that',
  'from', 'as', 'at', 'by', 'hi', 'hello', 'thanks', 'please', 'our', 'your',
]);

export function tokenize(text = '') {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((tok) => tok.length > 1 && !STOPWORDS.has(tok));
}

function termFrequency(tokens) {
  const tf = new Map();
  if (tokens.length === 0) return tf;
  for (const tok of tokens) {
    tf.set(tok, (tf.get(tok) || 0) + 1);
  }
  for (const [k, count] of tf.entries()) {
    tf.set(k, count / tokens.length);
  }
  return tf;
}

export function rankHistoricalBriefs(queryText, historicalBriefs = []) {
  if (!Array.isArray(historicalBriefs) || historicalBriefs.length === 0) {
    return [];
  }

  const docsTokens = historicalBriefs.map((brief) => {
    const docText = [
      brief.title,
      brief.category,
      brief.techStack?.frontend,
      brief.techStack?.backend,
      brief.techStack?.database,
      brief.hosting,
      brief.paymentGateway,
      brief.authentication,
      ...(brief.commonFeatures || []),
      brief.deliveryTerms,
    ]
      .filter(Boolean)
      .join(' ');
    return tokenize(docText);
  });

  const queryTokens = tokenize(queryText);
  const allDocs = [queryTokens, ...docsTokens];

  // Inverse Document Frequency across query + historical briefs
  const df = new Map();
  allDocs.forEach((tokens) => {
    const unique = new Set(tokens);
    unique.forEach((tok) => df.set(tok, (df.get(tok) || 0) + 1));
  });

  const totalDocs = allDocs.length;
  const idf = new Map();
  for (const [tok, count] of df.entries()) {
    idf.set(tok, Math.log((totalDocs + 1) / (count + 1)) + 1);
  }

  const buildTfIdfVector = (tokens) => {
    const tf = termFrequency(tokens);
    const vec = new Map();
    for (const [tok, freq] of tf.entries()) {
      vec.set(tok, freq * (idf.get(tok) || 1));
    }
    return vec;
  };

  const cosineSimilarity = (v1, v2) => {
    let dot = 0;
    let mag1 = 0;
    let mag2 = 0;
    for (const val of v1.values()) mag1 += val * val;
    for (const val of v2.values()) mag2 += val * val;
    for (const [tok, val1] of v1.entries()) {
      if (v2.has(tok)) dot += val1 * v2.get(tok);
    }
    if (mag1 === 0 || mag2 === 0) return 0;
    return dot / (Math.sqrt(mag1) * Math.sqrt(mag2));
  };

  const queryVec = buildTfIdfVector(queryTokens);

  return historicalBriefs
    .map((brief, idx) => {
      const docVec = buildTfIdfVector(docsTokens[idx]);
      const similarity = Number(cosineSimilarity(queryVec, docVec).toFixed(3));
      const matchedKeywords = [...new Set(queryTokens)].filter((tok) =>
        docsTokens[idx].includes(tok)
      );
      return {
        brief,
        similarity,
        matchedKeywords: matchedKeywords.slice(0, 6),
      };
    })
    .sort((a, b) => b.similarity - a.similarity);
}
