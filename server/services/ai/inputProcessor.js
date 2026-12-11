/**
 * Input Processing Pipeline
 * - Preserves exact original client text untouched (`originalMessage`)
 * - Produces a separate normalized copy for NLP/regex analysis, sentence
 *   segmentation, and noise stripping (WhatsApp/Slack/Email artifacts).
 */
export function processClientInput(rawText = '', source = 'WhatsApp') {
  const originalMessage = typeof rawText === 'string' ? rawText : String(rawText ?? '');

  // Strip noise ONLY on the separate normalized copy
  let normalizedText = originalMessage
    // Remove WhatsApp timestamp prefixes like "[12/10, 4:15 PM] Client:" or "10/12/2026, 20:15 - Name:"
    .replace(/\[\d{1,2}\/\d{1,2}(?:\/\d{2,4})?,?\s*\d{1,2}:\d{2}(?:\s*[AP]M)?\]\s*[^:\n]{1,40}:\s*/gi, ' ')
    .replace(/^\d{1,2}\/\d{1,2}\/\d{2,4},?\s*\d{1,2}:\d{2}(?:\s*[AP]M)?\s*-\s*[^:\n]{1,40}:\s*/gim, ' ')
    // Remove Slack user mentions <@U12345> and :emoji_codes:
    .replace(/<@[A-Z0-9]+>/g, ' ')
    .replace(/:[a-z0-9_+-]+:/gi, ' ')
    // Remove email reply quote markers and "On ... wrote:" headers
    .replace(/^>+\s?/gm, ' ')
    .replace(/\bOn\s+[A-Z][a-z]{2},\s+[^:\n]+wrote:\s*/gi, ' ')
    // Collapse whitespace
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  // Segment into sentences/clauses
  const sentences = normalizedText
    .split(/(?<=[.!?;\n])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  return {
    source,
    originalMessage,
    normalizedText,
    sentences,
    noiseRemovedChars: Math.max(0, originalMessage.length - normalizedText.length),
  };
}
