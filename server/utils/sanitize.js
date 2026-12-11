/**
 * Strip control chars and HTML script tags from display fields,
 * while keeping a verbatim copy helper for original client messages.
 */
export function sanitizeText(value, maxLen = 4000) {
  if (typeof value !== 'string') return '';
  let stripped = '';
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if ((code >= 32 && code !== 127) || code === 9 || code === 10 || code === 13) {
      stripped += value[i];
    }
  }
  return stripped
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .trim()
    .slice(0, maxLen);
}

/**
 * Preserves original client message text exactly as submitted (only bounding max size).
 */
export function preserveClientMessage(value, maxLen = 20000) {
  if (typeof value !== 'string') return '';
  return value.slice(0, maxLen);
}
